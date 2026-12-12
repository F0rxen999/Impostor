// Tryb na jednym telefonie: karta idzie z rąk do rąk.
import { html, useState, useEffect, useLayoutEffect, useRef } from '../vendor/preact-htm.js';
import { MIN_PLAYERS, MAX_PLAYERS, WILD, createRound, roleFor, needsGuess, settle, addStats, matchOver, podium, settingsProblem } from './engine.js';
import { AVATAR_IDS, avatarForNick } from './avatars.js';
import { Avatar, Sheep } from './art.js';
import { Icon } from './icons.js';
import { Btn, IconBtn, OptionsBtn, Scene, Sheet, Confirm, RoleCard, PlayerPick, togglePick, dismiss, clock, count, toast, useLeft, useTicking, useWakeLock } from './ui.js';
import { SettingsSheet, Summary } from './settings.js';
import { Result, Podium, faceSize } from './result.js';
import { Help } from './help.js';
import { store } from './store.js';
import { cleanNick } from './room.js';
import { sfx, buzz } from './sound.js';

// Puste miejsca: kto nie wpisze nicka, gra jako „Gracz 1”, „Gracz 2”…
const DEFAULT_CREW = ['', '', ''];
const freshMatch = () => ({ rounds: 0, stats: {}, over: false });
const TTL = 2 * 60 * 60 * 1000;

let uid = Date.now();
const newPlayer = (nick, others) => {
  const taken = others.map((p) => p.avatar);
  const own = avatarForNick(nick);
  return { id: `s${uid++}`, nick, score: 0, avatar: own && !taken.includes(own) ? own : AVATAR_IDS.filter((a) => !taken.includes(a) && !['lis', 'goblin', 'taxi'].includes(a))[0] || AVATAR_IDS.find((a) => !taken.includes(a)) || 'duch' };
};

function load() {
  const s = store.get('solo', null);
  if (s && Array.isArray(s.players) && s.players.every((p) => p && typeof p.nick === 'string' && p.id)) {
    s.players.forEach((p) => { if (p.avatar === 'zombie') p.avatar = 'goblin'; });
    s.match ||= freshMatch();
    if (Date.now() - s.at >= TTL) s.match = freshMatch();
    const fresh = Date.now() - s.at < TTL && s.step !== 'setup' && s.round;
    return fresh ? s : { players: s.players.map((p) => ({ ...p, score: Date.now() - s.at < TTL ? p.score : 0 })), step: 'setup', match: s.match, memory: s.memory || { used: [], impostors: [] } };
  }
  const players = [];
  DEFAULT_CREW.forEach((n) => players.push(newPlayer(n, players)));
  return { players, step: 'setup', match: freshMatch(), memory: { used: store.get('used', []), impostors: [] } };
}

