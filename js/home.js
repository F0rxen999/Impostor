import { html, useState, useRef } from '../vendor/preact-htm.js';
import { Sheep, Mark, Avatar } from './art.js';
import { AVATAR_IDS, avatarForNick } from './avatars.js';
import { Icon } from './icons.js';
import { Btn, IconBtn, OptionsBtn, AvatarPicker, Scene } from './ui.js';
import { Help } from './help.js';
import { store } from './store.js';
import { cleanNick } from './room.js';
import { cleanCode } from './net.js';
import { sfx, buzz } from './sound.js';

/** Stado na stronie głównej. Jedna owca to lis: kliknij ją, a wyskoczy z wełny i schowa się gdzie indziej. */
function Flock() {
  const n = 5;
  const [fox, setFox] = useState(() => 1 + Math.floor(Math.random() * 3));
  const [out, setOut] = useState(false);
  const [hop, setHop] = useState(-1);
  const busy = useRef(false);
  const tap = (i) => {
    if (busy.current) return;
    if (i !== fox) { sfx.bleat(); setHop(i); setTimeout(() => setHop(-1), 400); return; }
    busy.current = true;
    sfx.win(); buzz(40); setOut(true);
    setTimeout(() => { setOut(false); setFox((f) => (f + 1 + Math.floor(Math.random() * (n - 1))) % n); busy.current = false; }, 1700);
  };
  return html`<div class="flock">${Array.from({ length: n }, (_, i) => html`
    <button type="button" key=${i} tabindex=${i === fox ? 0 : -1} aria-label=${i === fox ? 'Podejrzana owca' : 'Owca'} class=${`${hop === i ? 'hop' : ''} ${i === fox && out ? 'out' : ''}`} onClick=${() => tap(i)}><${Sheep} fox=${i === fox} /></button>`)}</div>`;
}

export function Home({ go, resume, forget }) {
  const [help, setHelp] = useState(false);
  return html`<main class="home">
    <${Scene} size="hero">
      <div class="home-top"><${OptionsBtn} /><${IconBtn} icon="help" label="Jak się gra" onClick=${() => setHelp(true)} /></div>
      <div class="brand"><${Mark} size=${104} /><h1 class="logo">Impostor</h1></div>
      <p class="tagline">Wszyscy znają hasło. Jeden tylko udaje.</p>
      <${Flock} />
    <//>
    <div class="col home-col">
      ${resume && html`<div class="resume"><span>Twój pokój <b>${resume.room.code}</b> nadal czeka.</span><${Btn} kind="sun" onClick=${() => go('resume')}>Wróć do gry<//><button type="button" class="textlink" onClick=${forget}>Zamknij pokój</button></div>`}
      <${Btn} icon="users" cls="huge" onClick=${() => go('create')}>Stwórz pokój<//>
      <${Btn} kind="paper" icon="link" onClick=${() => go('join')}>Dołącz z kodem<//>
      <${Btn} kind="ghost" icon="phone" onClick=${() => go('solo')}>Graj na jednym telefonie<//>
      <p class="credits">3 do 12 graczy. Bez kont i instalacji.<br />by Claude</p>
    </div>
    ${help && html`<${Help} close=${() => setHelp(false)} />`}
  </main>`;
}

export const loadProfile = () => {
  const p = store.get('profile', null);
  if (p?.avatar === 'zombie') p.avatar = 'goblin';
  return p && typeof p.nick === 'string' ? { nick: cleanNick(p.nick), avatar: AVATAR_IDS.includes(p.avatar) ? p.avatar : 'lis' } : null;
};

/** Nick, postać i (przy dołączaniu) kod pokoju. */
export function Entry({ mode, code: given, back, done }) {
  const saved = loadProfile();
  const [nick, setNick] = useState(saved?.nick || '');
  const [avatar, setAvatar] = useState(saved?.avatar || (() => AVATAR_IDS[Math.floor(Math.random() * AVATAR_IDS.length)]));
  const [touched, setTouched] = useState(!!saved);
  const [code, setCode] = useState(given || '');
  const joining = mode === 'join';
  const ok = cleanNick(nick) && (!joining || code.length === 4);
  const typeNick = (v) => { setNick(v); const own = avatarForNick(v); if (own && !touched) setAvatar(own); };
  const submit = (e) => {
    e.preventDefault();
    if (!ok) return;
    const profile = { nick: cleanNick(nick), avatar };
    store.set('profile', profile);
    done(profile, code);
  };
  return html`<main class="entry">
    <${Scene} size="small"><div class="bar"><${IconBtn} icon="back" label="Wróć" onClick=${back} /></div><div class="entry-me"><${Avatar} id=${avatar} size=${124} key=${avatar} cls="pop" /></div><//>
    <form class="col" onSubmit=${submit}>
      <h1>${joining ? 'Dołącz do pokoju' : 'Nowy pokój'}</h1>
      ${joining && html`<label class="field"><span>Kod pokoju</span><input class="code-input" value=${code} placeholder="BKRT" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" autofocus=${!given} onInput=${(e) => { const c = cleanCode(e.currentTarget.value); e.currentTarget.value = c; setCode(c); }} /></label>`}
      <label class="field"><span>Nick</span><input value=${nick} maxlength="14" placeholder="Jak na ciebie mówią?" autocomplete="nickname" enterkeyhint="go" autofocus=${!joining || !!given} onInput=${(e) => typeNick(e.currentTarget.value)} /></label>
      <div class="field"><span>Postać</span><${AvatarPicker} value=${avatar} set=${(a) => { setTouched(true); setAvatar(a); }} /></div>
      <div class="actions stick"><button type="submit" class="btn main" disabled=${!ok}><span>${joining ? 'Wchodzę' : 'Stwórz pokój'}</span></button>
        ${joining && html`<button type="button" class="textlink" disabled=${code.length !== 4} onClick=${() => done(null, code, true)}><${Icon} n="tv" size=${18} /> To telewizor albo laptop: tylko pokazuj grę</button>`}</div>
    </form>
  </main>`;
}
