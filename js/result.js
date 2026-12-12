// Ekran wyniku, wspólny dla obu trybów.
import { html, useEffect, useState } from '../vendor/preact-htm.js';
import { WILD } from './engine.js';
import { Icon } from './icons.js';
import { Avatar, Sheep } from './art.js';
import { Scene, CountUp, Btn, count, toast, Confetti } from './ui.js';
import { sfx } from './sound.js';

const TEXT = {
  caught: ['Mamy lisa!', 'Stado wygrywa, impostor złapany.'],
  guessed: ['Lis się wywinął', 'Impostor wpadł, ale odgadł hasło i kradnie wygraną.'],
  wrong: ['Zły trop', 'Wyleciał ktoś niewinny. Impostor wygrywa.'],
  tie: ['Nikt nie wyleciał', 'Głosy się rozłożyły i impostor zostaje na wolności.'],
  partial: ['Jeden uciekł', 'Nie złapaliście wszystkich impostorów.'],
  jester: ['Błazen was ograł', 'Chciał wylecieć i wyleciał. Wygrywa tylko on.'],
  'shot-hit': ['Celny strzał!', 'Snajper trafił impostora. Stado wygrywa.'],
  'shot-miss': ['Pudło', 'Snajper trafił niewinnego. Impostor wygrywa.'],
};

/** Im więcej zdemaskowanych, tym mniejsze portrety. */
export const faceSize = (n) => [148, 148, 112, 84][n];

/** Kciuk w górę lub w dół. Hasło z przewagą kciuków w dół nie wypadnie więcej. */
const Rate = ({ rates, rate }) => html`<div class="rate" role="group" aria-label="Oceń hasło"><span>Dobre hasło?</span>
  <button type="button" aria-pressed=${rates.mine === 1} aria-label="Dobre hasło" onClick=${() => { sfx.tap(); rate(1); }}><${Icon} n="up" size=${20} />${rates.up > 0 && html`<b>${rates.up}</b>`}</button>
  <button type="button" aria-pressed=${rates.mine === -1} aria-label="Słabe hasło, nie losuj więcej" onClick=${() => { sfx.tap(); rate(-1); }}><${Icon} n="down" size=${20} />${rates.down > 0 && html`<b>${rates.down}</b>`}</button></div>`;

export function Result({ r, players, scores, rates, rate }) {
  const by = (id) => players.find((p) => p.id === id) || { nick: 'Ktoś', avatar: 'duch' };
  const [title, sub] = TEXT[r.reason];
  const good = r.winner === 'crew';
  useEffect(() => { sfx.reveal(); const t = setTimeout(() => (good ? sfx.win() : sfx.lose()), 1250); return () => clearTimeout(t); }, []);
  const w = r.wild && WILD[r.wild.kind];
  const votes = r.votes && Object.entries(r.votes).filter(([, t]) => t.length);
  const guesses = Object.entries(r.guesses || {});
  return html`
    <${Scene} night=${!good} size="big">
      <div class="unmask">${r.impostors.map((id) => html`<figure key=${id}><${Avatar} id=${by(id).avatar} size=${faceSize(r.impostors.length)} bare /><figcaption>${by(id).nick}</figcaption></figure>`)}</div>
      ${good && html`<div class="cheer" aria-hidden="true">${[0, 1, 2].map((i) => html`<${Sheep} key=${i} />`)}</div>`}
    <//>
    <div class="col result">
      <header class="result-head"><h1>${title}</h1><p>${sub}</p></header>
      <div class="paper word-paper"><small>${r.word.cat}</small><b>${r.word.w}</b>
        ${r.decoy ? html`<span>Impostor miał: <strong>${r.decoy.w}</strong></span>` : html`<span>${[r.word.h && `podpowiedź: ${r.word.h}`, r.word.e].filter(Boolean).join(' ')}</span>`}</div>
      ${rates && html`<${Rate} rates=${rates} rate=${rate} />`}
      <ul class="facts">
        ${r.shot && html`<li><${Icon} n="crosshair" /><span><b>${by(r.shot.by).nick}</b> strzela w: <b>${by(r.shot.target).nick}</b></span></li>`}
        ${guesses.map(([id, g]) => html`<li key=${id}><${Icon} n=${g.ok ? 'check' : 'x'} /><span><b>${by(id).nick}</b> ${g.text ? html`zgaduje: „${g.text}”` : g.ok ? 'odgaduje hasło' : 'nie odgaduje hasła'}</span></li>`)}
        ${w && html`<li><${Icon} n=${w.icon} /><span><b>${by(r.wild.owner).nick}</b>: ${w.name}${r.wild.target ? html` (${r.wild.kind === 'lawyer' ? 'klient' : 'alibi'}: ${by(r.wild.target).nick})` : ''}</span></li>`}
      </ul>
      ${votes?.length > 0 && html`<section><h2>Kto na kogo</h2><ul class="ballots">${votes.map(([id, t]) => html`<li key=${id}><${Avatar} id=${by(id).avatar} size=${34} /><span>${by(id).nick}</span><${Icon} n="vote" size=${18} /><span class=${t.every((x) => r.impostors.includes(x)) ? 'hit' : ''}>${t.map((x) => by(x).nick).join(', ')}</span></li>`)}</ul></section>`}
      <section><h2>Punkty</h2><ol class="board">${[...scores].sort((a, b) => b.score - a.score).map((p) => html`<li key=${p.id}><${Avatar} id=${p.avatar} size=${42} /><span>${p.nick}</span>${r.pts[p.id] > 0 && html`<em>+${r.pts[p.id]}</em>`}<b aria-label=${count(p.score, 'punkt', 'punkty', 'punktów')}><${CountUp} from=${p.score - (r.pts[p.id] || 0)} to=${p.score} wait=${1700} /></b></li>`)}</ol></section>
    </div>`;
}

