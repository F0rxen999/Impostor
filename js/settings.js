// Panel zasad, wspólny dla obu trybów.
import { html, useState } from '../vendor/preact-htm.js';
import { CATEGORIES, parseCustom } from './words.js';
import { WILD, maxImpostors } from './engine.js';
import { Icon } from './icons.js';
import { Btn, Sheet, Switch, Segmented, Stepper, count, plural } from './ui.js';
import { sfx } from './sound.js';

const mins = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

/** Jednozdaniowe streszczenie zasad do lobby. */
export function summary(s, players, online) {
  const imps = Math.min(s.impostors, maxImpostors(players));
  const cats = s.cats.length + (s.useCustom ? 1 : 0);
  const out = [count(imps, 'impostor', 'impostorów', 'impostorów'), `${mins(s.time)} na dyskusję`, count(cats, 'kategoria', 'kategorie', 'kategorii')];
  if (s.blind) out.push('tryb w ciemno');
  else out.push({ word: 'impostor dostaje słowo', emoji: 'impostor dostaje emoji', none: 'bez podpowiedzi' }[s.hint]);
  if (s.wild) out.push('dzikie karty');
  if (online) out.push(s.talk === 'text' ? 'skojarzenia pisane' : 'rozmowa na głos');
  return out;
}

export const Summary = ({ s, players, online }) => html`<ul class="summary">${summary(s, players, online).map((x) => html`<li key=${x}>${x}</li>`)}</ul>`;

export function WildList() {
  return html`<ul class="wild-list">${Object.entries(WILD).map(([id, w]) => html`<li key=${id}><span class="dot"><${Icon} n=${w.icon} /></span><span><b>${w.name}</b>${w.desc}</span></li>`)}</ul>`;
}

export function SettingsSheet({ s, set, players, online, close }) {
  const [wild, showWild] = useState(false);
  const up = (patch) => set({ ...s, ...patch });
  const all = CATEGORIES.map((c) => c.id);
  const max = maxImpostors(players);
  const own = parseCustom(s.custom).length;
  return html`<${Sheet} title="Zasady" close=${close} cls="tall">
    <section><div class="sec-head"><h3>Kategorie</h3><div class="mini"><button type="button" onClick=${() => up({ cats: all })}>Wszystkie</button><button type="button" onClick=${() => up({ cats: [] })}>Żadna</button></div></div>
      <div class="cats">${CATEGORIES.map((c) => html`<button type="button" key=${c.id} class=${s.cats.includes(c.id) ? 'on' : ''} aria-pressed=${s.cats.includes(c.id)} onClick=${() => { sfx.tap(); up({ cats: s.cats.includes(c.id) ? s.cats.filter((x) => x !== c.id) : [...s.cats, c.id] }); }}>
        <${Icon} n=${c.icon} /><span>${c.name}</span><small>${c.words.length}</small></button>`)}</div>
      <${Switch} label="Własne hasła" note=${own ? `Masz ${count(own, 'hasło', 'hasła', 'haseł')}` : 'Wasze żarty, znajomi, miejsca'} on=${s.useCustom} set=${(v) => up({ useCustom: v })} />
      ${s.useCustom && html`<label class="field"><span>Jedno hasło w linii, po myślniku możesz dodać podpowiedź</span><textarea rows="6" value=${s.custom} placeholder=${'Wujek Staszek - wesele\nSylwester u Kuby - fajerwerki'} onInput=${(e) => up({ custom: e.currentTarget.value })}></textarea></label>`}
    </section>
    <section><h3>Impostor</h3>
      <${Segmented} label="Ilu impostorów" note=${max < 3 ? `Dwóch od 6 graczy, trzech od 9` : null} value=${Math.min(s.impostors, max)} set=${(v) => up({ impostors: v })} options=${Array.from({ length: max }, (_, i) => [i + 1, i + 1])} />
      <${Segmented} label="Co dostaje impostor" note=${s.blind ? 'W trybie w ciemno dostaje inne hasło' : null} value=${s.hint} disabled=${s.blind} set=${(v) => up({ hint: v })} options=${[['word', 'Słowo'], ['emoji', 'Emoji'], ['none', 'Nic']]} />
      <${Switch} label="Zna kategorię" on=${s.showCat || s.blind} disabled=${s.blind} set=${(v) => up({ showCat: v })} />
      <${Switch} label="Tryb w ciemno" note="Impostor dostaje inne hasło z tej samej kategorii i nie wie, że to on" on=${s.blind} set=${(v) => up({ blind: v })} />
      <${Switch} label="Ostatnia szansa" note="Złapany impostor może jeszcze zgadnąć hasło i ukraść wygraną" on=${s.lastChance} set=${(v) => up({ lastChance: v })} />
    </section>
    <section><h3>Przebieg</h3>
      <${Stepper} label="Czas dyskusji" value=${s.time} text=${mins(s.time)} min=${30} max=${900} step=${30} set=${(v) => up({ time: v })} />
      ${online && html`<${Segmented} label="Skojarzenia" note=${s.talk === 'text' ? 'Każdy po kolei wpisuje jedno, potem czat' : 'Gadacie przy stole albo na Discordzie'} value=${s.talk} set=${(v) => up({ talk: v })} options=${[['voice', 'Na głos'], ['text', 'Pisane']]} />`}
      ${online && s.talk === 'text' && html`<${Segmented} label="Ile kolejek" value=${s.clueRounds} set=${(v) => up({ clueRounds: v })} options=${[[1, 1], [2, 2], [3, 3]]} />`}
      <${Switch} label="Dzikie karty" note="Jeden niewinny dostaje w rundzie specjalną rolę" on=${s.wild} set=${(v) => up({ wild: v })} />
      <button type="button" class="textlink" aria-expanded=${wild} onClick=${() => showWild(!wild)}>${wild ? 'Schowaj dzikie karty' : 'Zobacz wszystkie dzikie karty'}</button>
      ${wild && html`<${WildList} />`}
    </section>
    <div class="actions stick"><${Btn} onClick=${close}>Gotowe<//></div>
  <//>`;
}
export { plural };
