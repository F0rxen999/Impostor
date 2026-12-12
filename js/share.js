// Wynik meczu jako obrazek do wysłania na grupę: podium, punkty i tytuły.
// Rysowane na canvasie z tych samych postaci co w grze, bez żadnego serwera.
import { html, render } from '../vendor/preact-htm.js';
import { Avatar, Mark, ArtDefs } from './art.js';

const W = 1080;
const H = 1350;
const INK = '#14172b';
const WOOL = '#f6f1e6';
const FOX = '#ec7746';
const GROUND = 640; // gdzie kończy się niebo i stoi podium

/** Rysunek z gry jako obrazek. Definicje gradientów wklejamy do środka, bo obrazek nie widzi strony. */
async function picture(vnode) {
  const box = document.createElement('div');
  render(html`${vnode}<${ArtDefs} />`, box);
  const [svg, defsSvg] = box.querySelectorAll('svg');
  svg.prepend(defsSvg.querySelector('defs').cloneNode(true));
  svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(svg))}`;
  render(null, box);
  const img = new Image();
  img.src = url;
  await img.decode();
  return img;
}

/** Tekst przycięty do szerokości, z wielokropkiem. */
function fit(ctx, text, max) {
  if (ctx.measureText(text).width <= max) return text;
  let t = text;
  while (t.length > 1 && ctx.measureText(`${t}…`).width > max) t = t.slice(0, -1);
  return `${t}…`;
}

/**
 * @param data    wynik podium() z engine.js
 * @param players [{ id, nick, avatar }]
 * @returns Blob z obrazkiem PNG
 */
export async function matchImage(data, players) {
  const by = (id) => players.find((p) => p.id === id) || { nick: 'Ktoś', avatar: 'duch' };
  await Promise.all(['800 90px Bricolage', '600 40px Gabarito', '800 40px Gabarito'].map((f) => document.fonts?.load(f).catch(() => {})));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');

  // Niebo o zachodzie i ciemna hala, jak w grze.
  const sky = ctx.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, '#e59b7a');
  sky.addColorStop(1, '#f4cd9d');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, GROUND);
  ctx.fillStyle = '#efc05c';
  ctx.globalAlpha = 0.55;
  ctx.beginPath(); ctx.arc(900, 150, 90, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#2f5d4a';
  ctx.beginPath(); ctx.moveTo(0, GROUND - 90); ctx.quadraticCurveTo(300, GROUND - 160, 600, GROUND - 105); ctx.quadraticCurveTo(860, GROUND - 60, W, GROUND - 130); ctx.lineTo(W, GROUND); ctx.lineTo(0, GROUND); ctx.fill();
  ctx.fillStyle = '#10332b';
  ctx.fillRect(0, GROUND - 20, W, H - GROUND + 20);
  ctx.beginPath(); ctx.moveTo(0, GROUND); ctx.quadraticCurveTo(540, GROUND - 60, W, GROUND); ctx.fill();

  // Nagłówek z logo.
  ctx.drawImage(await picture(html`<${Mark} size=${120} />`), 64, 56, 120, 120);
  ctx.fillStyle = INK;
  ctx.font = '800 90px Bricolage, sans-serif';
  ctx.fillText('Impostor', 200, 150);
  const champs = data.places.filter((p) => p.place === 1).map((p) => by(p.id).nick);
  ctx.font = '800 56px Bricolage, sans-serif';
  ctx.fillText(fit(ctx, champs.length > 1 ? 'Remis na szczycie' : `Mecz wygrywa ${champs[0]}`, W - 128), 64, 240);

  // Podium: drugie, pierwsze, trzecie miejsce.
  const top = data.places.slice(0, 3);
  const slots = [[top[1], 210, 120], [top[0], 540, 165], [top[2], 870, 90]];
  for (const [p, x, step] of slots) {
    if (!p) continue;
    const size = p.place === 1 ? 150 : 120;
    const base = GROUND;
    ctx.fillStyle = p.place === 1 ? '#efc05c' : WOOL;
    ctx.beginPath(); ctx.roundRect(x - 120, base - step, 240, step, [18, 18, 0, 0]); ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = '800 64px Bricolage, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(p.place), x, base - step + 70);
    ctx.drawImage(await picture(html`<${Avatar} id=${by(p.id).avatar} size=${size} />`), x - size / 2, base - step - size - 46, size, size);
    ctx.font = '800 36px Gabarito, sans-serif';
    ctx.fillText(fit(ctx, by(p.id).nick, 230), x, base - step - 12);
    ctx.textAlign = 'left';
  }

  // Punkty wszystkich i tytuły.
  let y = GROUND + 72;
  // Punkty wszystkich i tytuły; od pięciu pozycji w dwóch kolumnach.
  const grid = async (items, top, rowH, draw) => {
    const two = items.length > 4 || (items === data.awards && items.length > 2);
    const per = two ? Math.ceil(items.length / 2) : items.length;
    const colW = two ? (W - 128 - 24) / 2 : W - 128;
    for (const [i, item] of items.entries()) await draw(item, 64 + (i >= per ? colW + 24 : 0), top + (i % per) * rowH, colW);
    return top + per * rowH;
  };
  ctx.font = '800 40px Bricolage, sans-serif';
  ctx.fillStyle = WOOL;
  ctx.fillText('Punkty', 64, y);
  y = await grid(data.places.slice(0, 12), y + 22, 62, async (p, x, ry, colW) => {
    ctx.fillStyle = 'rgb(255 255 255 / .07)';
    ctx.beginPath(); ctx.roundRect(x, ry, colW, 54, 14); ctx.fill();
    ctx.drawImage(await picture(html`<${Avatar} id=${by(p.id).avatar} size=${44} />`), x + 7, ry + 5, 44, 44);
    ctx.fillStyle = WOOL;
    ctx.font = '600 28px Gabarito, sans-serif';
    ctx.fillText(fit(ctx, `${p.place}. ${by(p.id).nick}`, colW - 150), x + 62, ry + 37);
    ctx.font = '800 30px Gabarito, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(String(p.score), x + colW - 18, ry + 38);
    ctx.textAlign = 'left';
  });

  const room = H - 100 - (y + 60);
  const fits = Math.max(0, Math.floor(room / 66)) * (data.awards.length > 2 ? 2 : 1);
  if (data.awards.length && fits) {
    y += 54;
    ctx.fillStyle = WOOL;
    ctx.font = '800 40px Bricolage, sans-serif';
    ctx.fillText('Tytuły', 64, y);
    await grid(data.awards.slice(0, fits), y + 16, 66, async (a, x, ry, colW) => {
      ctx.drawImage(await picture(html`<${Avatar} id=${by(a.id).avatar} size=${52} />`), x, ry + 4, 52, 52);
      ctx.fillStyle = FOX;
      ctx.font = '800 27px Gabarito, sans-serif';
      ctx.fillText(fit(ctx, a.title, colW - 70), x + 66, ry + 28);
      ctx.fillStyle = 'rgb(246 241 230 / .75)';
      ctx.font = '600 23px Gabarito, sans-serif';
      ctx.fillText(fit(ctx, `${by(a.id).nick}, ${a.note}`, colW - 70), x + 66, ry + 56);
    });
  }

  ctx.fillStyle = 'rgb(246 241 230 / .6)';
  ctx.font = '600 28px Gabarito, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Zagraj: ${location.host}${location.pathname}`.replace(/\/$/, ''), W / 2, H - 40);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

/** Wysyła obrazek przez systemowe „Udostępnij”, a gdzie się nie da, pobiera go jako plik. */
export async function shareMatch(data, players) {
  const blob = await matchImage(data, players);
  const file = new File([blob], 'impostor-wynik.png', { type: 'image/png' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Impostor: wynik meczu' }); return 'shared'; } catch (e) { if (e.name === 'AbortError') return 'cancel'; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 10_000);
  return 'saved';
}