export function Solo({ exit }) {
  useWakeLock();
  const [st, setSt] = useState(load);
  const [settings, setSettings] = useState(() => store.settings());
  const [quit, setQuit] = useState(false);
  const up = (patch) => setSt((s) => ({ ...s, ...patch }));
  // Od razu, a nie po narysowaniu: odświeżenie strony tuż po kliknięciu nie może zgubić ruchu.
  useLayoutEffect(() => { store.set('solo', { ...st, at: Date.now() }); store.set('used', st.memory.used); }, [st]);
  useEffect(() => { window.scrollTo(0, 0); }, [st.step, st.idx]);
  const saveSettings = (s) => { setSettings(s); store.saveSettings(s); };

  const start = () => {
    const players = st.players.map((p, i) => ({ ...p, nick: cleanNick(p.nick) || `Gracz ${i + 1}` }));
    if (players.length < MIN_PLAYERS) { toast(`Wpisz co najmniej ${MIN_PLAYERS} graczy.`); return; }
    if (new Set(players.map((p) => p.nick.toLocaleLowerCase('pl'))).size < players.length) { toast('Dwie osoby mają ten sam nick. Zmień jeden.'); return; }
    const problem = settingsProblem(settings);
    if (problem) { toast(problem); return; }
    const newMatch = st.match.over;
    if (newMatch) players.forEach((p) => { p.score = 0; });
    const memory = { used: [...st.memory.used], blocked: store.get('blocked', []), impostors: [...st.memory.impostors], starters: [...(st.memory.starters || [])] };
    const round = createRound(players.map((p) => p.id), settings, memory);
    setSt({ players, memory, round, rated: 0, match: newMatch ? freshMatch() : st.match, step: 'deal', idx: 0, left: settings.time * 1000, total: settings.time * 1000, running: false, out: [], result: null });
  };
  const finish = (end) => {
    const res = settle(st.round, end);
    const r = { ...res, ...end, word: st.round.word, decoy: st.round.decoy, impostors: st.round.impostors, wild: st.round.wild, guesses: end.guesses || {} };
    const players = st.players.map((p) => ({ ...p, score: p.score + (res.pts[p.id] || 0) }));
    const rounds = st.match.rounds + 1;
    const stats = addStats(JSON.parse(JSON.stringify(st.match.stats)), st.round, end);
    up({ step: 'result', result: r, players, match: { rounds, stats, over: matchOver(settings, players.map((p) => p.score), rounds) } });
  };

  const rate = (v) => {
    const now = st.rated === v ? 0 : v;
    const rest = store.get('blocked', []).filter((k) => k !== st.round.word.key);
    store.set('blocked', now < 0 ? [...rest, st.round.word.key] : rest);
    up({ rated: now });
  };
  const toSetup = () => up({ step: 'setup', round: null, ...(st.match.over && { match: freshMatch(), players: st.players.map((p) => ({ ...p, score: 0 })) }) });

  const props = { st, up, settings, finish, nameOf: (id) => st.players.find((p) => p.id === id)?.nick, by: (id) => st.players.find((p) => p.id === id) };
  const Screen = { deal: Deal, starter: Starter, talk: Talk, verdict: Verdict, guess: Guess }[st.step];
  if (st.step === 'setup') return html`<${Setup} st=${st} up=${up} settings=${settings} setSettings=${saveSettings} start=${start} exit=${exit} />`;
  if (st.step === 'podium') return html`<main class="game"><div class="bar over"><span></span><${OptionsBtn} /></div><div class="stage" key="podium"><${Podium} data=${podium(st.players, st.match.stats)} players=${st.players} />
    <div class="col tail"><div class="actions stick"><${Btn} icon="refresh" onClick=${start}>Nowy mecz<//><${Btn} kind="ghost" onClick=${toSetup}>Zmień graczy lub zasady<//></div></div></div></main>`;
  if (st.step === 'result') return html`<main class="game"><div class="bar over"><span></span><${OptionsBtn} /></div><div class="stage" key="result"><${Result} r=${st.result} players=${st.players} scores=${st.players} rates=${{ up: 0, down: 0, mine: st.rated || 0 }} rate=${rate} />
    <div class="col tail"><div class="actions stick">${st.match.over ? html`<${Btn} icon="trophy" onClick=${() => up({ step: 'podium' })}>Koniec meczu, pokaż podium<//>` : html`<${Btn} icon="refresh" onClick=${start}>Następna runda<//><${Btn} kind="ghost" onClick=${toSetup}>Zmień graczy lub zasady<//>`}</div></div></div></main>`;
  return html`<main class="game"><div class="bar over"><${IconBtn} icon="x" label="Przerwij rundę" onClick=${() => setQuit(true)} /><${OptionsBtn} /></div>
    <div class="stage" key=${st.step}><${Screen} ...${props} /></div>
    ${quit && html`<${Confirm} title="Przerwać rundę?" text="Hasło przepadnie, punkty zostaną." yes="Przerwij" no="Gramy dalej" close=${() => setQuit(false)} onYes=${toSetup} />`}</main>`;
}