/** Obrazek z wynikiem. Moduł ładuje się dopiero po kliknięciu, bo w trakcie gry nie jest potrzebny. */
function ShareBtn({ data, players }) {
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      const { shareMatch } = await import('./share.js');
      if (await shareMatch(data, players) === 'saved') toast('Obrazek zapisany');
    } catch { toast('Nie udało się zrobić obrazka'); }
    setBusy(false);
  };
  return html`<div class="actions"><${Btn} kind="ghost" icon="image" disabled=${busy} onClick=${go}>${busy ? 'Rysuję…' : 'Wyślij wynik jako obrazek'}<//></div>`;
}

/** Koniec meczu: podium, tytuły i reszta stawki. */
export function Podium({ data, players, tv }) {
  const by = (id) => players.find((p) => p.id === id) || { nick: 'Ktoś', avatar: 'duch' };
  const top = data.places.slice(0, 3);
  const champs = data.places.filter((p) => p.place === 1).map((p) => by(p.id).nick);
  useEffect(() => { const t = setTimeout(() => sfx.win(), 900); return () => clearTimeout(t); }, []);
  return html`<${Confetti} />
    <${Scene} size="podium-scene" t=${0.3}><ol class="podium">${[top[1], top[0], top[2]].filter(Boolean).map((p) => html`<li key=${p.id} class=${`p${p.place}`}>
      <div class="podium-who"><${Avatar} id=${by(p.id).avatar} size=${p.place === 1 ? 104 : 78} /><b>${by(p.id).nick}</b></div><div class="step"><span>${p.place}</span><small>${count(p.score, 'punkt', 'punkty', 'punktów')}</small></div></li>`)}</ol><//>
    <div class="col result"><header class="result-head"><h1>${champs.length > 1 ? 'Remis na szczycie' : `Mecz wygrywa ${champs[0]}`}</h1></header>
      ${data.awards.length > 0 && html`<ul class="awards">${data.awards.map((a) => html`<li key=${a.title}><${Avatar} id=${by(a.id).avatar} size=${52} /><span><b>${a.title}</b><small>${by(a.id).nick}, ${a.note}</small></span><${Icon} n="award" /></li>`)}</ul>`}
      ${data.places.length > 3 && html`<ol class="board">${data.places.slice(3).map((p) => html`<li key=${p.id}><em>${p.place}.</em><${Avatar} id=${by(p.id).avatar} size=${42} /><span>${by(p.id).nick}</span><b>${p.score}</b></li>`)}</ol>`}
      ${!tv && html`<${ShareBtn} data=${data} players=${players} />`}
    </div>`;
}
