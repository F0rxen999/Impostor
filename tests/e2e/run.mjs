// Cztery osobne przeglądarki grają pełną grę przez prawdziwy broker MQTT.
// npm run test:e2e            (CHROMIUM=/ścieżka, SHOTS=katalog na zrzuty, CALM=1 = system bez animacji,
//                              BROWSER=webkit = silnik Safari zamiast Chromium)
import assert from 'node:assert/strict';
import { mkdirSync } from 'node:fs';
import { chromium, webkit } from 'playwright';
import { serve } from '../../tools/serve.mjs';
import { startBroker } from '../broker.mjs';

const PORT = 9310;
const URL_ = `http://localhost:${PORT}/`;
const shots = process.env.SHOTS;
if (shots) mkdirSync(shots, { recursive: true });

const server = await serve(PORT);
const broker = await startBroker(0);
const browser = process.env.BROWSER === 'webkit'
  ? await webkit.launch()
  : await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
const errors = [];
let n = 0;

async function device(name, size = { width: 390, height: 800 }) {
  const ctx = await browser.newContext({ viewport: size, reducedMotion: process.env.CALM ? 'reduce' : 'no-preference' });
  await ctx.addInitScript((url) => { globalThis.IMPOSTOR_BROKERS = [{ url: 'ws://127.0.0.1:1' }, { url }]; globalThis.IMPOSTOR_TAKEOVER = 8000; }, broker.url);
  const page = await ctx.newPage();
  page.setDefaultTimeout(15_000);
  page.on('pageerror', (e) => errors.push(`${name}: ${e}`));
  page.on('console', (m) => { if (m.type() === 'error' && !/ERR_|WebSocket/.test(m.text())) errors.push(`${name}: ${m.text()}`); });
  page.who = name;
  return page;
}
const shot = async (page, name) => { if (!shots) return; await page.waitForTimeout(700); await page.screenshot({ path: `${shots}/${String(n++).padStart(2, '0')}-${name}.png` }); };
const btn = (p, name) => p.getByRole('button', { name });
const step = (t) => console.log(`- ${t}`);

async function join(page, code) {
  await page.goto(`${URL_}#${code}`);
  assert.equal(await page.locator('.code-input').inputValue(), code);
  await page.getByLabel('Nick').fill(page.who);
  await btn(page, 'Wchodzę').click();
  await page.locator('.lobby').waitFor();
}

/** Odczytuje kartę tak jak człowiek: klika i patrzy. */
async function readCard(page) {
  await page.locator('.deal .card').click({ clickCount: 3, delay: 20 });
  assert.equal(await page.evaluate(() => String(getSelection())), '', 'szybkie klikanie zaznacza tekst karty');
  const word = await page.locator('.card-word').innerText();
  const label = await page.locator('.card-label').innerText();
  return { page, word, imp: label.includes('Jesteś') };
}