function Setup({ st, up, settings, setSettings, start, exit }) {
  const [rules, setRules] = useState(false);
  const [help, setHelp] = useState(false);
  const list = useRef();
  const edit = (id, nick) => up({ players: st.players.map((p) => (p.id === id ? { ...p, nick, avatar: (() => { const a = avatarForNick(nick); return a && !st.players.some((x) => x.id !== id && x.avatar === a) ? a : p.avatar; })() } : p)) });
  const add = () => { up({ players: [...st.players, newPlayer('', st.players)] }); setTimeout(() => list.current?.querySelector('li:last-child input')?.focus(), 30); };
  const named = st.players.length;
  const swap = (p) => { const free = AVATAR_IDS.filter((a) => a === p.avatar || !st.players.some((x) => x.avatar === a)); up({ players: st.players.map((x) => (x.id === p.id ? { ...x, avatar: free[(free.indexOf(p.avatar) + 1) % free.length] } : x)) }); sfx.tap(); };
  return html`<main class="entry">
    <${Scene} size="small"><div class="bar"><${IconBtn} icon="back" label="Wróć" onClick=${exit} /><span class="bar-right"><${OptionsBtn} /><${IconBtn} icon="help" label="Jak się gra" onClick=${() => setHelp(true)} /></span></div>
      <div class="cheer still" aria-hidden="true">${[0, 1, 2].map((i) => html`<${Sheep} key=${i} fox=${i === 1} />`)}</div><//>
    <div class="col"><h1>Kto gra?</h1>
      <ul class="crew" ref=${list}>${st.players.map((p, i) => html`<li key=${p.id}><button type="button" class="crew-face" aria-label=${`Zmień postać: ${p.nick || `gracz ${i + 1}`}`} onClick=${() => swap(p)}><${Avatar} id=${p.avatar} size=${46} /></button>
        <input value=${p.nick} maxlength="14" aria-label=${`Nick gracza ${i + 1}`} placeholder=${`Gracz ${i + 1}`} autocomplete="off" enterkeyhint="next" onInput=${(e) => edit(p.id, e.currentTarget.value)} onKeyDown=${(e) => { if (e.key === 'Enter' && i === st.players.length - 1 && st.players.length < MAX_PLAYERS) add(); }} />
        ${p.score > 0 && html`<small>${count(p.score, 'punkt', 'punkty', 'punktów')}</small>`}
        ${st.players.length > MIN_PLAYERS && html`<${IconBtn} icon="x" label=${`Usuń: ${p.nick || `gracz ${i + 1}`}`} onClick=${() => up({ players: st.players.filter((x) => x.id !== p.id) })} />`}</li>`)}</ul>
      ${st.players.length < MAX_PLAYERS && html`<${Btn} kind="ghost" icon="plus" onClick=${add}>Dodaj gracza<//>`}
      ${st.players.some((p) => p.score > 0) && html`<button type="button" class="textlink" onClick=${() => up({ match: freshMatch(), players: st.players.map((p) => ({ ...p, score: 0 })) })}>Zacznij mecz od zera</button>`}
      <section class="rules"><div class="sec-head"><h2>Zasady</h2><button type="button" class="chipbtn" onClick=${() => setRules(true)}><${Icon} n="sliders" size=${18} /> Zmień</button></div><${Summary} s=${settings} players=${named} /></section>
      <div class="actions stick"><${Btn} icon="card" onClick=${start}>Rozdaj karty<//></div></div>
    ${rules && html`<${SettingsSheet} s=${settings} set=${setSettings} players=${named} close=${() => setRules(false)} />`}
    ${help && html`<${Help} close=${() => setHelp(false)} />`}
  </main>`;
}

function Deal({ st, up, by, nameOf }) {
  const [seen, setSeen] = useState(false);
  const id = st.round.order[st.idx];
  const p = by(id);
  const last = st.idx === st.round.order.length - 1;
  const next = () => { setSeen(false); if (last) up({ step: 'starter' }); else up({ idx: st.idx + 1 }); };
  return html`<${Scene} size="back" /><div class="col center deal">
    <h1 class="sr">Rozdanie kart</h1>
    <p class="lead">${st.idx === 0 ? 'Telefon bierze' : 'Podaj telefon dalej:'} <b>${p.nick}</b></p>
    <${RoleCard} key=${id} role=${roleFor(st.round, id)} who=${p} nameOf=${nameOf} onSeen=${() => setSeen(true)} />
    <div class="dots" role="img" aria-label=${`Karta ${st.idx + 1} z ${st.round.order.length}`}>${st.round.order.map((x, i) => html`<i key=${x} class=${i < st.idx ? 'done' : i === st.idx ? 'now' : ''}></i>`)}</div>
    <div class="actions"><${Btn} disabled=${!seen} onClick=${next}>${last ? 'Wszyscy widzieli' : 'Zakryj i podaj dalej'}<//></div></div>`;
}

function Starter({ st, up, by }) {
  const p = by(st.round.order[0]);
  return html`<${Scene} size="big"><div class="unmask"><figure><${Avatar} id=${p.avatar} size=${150} cls="pop" /></figure></div><//>
    <div class="col center"><h1>Zaczyna ${p.nick}</h1><p class="lead">Rzuć pierwsze skojarzenie. Potem po kolei w lewo, co najmniej dwie kolejki.</p>
    <div class="actions"><${Btn} icon="play" onClick=${() => { sfx.turn(); up({ step: 'talk', running: true, until: Date.now() + st.left }); }}>Start, słońce zachodzi<//></div></div>`;
}

function Talk({ st, up, finish, by, nameOf }) {
  const [peek, setPeek] = useState(null); // null | 'list' | id
  const left = useLeft(() => (st.running ? Math.max(0, st.until - Date.now()) : st.left));
  useTicking(left, st.running);
  useEffect(() => { if (st.running && left <= 0) { sfx.dusk(); buzz([80, 60, 160]); up({ step: 'verdict', running: false, left: 0 }); } }, [left <= 0, st.running]);
  const pause = () => up(st.running ? { running: false, left } : { running: true, until: Date.now() + st.left });
  const wildNote = st.round.wild?.kind === 'mute' && st.running && left > st.total / 2 - 1500 && left <= st.total / 2;
  useEffect(() => { if (wildNote) toast('Połowa czasu. Jeśli ktoś był Niemową, może już mówić.'); }, [wildNote]);
  return html`<${Scene} t=${1 - left / st.total} center size="vast"><time class="bigtime" role="timer">${clock(left)}</time>${!st.running && html`<b class="paused">Pauza</b>`}<//>
    <div class="col center"><p class="lead">Patrzcie sobie w oczy. Kto mówi ogólnikami?</p>
      <div class="actions"><${Btn} icon="vote" onClick=${() => up({ step: 'verdict', running: false, left })}>Głosujemy<//>
        <div class="pair"><${Btn} kind="ghost" icon=${st.running ? 'pause' : 'play'} onClick=${pause}>${st.running ? 'Pauza' : 'Wznów'}<//><${Btn} kind="ghost" icon="eye" onClick=${() => setPeek('list')}>Moja karta<//></div></div></div>
    ${peek && html`<${Peek} ...${{ st, peek, setPeek, finish, by, nameOf }} />`}`;
}