try {
  step('jeden telefon: mecz na dwie rundy aż do podium');
  const solo = await device('Solo');
  await solo.goto(URL_);
  await btn(solo, 'Graj na jednym telefonie').click();
  await solo.getByLabel('Nick gracza 1').fill('Lisek');
  await btn(solo, 'Dodaj gracza').click();
  await solo.getByLabel('Nick gracza 4').fill('lisek');
  await btn(solo, 'Rozdaj karty').click();
  await solo.getByText('Dwie osoby mają ten sam nick').waitFor();
  await solo.getByLabel('Nick gracza 4').fill('Zenek');
  await btn(solo, 'Zmień').last().click();
  await shot(solo, 'rules-mobile');
  await btn(solo, /^W ciemno/).click();
  await solo.locator('.seg span', { hasText: 'Rundy' }).click();
  for (let i = 0; i < 3; i++) await btn(solo, 'Ile rund: mniej').click();
  await btn(solo, 'Gotowe').click();
  for (let round = 1; round <= 2; round++) {
    await btn(solo, round === 1 ? 'Rozdaj karty' : 'Następna runda').click();
    const words = [];
    for (let i = 0; i < 4; i++) {
      await solo.locator('.deal .card').click();
      words.push(await solo.locator('.card-word').innerText());
      assert.equal(await solo.locator('.card-label').innerText(), 'Hasło', 'w ciemno nikt nie wie, że jest impostorem');
      await btn(solo, i < 3 ? 'Zakryj i podaj dalej' : 'Wszyscy widzieli').click();
    }
    assert.equal(new Set(words).size, 2);
    await btn(solo, /^Start/).click();
    if (round === 1) { await btn(solo, 'Pauza').click(); await solo.reload(); await btn(solo, 'Graj na jednym telefonie').click(); await solo.locator('.paused').waitFor(); }
    await btn(solo, 'Głosujemy').click();
    await btn(solo, /^Remis/).click();
    await solo.getByText('Nikt nie wyleciał').waitFor();
  }
  await btn(solo, 'Słabe hasło').click();
  await btn(solo, /pokaż podium/).click();
  await solo.getByText('Mistrz kamuflażu').waitFor();
  const [png] = await Promise.all([solo.waitForEvent('download'), btn(solo, 'Wyślij wynik jako obrazek').click()]);
  assert.equal(png.suggestedFilename(), 'impostor-wynik.png');
  if (shots) await png.saveAs(`${shots}/match-image.png`);
  await btn(solo, 'Opcje').click();
  await solo.getByText('1 hasło już nie wypadnie').waitFor();
  const calm = () => solo.evaluate(() => document.documentElement.classList.contains('calm'));
  assert.equal(await calm(), !!process.env.CALM);
  await solo.getByText('Animacje', { exact: true }).click();
  assert.equal(await calm(), !process.env.CALM);
  await solo.reload();
  assert.equal(await calm(), !process.env.CALM, 'wybór animacji nie przetrwał odświeżenia');
  await solo.context().close();

  step('gospodarz zamyka przeglądarkę i otwiera pokój od nowa ze swojego linku');
  {
    const first = await device('Szef');
    await first.goto(URL_);
    await btn(first, 'Stwórz pokój').click();
    await first.getByLabel('Nick').fill('Szef');
    await btn(first, 'Stwórz pokój').click();
    const lone = (await first.locator('.code').innerText()).trim();
    await first.context().close();
    // Ten sam człowiek, ale inna przeglądarka (np. link otwarty z Messengera): nie ma tu zapisanego pokoju.
    const again = await device('Szef');
    await again.goto(`${URL_}#${lone}`);
    await again.getByLabel('Nick').fill('Szef');
    await btn(again, 'Wchodzę').click();
    await btn(again, 'To mój pokój, otwórz go od nowa').click({ timeout: 40_000 });
    await again.locator('.ticket .code', { hasText: lone }).waitFor();
    const guest = await device('Gość');
    await join(guest, lone);
    await again.locator('.lobby li', { hasText: 'Gość' }).waitFor();
    await guest.context().close();
    await again.context().close();
  }

  step('gospodarz tworzy pokój, reszta wchodzi linkiem');
  const host = await device('Lisek', { width: 1280, height: 800 });
  await host.goto(URL_);
  await shot(host, 'home-desktop');
  await btn(host, 'Stwórz pokój').click();
  await host.getByLabel('Nick').fill('Lisek');
  await btn(host, 'Stwórz pokój').click();
  const code = (await host.locator('.code').innerText()).trim();
  assert.match(code, /^[A-Z]{4}$/);
  assert.ok(await host.locator('.actions .btn').isDisabled(), 'start przed czasem');
  const ala = await device('Ala');
  const ola = await device('Ola');
  const kuba = await device('Kuba');
  for (const p of [ala, ola, kuba]) await join(p, code);
  await host.getByText('4 osoby w stadzie').waitFor();
  const all = [host, ala, ola, kuba];

  step('telewizor pokazuje kod i graczy, sam nie gra');
  const tv = await device('TV', { width: 1280, height: 720 });
  await tv.goto(`${URL_}#${code}-tv`);
  await tv.locator('.tv-ticket .qr svg').waitFor();
  assert.equal((await tv.locator('.tv-ticket .code').innerText()).trim(), code);
  await tv.getByText('4 osoby w stadzie').waitFor();
  await shot(tv, 'tv-lobby');

  step('czat i reakcje w lobby');
  await btn(ala, 'Czat').click();
  await ala.getByLabel('Wiadomość').fill('<img src=x onerror=alert(1)> siema');
  await ala.getByLabel('Wiadomość').press('Enter');
  await host.getByText('<img src=x onerror=alert(1)> siema').waitFor();
  await shot(ala, 'chat');
  await btn(ala, 'Reakcja 🦊').click();
  for (const p of [ala, host]) {
    await p.waitForFunction(() => { const i = document.querySelector('.fx i'); return i && getComputedStyle(i).opacity > 0.5 && i.getBoundingClientRect().top > 0; });
    await p.locator('.msg.react', { hasText: '🦊' }).waitFor();
  }
  await btn(ala, 'Zamknij czat').click();

  step('zasady: skojarzenia pisane, jedna kolejka');
  await host.getByRole('button', { name: 'Zmień', exact: true }).click();
  await host.locator('.seg span', { hasText: 'Pisane' }).click();
  await host.locator('fieldset', { hasText: 'Ile kolejek' }).locator('span', { hasText: /^1$/ }).click();
  await host.locator('.seg span', { hasText: 'Rundy' }).click();
  for (let i = 0; i < 3; i++) await btn(host, 'Ile rund: mniej').click();
  await shot(host, 'rules-desktop');
  await btn(host, 'Gotowe').click();
  await ala.getByText('skojarzenia pisane', { exact: false }).waitFor();
  await shot(host, 'lobby-desktop');
  await shot(ala, 'lobby');

  step('rozdanie: trzy takie same hasła i jeden impostor');
  await btn(host, 'Rozdaj karty').click();
  const cards = [];
  for (const p of all) cards.push(await readCard(p));
  const imp = cards.find((c) => c.imp);
  const crew = cards.filter((c) => !c.imp);
  assert.equal(crew.length, 3);
  assert.equal(new Set(crew.map((c) => c.word)).size, 1);
  await shot(crew.find((c) => c.page !== host).page, 'card-word');
  if (imp.page !== host) await shot(imp.page, 'card-imp');
  await tv.getByText('Karty rozdane').waitFor();
  assert.equal(await tv.locator('.card-word').count(), 0, 'telewizor widzi kartę');
  for (const p of all) await btn(p, 'Zapamiętane').click();

  step('skojarzenia po kolei, hasło zablokowane, jeden odświeża stronę');
  for (let i = 0; i < 4; i++) {
    const now = await Promise.any(all.map(async (p) => { await p.getByLabel('Twoje skojarzenie').waitFor(); return p; }));
    const card = cards.find((c) => c.page === now);
    if (!card.imp && i < 3) {
      await now.getByLabel('Twoje skojarzenie').fill(card.word);
      await now.getByLabel('Twoje skojarzenie').press('Enter');
      await now.getByText('To zdradza hasło').first().waitFor();
    }
    if (i === 1) { await now.reload(); await now.getByLabel('Twoje skojarzenie').waitFor(); }
    if (i === 2) await shot(now, 'clue-mine');
    await now.getByLabel('Twoje skojarzenie').fill(`trop ${i + 1}`);
    await now.getByLabel('Twoje skojarzenie').press('Enter');
    await now.getByLabel('Twoje skojarzenie').waitFor({ state: 'detached' });
  }

  step('dyskusja; gospodarz przeładowuje stronę w środku rundy');
  await ala.locator('.bigtime').waitFor();
  await shot(ala, 'talk-text');
  await shot(host, 'talk-desktop');
  await host.reload();
  await host.locator('.bigtime').waitFor();
  await ala.getByLabel('Wiadomość').waitFor();
  await ala.waitForFunction(() => !document.querySelector('.lost'), null, { timeout: 30_000 });
  await ola.waitForFunction(() => !document.querySelector('.lost'), null, { timeout: 30_000 });
  await host.waitForFunction(() => !document.querySelector('.order .away'), null, { timeout: 30_000 });
  await btn(ala, /Głosujmy już/).click();
  // Żółty przycisk „Chcesz głosować” wyjeżdżał poza ekran (łapał style słońca z nieba).
  const want = await btn(ala, /Chcesz głosować/).boundingBox();
  assert.ok(want.x >= 0 && want.x + want.width <= 390, `przycisk poza ekranem: ${JSON.stringify(want)}`);
  await shot(ala, 'want-vote');
  for (const p of [ola, kuba]) await btn(p, /Głosujmy już/).click();

  step('głosowanie na impostora i ostatnia szansa');
  for (const { page } of crew) {
    await page.locator('.pick', { hasText: imp.page.who }).click();
    if (page !== host && page === crew.at(-1).page) await shot(page, 'vote');
    await btn(page, /^Głosuję/).click();
  }
  await btn(imp.page, 'Wstrzymuję się').click();
  await imp.page.getByLabel('Twój strzał').waitFor();
  await shot(imp.page, 'guess');
  await imp.page.getByLabel('Twój strzał').fill(crew[0].word.toLowerCase());
  await btn(imp.page, 'Zgaduję').click();
  await ala.getByText('Lis się wywinął').waitFor();
  await ala.waitForTimeout(1800);
  await shot(ala, 'result-steal');
  await shot(host, 'result-desktop');
  await ala.locator('.board li', { hasText: imp.page.who }).locator('b', { hasText: /^2$/ }).waitFor();
  await btn(ala, 'Słabe hasło').click();
  await host.locator('.rate b', { hasText: '1' }).waitFor();

  step('druga runda na głos: wyrzucają niewinnego');
  await btn(host, 'Wróć do lobby').click();
  await host.getByRole('button', { name: 'Zmień', exact: true }).click();
  await host.locator('.seg span', { hasText: 'Na głos' }).click();
  await host.getByText('Dzikie karty', { exact: true }).click();
  await btn(host, 'Gotowe').click();
  await btn(host, 'Rozdaj karty').click();
  const second = [];
  for (const p of all) second.push(await readCard(p));
  for (const p of all) await btn(p, 'Zapamiętane').click();
  await ala.locator('.bigtime').waitFor();
  await shot(ala, 'talk-voice');
  await btn(ala, 'Moja karta').click();
  await ala.locator('dialog .card').click();
  await shot(ala, 'peek');
  await btn(ala, 'Zamknij').last().click();
  await btn(host, 'Opcje gospodarza').click();
  await shot(host, 'host-tools');
  await btn(host, 'Głosowanie teraz').click();
  const victim = second.find((c) => !c.imp && c.page !== host).page;
  for (const p of all) { if (p === victim) await btn(p, 'Wstrzymuję się').click(); else { await p.locator('.pick', { hasText: victim.who }).click(); await btn(p, /^Głosuję/).click(); } }
  await ala.getByText(/Zły trop|Błazen was ograł/).waitFor();
  await ala.waitForTimeout(1800);
  await shot(ala, 'result-lose');

  step('spóźniony widz, wyrzucenie, wyjście, zamknięcie pokoju');
  assert.equal(await btn(host, 'Następna runda').count(), 0);
  await btn(host, /pokaż podium/).click();
  await ala.locator('.podium').waitFor();
  await ala.waitForTimeout(1500);
  await shot(ala, 'podium');
  await shot(host, 'podium-desktop');
  assert.equal(await host.evaluate(() => JSON.parse(localStorage.getItem('impostor2:blocked')).length), 1);
  await btn(host, 'Nowy mecz').click();
  const late = await device('Spóźniony');
  await late.goto(`${URL_}#${code}`);
  await late.getByLabel('Nick').fill('Spóźniony');
  await btn(late, 'Wchodzę').click();
  await late.getByText('Oglądasz').waitFor();
  await shot(late, 'watching');
  await btn(host, 'Opcje gospodarza').click();
  await btn(host, 'Przerwij rundę').click();
  await host.locator('dialog').getByRole('button', { name: 'Przerwij' }).click();
  await btn(host, 'Usuń gracza Spóźniony').click();
  await host.locator('dialog').getByRole('button', { name: 'Usuń' }).click();
  await late.getByText('Wypadasz z pokoju').waitFor();
  await btn(kuba, 'Wyjdź').click();
  await kuba.locator('dialog').getByRole('button', { name: 'Wyjdź' }).click();
  await host.getByText('3 osoby w stadzie').waitFor();

  step('gospodarz znika: pokój przejmuje Ala, Ola i telewizor idą za nią');
  assert.equal(await ala.evaluate(() => JSON.parse(localStorage.getItem('impostor2:blocked') || '[]').length), 1, 'odrzucone hasło nie trafiło do ekipy');
  await host.context().close();
  await ola.getByText(/pokój przejmie Ala/).waitFor({ timeout: 30_000 });
  await shot(ola, 'takeover-wait');
  await ala.getByText(/Gospodarz nie odpowiada|Przenoszę/).first().waitFor({ timeout: 30_000 });
  await ala.waitForFunction((old) => { const c = document.querySelector('.ticket .code'); return c && c.textContent.trim() !== old; }, code, { timeout: 30_000 });
  const code2 = (await ala.locator('.ticket .code').innerText()).trim();
  await ola.getByText('Grę zacznie gospodarz, czyli Ala').waitFor({ timeout: 30_000 });
  await ola.locator('.lobby li', { hasText: 'Lisek' }).getByText('rozłączony').waitFor();
  await tv.locator('.tv-ticket .code', { hasText: code2 }).waitFor({ timeout: 40_000 });
  // Stary link z zaproszeniem dalej działa: prowadzi do nowego pokoju.
  const newbie = await device('Nowy');
  await newbie.goto(`${URL_}#${code}`);
  await newbie.getByLabel('Nick').fill('Nowy');
  await btn(newbie, 'Wchodzę').click();
  await newbie.locator('.ticket .code', { hasText: code2 }).waitFor({ timeout: 20_000 });
  await ala.getByText('Nowy', { exact: true }).waitFor();
  await btn(ala, 'Czat').click();
  await ala.getByText('Lisek zniknął. Pokój prowadzi teraz Ala.').waitFor();
  await btn(ala, 'Zamknij czat').click();
  await shot(ala, 'takeover-host');
  await btn(ala, 'Wyjdź').click();
  await btn(ala, 'Zamknij pokój').click();
  await ola.getByText('Pokój zamknięty').waitFor();
  await tv.getByText('Pokój zamknięty').waitFor();

  assert.deepEqual(errors, []);
  console.log('OK: cała gra online działa');
} catch (e) {
  console.error(e);
  if (errors.length) console.error('Błędy w przeglądarce:', errors);
  if (shots) for (const [i, c] of browser.contexts().entries()) await c.pages()[0].screenshot({ path: `${shots}/fail-${i}.png` });
  process.exitCode = 1;
} finally {
  await browser.close();
  broker.stop();
  server.close();
}