function Peek({ st, peek, setPeek, finish, by, nameOf }) {
  const [aim, setAim] = useState(false);
  const [target, setTarget] = useState([]);
  const [seen, setSeen] = useState(false);
  const close = () => setPeek(null);
  const all = st.round.ids.map(by);
  if (peek === 'list') return html`<${Sheet} title="Czyja karta?" close=${close}><p>Wybierz siebie i odwróć ekran od reszty.</p><${PlayerPick} players=${all} picked=${[]} toggle=${setPeek} /><//>`;
  const role = roleFor(st.round, peek);
  if (aim) return html`<${Sheet} title="W kogo strzelasz?" close=${close}><p>${WILD.sniper.desc}</p><${PlayerPick} players=${all.filter((p) => p.id !== peek)} picked=${target} toggle=${(id) => setTarget([id])} />
    <div class="actions"><${Btn} kind="danger" icon="crosshair" disabled=${!target.length} onClick=${() => finish({ shot: { by: peek, target: target[0] } })}>${target.length ? `Strzelam: ${nameOf(target[0])}` : 'Wybierz cel'}<//></div><//>`;
  return html`<${Sheet} title="Twoja karta" close=${close}><${RoleCard} role=${role} who=${by(peek)} nameOf=${nameOf} onSeen=${() => setSeen(true)} />
    <div class="actions">${seen && role.wild?.kind === 'sniper' && html`<${Btn} kind="danger" icon="crosshair" onClick=${() => setAim(true)}>Oddaj strzał<//>`}<${Btn} kind="ghost" onClick=${dismiss}>Zamknij<//></div><//>`;
}

function Verdict({ st, up, settings, finish, by }) {
  const k = st.round.impostors.length;
  const [picked, setPicked] = useState([]);
  const decide = (out) => { if (needsGuess(st.round, out, settings.lastChance)) up({ step: 'guess', out }); else finish({ out }); };
  return html`<${Scene} night size="small" /><div class="col grow"><h1>Kto wylatuje?</h1>
    <p class="lead">Na trzy każdy pokazuje palcem ${k > 1 ? `${k} osoby` : 'jedną osobę'}. Zaznacz, kto dostał najwięcej głosów.${st.round.wild?.kind === 'mayor' || settings.wild ? ' Jeśli jest wśród was Burmistrz, niech się ujawni: jego głos liczy się podwójnie.' : ''}</p>
    <${PlayerPick} players=${st.round.ids.map(by)} picked=${picked} toggle=${(id) => setPicked(togglePick(picked, id, k))} />
    <div class="actions stick"><${Btn} disabled=${!picked.length} onClick=${() => decide(picked)}>${picked.length ? `Wylatuje ${picked.map((id) => by(id).nick).join(' i ')}` : 'Zaznacz gracza'}<//><${Btn} kind="ghost" onClick=${() => decide([])}>Remis, nikt nie wylatuje<//></div></div>`;
}

function Guess({ st, finish, by }) {
  const [shown, setShown] = useState(false);
  const imps = st.round.impostors.map(by);
  const end = (ok) => finish({ out: st.out, guessed: ok ? imps[0].id : null, guesses: { [imps[0].id]: { text: '', ok } } });
  return html`<${Scene} night size="big"><div class="unmask">${imps.map((p) => html`<figure key=${p.id}><${Avatar} id=${p.avatar} size=${faceSize(imps.length)} bare /></figure>`)}</div><//>
    <div class="col center"><h1>${imps.map((p) => p.nick).join(' i ')}: ostatnia szansa</h1><p class="lead">Złapany impostor mówi na głos, jakie było hasło. Jedna próba.</p>
      ${shown ? html`<div class="paper word-paper"><small>${st.round.word.cat}</small><b>${st.round.word.w}</b></div><div class="actions pair"><${Btn} icon="check" onClick=${() => end(true)}>Trafił<//><${Btn} kind="danger" icon="x" onClick=${() => end(false)}>Pudło<//></div>`
    : html`<div class="actions"><${Btn} icon="eye" onClick=${() => setShown(true)}>Już zgadł, pokaż hasło<//></div>`}</div>`;
}
