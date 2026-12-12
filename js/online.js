// Ekrany gry w pokoju.
import { html, useState, useEffect, useLayoutEffect, useRef } from '../vendor/preact-htm.js';
import { renderSVG } from '../vendor/uqr.js';
import { MAX_PLAYERS, MIN_PLAYERS, WILD } from './engine.js';
import { REACTIONS } from './room.js';
import { Avatar } from './art.js';
import { Icon } from './icons.js';
import { Btn, IconBtn, OptionsBtn, Scene, Sheet, Confirm, RoleCard, PlayerPick, AvatarPicker, togglePick, dismiss, clock, count, toast, useLeft, useTicking, useWakeLock } from './ui.js';
import { SettingsSheet, Summary } from './settings.js';
import { Result, Podium, faceSize } from './result.js';
import { Help } from './help.js';
import { sfx, buzz } from './sound.js';

/** Dla czytników ekranu: co się właśnie zaczęło. */
const PHASE_NAME = { lobby: 'Lobby', deal: 'Rozdanie kart', clues: 'Skojarzenia', talk: 'Dyskusja', vote: 'Głosowanie', guess: 'Ostatnia szansa impostora', result: 'Wynik rundy', podium: 'Koniec meczu' };

const BYE = {
  closed: ['Pokój zamknięty', 'Gospodarz zakończył grę.'],
  kicked: ['Wypadasz z pokoju', 'Gospodarz cię usunął.'],
  full: ['Pokój jest pełny', `Mieści się w nim ${MAX_PLAYERS} graczy.`],
  elsewhere: ['Grasz w innej karcie', 'Ten pokój otwarto na tym samym urządzeniu jeszcze raz.'],
  bad: ['Nie udało się dołączyć', 'Odśwież stronę i spróbuj ponownie.'],
  missing: ['Nie ma takiego pokoju', 'Sprawdź kod. Gospodarz musi mieć grę otwartą na ekranie.'],
  offline: ['Brak połączenia', 'Nie udało się połączyć z żadnym serwerem. Sprawdź internet.'],
};

export function Online({ session, exit, reopen }) {
  useWakeLock();
  const [, kick] = useState(0);
  const [fx, setFx] = useState([]);
  const [modal, setModal] = useState(null); // quit | help | peek
  const [chatOpen, setChatOpen] = useState(false);
  const readTo = useRef(0);
  const prev = useRef({});

  // Layout effect i odświeżenie na starcie: szybkie połączenie potrafi wyprzedzić pierwsze rysowanie ekranu.
  useLayoutEffect(() => { kick((n) => n + 1); return session.on((ev) => {
    if (ev.t === 'view' || ev.t === 'status') kick((n) => n + 1);
    else if (ev.t === 'note') toast(ev.text);
    else if (ev.t === 'fx') {
      const id = Math.random();
      setFx((l) => [...l.slice(-14), { id, e: ev.e, nick: ev.nick, x: 10 + Math.random() * 72 }]);
      sfx.pop();
      setTimeout(() => setFx((l) => l.filter((f) => f.id !== id)), 2350);
    }
  }); }, [session]);

  const v = session.view;
  useEffect(() => {
    if (!v) return;
    const was = prev.current;
    if (was.phase && was.phase !== v.phase) {
      window.scrollTo(0, 0);
      setModal((m) => (m === 'peek' ? null : m));
      if (v.phase === 'deal') { sfx.turn(); buzz(60); setChatOpen(false); }
      if (v.phase === 'vote') { sfx.dusk(); buzz([80, 60, 160]); setChatOpen(false); }
    }
    if (v.phase === 'lobby' && was.n && v.players.length > was.n) sfx.join();
    else if (v.phase === 'lobby' && was.n && v.players.length < was.n) sfx.leave();
    const msg = v.chat.at(-1);
    if (was.msg !== undefined && msg && msg.n > was.msg && msg.from !== v.me && !msg.sys && !msg.react) sfx.msg();
    if (v.phase === 'clues' && v.turn === v.me && was.turn !== v.turn) { sfx.turn(); buzz(60); }
    prev.current = { phase: v.phase, n: v.players.length, turn: v.turn, msg: v.chat.at(-1)?.n || 0 };
  });

  const end = session.status === 'ended' ? session.bye : ['missing', 'offline'].includes(session.status) ? session.status : null;
  if (end) {
    const [title, text] = BYE[end] || BYE.bad;
    return html`<main class="entry"><${Scene} night size="big"><div class="unmask"><figure><${Avatar} id="duch" size=${140} /></figure></div><//><div class="col center"><h1>${title}</h1><p class="lead">${text}</p>
      <div class="actions">${session.retry && session.status !== 'ended' && html`<${Btn} icon="refresh" onClick=${() => session.retry()}>Spróbuj jeszcze raz<//>`}
        ${end === 'missing' && !session.tv && html`<${Btn} kind="sun" icon="crown" onClick=${reopen}>To mój pokój, otwórz go od nowa<//><p class="fine">Zaproszenie zostaje to samo. Kto czeka w grze, wróci sam.</p>`}
        <${Btn} kind="ghost" onClick=${exit}>Strona główna<//></div></div></main>`;
  }
  if (!v || (session.isHost && session.status === 'connecting')) return html`<main class="entry"><${Scene} size="big"><div class="unmask"><figure><${Avatar} id="lis" size=${140} cls="bob" /></figure></div><//><div class="col center"><h1>${session.takeover ? 'Przenoszę pokój' : session.isHost ? 'Otwieram pokój' : `Szukam pokoju ${session.code}`}</h1><p class="lead">${session.takeover ? 'Gospodarz zniknął, więc grę poprowadzi ktoś inny. Punkty zostają.' : 'To trwa kilka sekund.'}</p><div class="actions"><${Btn} kind="ghost" onClick=${exit}>Anuluj<//></div></div></main>`;

  const by = (id) => v.players.find((p) => p.id === id) || { id, nick: 'Ktoś', avatar: 'duch' };
  const nameOf = (id) => by(id).nick;
  const act = (m) => session.act(m);
  const isHost = v.me === v.host;
  const tv = !!v.tv;
  const inlineChat = v.phase === 'talk' && v.settings.talk === 'text';
  const lastMsg = v.chat.at(-1)?.n || 0;
  if (chatOpen || inlineChat || matchMedia('(min-width: 960px)').matches) readTo.current = lastMsg;
  const unread = v.chat.filter((m) => m.n > readTo.current && !m.sys && !m.react).length;
  const ctx = { v, act, by, nameOf, isHost, session, left: () => session.left(), setModal };
  const Screen = { lobby: Lobby, deal: Deal, clues: Clues, talk: Talk, vote: Vote, guess: Guess, result: End, podium: Finale }[v.phase];
  const idle = ['lobby', 'result', 'podium'].includes(v.phase);
  const watching = !idle && !v.role && !tv;

  return html`<main class=${`game online ${tv ? 'tv' : ''} ${chatOpen ? 'chat-open' : ''} ${inlineChat ? 'chat-inline' : ''}`}>
    <div class="bar over"><span class="bar-left"><${IconBtn} icon="door" label="Wyjdź" onClick=${() => setModal('quit')} />${v.phase !== 'lobby' && html`<b class="code-tag">${v.code}${v.roundNo > 0 && v.settings.match === 'rounds' && !idle ? html`<small>${v.match.rounds + 1}/${v.settings.goalRounds}</small>` : null}</b>`}</span>
      <span class="bar-right">${isHost && !idle && html`<${IconBtn} cls="host-btn" icon="crown" label="Opcje gospodarza" onClick=${() => setModal('host')} />`}${!inlineChat && html`<${IconBtn} cls="chat-btn" icon="chat" label="Czat" badge=${unread} onClick=${() => setChatOpen(!chatOpen)} />`}<${OptionsBtn} /><${IconBtn} icon="help" label="Jak się gra" onClick=${() => setModal('help')} /></span></div>
    <div class="stage" key=${v.phase + v.roundNo}>
      ${watching && html`<p class="watching"><${Icon} n="eye" size=${18} /> Oglądasz. Wchodzisz od następnej rundy.</p>`}
      <${Screen} ...${ctx} />
    </div>
    <${Chat} ...${ctx} close=${() => setChatOpen(false)} />
    <p class="sr" aria-live="polite">${v.phase === 'clues' && v.turn === v.me ? 'Twoja kolej' : PHASE_NAME[v.phase]}</p>
    <div class="fx" aria-hidden="true">${fx.map((f) => html`<i key=${f.id} style=${{ left: `${f.x}%` }}>${f.e}<small>${f.nick}</small></i>`)}</div>
    ${session.status === 'lost' && html`<div class="lost" role="status"><${Icon} n="off" /> ${isHost ? 'Brak internetu. Łączę ponownie…' : lostText(session.takeoverInfo?.())}</div>`}
    ${modal === 'help' && html`<${Help} close=${() => setModal(null)} />`}
    ${modal === 'host' && isHost && !idle && html`<${HostTools} ...${ctx} close=${() => setModal(null)} />`}
    ${modal === 'peek' && v.role && html`<${Peek} ...${ctx} close=${() => setModal(null)} />`}
    ${modal === 'quit' && html`<${Confirm} title="Wyjść z pokoju?" text=${isHost ? 'Jesteś gospodarzem. Pokój zamknie się dla wszystkich.' : tv ? 'Ten ekran przestanie pokazywać grę.' : 'Twoje punkty przepadną.'} yes=${isHost ? 'Zamknij pokój' : 'Wyjdź'} no="Zostaję" close=${() => setModal(null)} onYes=${exit} />`}
  </main>`;
}

/** Gospodarz nie odpowiada: mówimy, co się stanie i kiedy. */
function lostText(info) {
  if (!info) return 'Zgubiłem gospodarza. Łączę ponownie…';
  const s = Math.ceil(info.left / 1000);
  if (!s) return 'Przenoszę pokój…';
  return info.me ? `Gospodarz nie odpowiada. Za ${s} s przejmiesz pokój.` : `Gospodarz nie odpowiada. Za ${s} s pokój przejmie ${info.nick}.`;
}

// ---------------------------------------------------------------- lobby

function Lobby({ v, act, isHost }) {
  const [qr, setQr] = useState(false);
  const [rules, setRules] = useState(false);
  const [me, setMe] = useState(false);
  const [kickId, setKick] = useState(null);
  const url = `${location.origin}${location.pathname}#${v.code}`;
  const n = v.players.filter((p) => p.online).length;
  const copy = async () => { try { await navigator.clipboard.writeText(url); toast('Link skopiowany'); } catch { setQr(true); } };
  const share = async () => {
    if (!navigator.share) { copy(); return; }
    try { await navigator.share({ title: 'Impostor', text: `Wbijaj do pokoju ${v.code}`, url }); } catch (e) { if (e.name !== 'AbortError') copy(); }
  };
  const qrSvg = () => ({ __html: renderSVG(url, { border: 2, blackColor: '#1a1b3a', whiteColor: '#fffdf7' }) });
  if (v.tv) {
    return html`<${Scene} size="mid"><div class="ticket paper tv-ticket"><div class="qr" role="img" aria-label=${`Kod QR do pokoju ${v.code}`} dangerouslySetInnerHTML=${qrSvg()}></div><div><small>Zeskanuj albo wpisz kod</small><b class="code" aria-label=${v.code.split('').join(' ')}>${v.code}</b><small>${location.host}${location.pathname}</small></div></div><//>
      <div class="col"><div class="sec-head"><h1>${n < MIN_PLAYERS ? 'Czekamy na stado' : `${count(n, 'osoba', 'osoby', 'osób')} w stadzie`}</h1></div>
        <ul class="lobby">${v.players.map((p) => html`<li key=${p.id} class=${p.online ? '' : 'away'}><${Avatar} id=${p.avatar} size=${84} cls="pop" /><span class="who">${p.id === v.host && html`<${Icon} n="crown" size=${17} />`}${p.nick}</span><small>${!p.online ? 'rozłączony' : p.score ? count(p.score, 'punkt', 'punkty', 'punktów') : ''}</small></li>`)}</ul>
        <section class="rules"><div class="sec-head"><h2>Zasady</h2></div><${Summary} s=${v.settings} players=${n} online /></section></div>`;
  }
  return html`
    <${Scene} size="mid"><div class="ticket paper"><small>Kod pokoju</small><b class="code" aria-label=${v.code.split('').join(' ')}>${v.code}</b>
      <div class="ticket-btns"><button type="button" onClick=${share}><${Icon} n="share" size=${19} /> Wyślij link</button><button type="button" onClick=${() => setQr(true)}><${Icon} n="qr" size=${19} /> Kod QR</button></div></div><//>
    <div class="col"><div class="sec-head"><h1>${n < MIN_PLAYERS ? 'Czekamy na stado' : `${count(n, 'osoba', 'osoby', 'osób')} w stadzie`}</h1></div>
      <ul class="lobby">${v.players.map((p) => html`<li key=${p.id} class=${`${p.online ? '' : 'away'} ${p.id === v.me ? 'me' : ''}`}>
          <button type="button" disabled=${!(p.id === v.me || isHost)} aria-label=${p.id === v.me ? 'Zmień swój nick i postać' : isHost ? `Usuń gracza ${p.nick}` : p.nick} onClick=${() => (p.id === v.me ? setMe(true) : setKick(p))}><${Avatar} id=${p.avatar} size=${84} cls="pop" /></button>
          <span class="who">${p.id === v.host && html`<${Icon} n="crown" size=${17} />`}${p.nick}</span><small>${!p.online ? 'rozłączony' : p.score ? count(p.score, 'punkt', 'punkty', 'punktów') : p.id === v.me ? 'to ty' : ''}</small></li>`)}
        ${Array.from({ length: Math.max(0, MIN_PLAYERS - v.players.length) }, (_, i) => html`<li key=${`e${i}`} class="empty"><i></i><span class="who">wolne miejsce</span></li>`)}</ul>
      ${isHost && v.match.rounds > 0 && html`<button type="button" class="textlink" onClick=${() => act({ t: 'reset' })}>Zacznij mecz od zera</button>`}
      <section class="rules"><div class="sec-head"><h2>Zasady</h2>${isHost && html`<button type="button" class="chipbtn" onClick=${() => setRules(true)}><${Icon} n="sliders" size=${18} /> Zmień</button>`}</div><${Summary} s=${v.settings} players=${n} online /></section>
      <div class="actions stick">${isHost ? html`<${Btn} icon="card" disabled=${!!v.problem} onClick=${() => act({ t: 'start' })}>${v.problem ? (n < MIN_PLAYERS ? `Jeszcze ${count(MIN_PLAYERS - n, 'osoba', 'osoby', 'osób')} do startu` : 'Popraw zasady') : 'Rozdaj karty'}<//>${v.problem && n >= MIN_PLAYERS && html`<p class="problem">${v.problem}</p>`}` : html`<p class="waitline">Grę zacznie gospodarz, czyli ${v.players.find((p) => p.id === v.host)?.nick}.</p>`}</div>
    </div>
    ${qr && html`<${Sheet} title="Zeskanuj i graj" close=${() => setQr(false)}><div class="qr" role="img" aria-label=${`Kod QR do pokoju ${v.code}`} dangerouslySetInnerHTML=${qrSvg()}></div><p class="url">${url}</p><div class="actions"><${Btn} kind="ghost" icon="copy" onClick=${copy}>Skopiuj link<//></div>
      <p class="fine"><${Icon} n="tv" size=${16} /> Telewizor albo laptop może pokazywać grę wszystkim: otwórz na nim <b>${url}-tv</b></p><//>`}
    ${rules && html`<${RulesHost} v=${v} act=${act} players=${n} close=${() => setRules(false)} />`}
    ${me && html`<${Me} v=${v} act=${act} close=${() => setMe(false)} />`}
    ${kickId && html`<${Confirm} title=${`Usunąć gracza ${kickId.nick}?`} text="Nie będzie mógł wrócić do tego pokoju." yes="Usuń" close=${() => setKick(null)} onYes=${() => act({ t: 'kick', id: kickId.id })} />`}`;
}

/** Ustawienia trzymamy lokalnie, żeby pisanie w polu własnych haseł nie skakało. */
function RulesHost({ v, act, players, close }) {
  const [s, setS] = useState(v.settings);
  return html`<${SettingsSheet} s=${s} set=${(n) => { setS(n); act({ t: 'settings', settings: n }); }} players=${players} online close=${close} />`;
}

function Me({ v, act, close }) {
  const me = v.players.find((p) => p.id === v.me);
  const [nick, setNick] = useState(me.nick);
  const save = (e) => { e?.preventDefault(); if (nick.trim() && nick !== me.nick) act({ t: 'profile', nick }); close(); };
  return html`<${Sheet} title="Twoja postać" close=${close}><form onSubmit=${save}><label class="field"><span>Nick</span><input value=${nick} maxlength="14" onInput=${(e) => setNick(e.currentTarget.value)} /></label>
    <${AvatarPicker} value=${me.avatar} taken=${v.players.map((p) => p.avatar)} set=${(a) => act({ t: 'profile', avatar: a })} /><div class="actions"><button type="submit" class="btn main"><span>Zapisz</span></button></div></form><//>`;
}

// ---------------------------------------------------------------- runda

const Waiting = ({ ids, by, done }) => html`<ul class="waiting">${ids.map((id) => html`<li key=${id} class=${done.includes(id) ? 'done' : by(id).online === false ? 'away' : ''} title=${by(id).nick}><${Avatar} id=${by(id).avatar} size=${44} />${done.includes(id) && html`<${Icon} n="check" size=${16} />`}<span class="sr">${by(id).nick}${done.includes(id) ? ': gotowe' : ': czekamy'}</span></li>`)}</ul>`;

const SmallTime = ({ left }) => { const ms = useLeft(left); useTicking(ms); return html`<time class="smalltime" role="timer"><${Icon} n="hourglass" size=${18} /> ${clock(ms)}</time>`; };

function Deal({ v, act, by, nameOf }) {
  const [seen, setSeen] = useState(false);
  const ready = v.ready.includes(v.me);
  return html`<${Scene} size="back" /><div class="col center deal">
    ${v.role ? html`<h1 class="sr">Twoja karta</h1><${RoleCard} role=${v.role} who=${by(v.me)} nameOf=${nameOf} onSeen=${() => setSeen(true)} />` : html`<h1>Karty rozdane</h1>`}
    ${v.role && html`<div class="actions"><${Btn} icon="check" disabled=${!seen || ready} onClick=${() => act({ t: 'ready' })}>${ready ? 'Czekamy na resztę' : 'Zapamiętane'}<//></div>`}
    <${Waiting} ids=${v.order} by=${by} done=${v.ready} /></div>`;
}

const Order = ({ v, by }) => html`<ol class="order">${v.order.map((id, i) => {
  const mine = v.clues.filter((c) => c.id === id);
  return html`<li key=${id} class=${`${v.turn === id ? 'now' : ''} ${by(id).online === false ? 'away' : ''}`}><${Avatar} id=${by(id).avatar} size=${44} /><span class="who">${by(id).nick}${id === v.me ? html` <small>ty</small>` : ''}</span>
    ${v.settings.talk === 'text' ? html`<span class="clues">${mine.map((c) => html`<q key=${c.r}>${c.text}</q>`)}${v.turn === id && html`<i class="typing" role="img" aria-label="pisze"><b></b><b></b><b></b></i>`}</span>` : i === 0 ? html`<span class="first">zaczyna</span>` : null}</li>`; })}</ol>`;

function Clues({ v, act, by, left, setModal }) {
  const [text, setText] = useState('');
  const my = v.turn === v.me;
  useEffect(() => { setText(''); }, [v.clues.length]);
  const send = (e) => { e.preventDefault(); if (text.trim()) act({ t: 'clue', text }); };
  const mute = v.role?.wild?.kind === 'mute' && v.clueRound === 1;
  return html`<${Scene} t=${0.15} size="head"><div class="phase"><h1>${my ? 'Twoja kolej' : `Kolej: ${by(v.turn).nick}`}</h1><${SmallTime} left=${left} /></div><//>
    <div class="col"><p class="lead">${v.settings.clueRounds > 1 ? `Kolejka ${v.clueRound} z ${v.settings.clueRounds}. ` : ''}Jedno skojarzenie z hasłem, bez podawania hasła.</p>
      <${Order} v=${v} by=${by} />
      <div class="actions stick">${my && html`<form class="say" onSubmit=${send}><input value=${text} maxlength="40" autofocus placeholder=${mute ? 'Niemowa: tylko emoji' : 'Twoje skojarzenie'} aria-label="Twoje skojarzenie" autocomplete="off" enterkeyhint="send" onInput=${(e) => setText(e.currentTarget.value)} /><button class="btn main" disabled=${!text.trim()}><${Icon} n="send" /><span class="sr">Wyślij</span></button></form>`}
        ${v.role && html`<${Btn} kind="ghost" icon="eye" onClick=${() => setModal('peek')}>Moja karta<//>`}</div></div>`;
}

/** Osobno, żeby co sekundę odświeżał się tylko zegar, a nie cała lista graczy. */
function SunClock({ left, total, size }) {
  const ms = useLeft(left);
  useTicking(ms);
  return html`<${Scene} t=${1 - ms / total} center size=${size}><h1 class="sr">Dyskusja</h1><time class="bigtime" role="timer">${clock(ms)}</time><//>`;
}

function Talk({ v, act, by, left, setModal }) {
  const want = v.wants.includes(v.me);
  const text = v.settings.talk === 'text';
  return html`<${SunClock} left=${left} total=${v.total} size=${text ? 'short' : 'tall'} />
    <div class="col"><p class="lead center">${text ? 'Kto ściemniał? Gadajcie na czacie, póki świeci słońce.' : 'Po kolei rzucajcie skojarzenia, potem szukajcie impostora.'}</p>
      <${Order} v=${v} by=${by} />
      ${v.role && html`<div class="actions stick"><${Btn} kind=${want ? 'sun' : 'main'} icon="vote" aria-pressed=${want} onClick=${() => act({ t: 'want' })}>${want ? 'Chcesz głosować' : 'Głosujmy już'} (${v.wants.length}/${v.need})<//><${Btn} kind="ghost" icon="eye" onClick=${() => setModal('peek')}>Moja karta<//></div>`}</div>`;
}

function Peek({ v, act, by, nameOf, close }) {
  const [aim, setAim] = useState(false);
  const [target, setTarget] = useState([]);
  const sniper = v.role.wild?.kind === 'sniper' && ['clues', 'talk'].includes(v.phase);
  const others = v.order.filter((id) => id !== v.me).map(by);
  if (aim) return html`<${Sheet} title="W kogo strzelasz?" close=${close}><p>${WILD.sniper.desc}</p><${PlayerPick} players=${others} picked=${target} toggle=${(id) => setTarget([id])} /><div class="actions"><${Btn} kind="danger" icon="crosshair" disabled=${!target.length} onClick=${() => { act({ t: 'shoot', id: target[0] }); close(); }}>${target.length ? `Strzelam: ${nameOf(target[0])}` : 'Wybierz cel'}<//></div><//>`;
  return html`<${Sheet} title="Twoja karta" close=${close}><${RoleCard} role=${v.role} who=${by(v.me)} nameOf=${nameOf} /><div class="actions">${sniper && html`<${Btn} kind="danger" icon="crosshair" onClick=${() => setAim(true)}>Oddaj strzał<//>`}<${Btn} kind="ghost" onClick=${dismiss}>Zamknij<//></div><//>`;
}

function Vote({ v, act, by, nameOf, left }) {
  const [picked, setPicked] = useState([]);
  const sent = v.voted.includes(v.me);
  const others = v.order.filter((id) => id !== v.me).map(by);
  const shown = sent ? v.myVote || [] : picked;
  const marks = Object.fromEntries(v.clues.reduce((m, c) => m.set(c.id, [...(m.get(c.id) || []), c.text]), new Map()));
  for (const k of Object.keys(marks)) marks[k] = html`<small>${marks[k].join(', ')}</small>`;
  return html`<${Scene} night size="head"><div class="phase"><h1>${v.role ? 'Kto jest impostorem?' : 'Trwa głosowanie'}</h1><${SmallTime} left=${left} /></div><//>
    <div class="col">${v.role && html`<p class="lead">${v.impCount > 1 ? `Impostorów jest ${v.impCount}, zaznacz tyle osób.` : 'Głosy są tajne aż do końca.'}</p><${PlayerPick} players=${others} picked=${shown} disabled=${sent} marks=${marks} toggle=${(id) => setPicked(togglePick(picked, id, v.impCount))} />`}
      <${Waiting} ids=${v.order} by=${by} done=${v.voted} />
      ${v.role && html`<div class="actions stick">${sent ? html`<p class="waitline">Głos oddany. Czekamy na resztę.</p>` : html`<${Btn} icon="vote" disabled=${!picked.length} onClick=${() => { sfx.vote(); buzz(30); act({ t: 'vote', ids: picked }); }}>${picked.length ? `Głosuję: ${picked.map(nameOf).join(', ')}` : 'Wybierz podejrzanego'}<//><${Btn} kind="ghost" onClick=${() => act({ t: 'vote', ids: [] })}>Wstrzymuję się<//>`}</div>`}</div>`;
}

function Guess({ v, act, by, nameOf, left }) {
  const [text, setText] = useState('');
  const me = v.guessers.includes(v.me);
  return html`<${Scene} night size="big"><div class="unmask">${v.guessers.map((id) => html`<figure key=${id}><${Avatar} id=${by(id).avatar} size=${faceSize(v.guessers.length)} bare /><figcaption>${nameOf(id)}</figcaption></figure>`)}</div><//>
    <div class="col center"><h1>${me ? 'Mają cię!' : 'Impostor złapany'}</h1><p class="lead">${me ? 'Została jedna szansa. Odgadnij hasło, a wygrana jest twoja.' : `${v.guessers.map(nameOf).join(' i ')} próbuje odgadnąć hasło. Nie podpowiadajcie.`}</p><${SmallTime} left=${left} />
      ${v.mustGuess ? html`<div class="actions"><form class="say" onSubmit=${(e) => { e.preventDefault(); if (text.trim()) act({ t: 'guess', text }); }}><input value=${text} maxlength="40" autofocus placeholder="Hasło to…" aria-label="Twój strzał" autocomplete="off" enterkeyhint="send" onInput=${(e) => setText(e.currentTarget.value)} /><button class="btn main" disabled=${!text.trim()}><span>Zgaduję</span></button></form><p class="fine">Literówki i brak ogonków nie szkodzą.</p></div>` : me && html`<p class="waitline">Wysłane. Trzymaj kciuki.</p>`}</div>`;
}

function End({ v, act, isHost }) {
  const host = v.players.find((p) => p.id === v.host)?.nick;
  return html`<${Result} r=${v.result} players=${v.players} scores=${v.players} rates=${v.players.find((p) => p.id === v.me)?.playing && v.rates} rate=${(x) => act({ t: 'rate', v: x })} />
    <div class="col tail">${!v.tv && html`<${Reactions} act=${act} />`}<div class="actions stick">${isHost ? (v.match.over ? html`<${Btn} icon="trophy" onClick=${() => act({ t: 'podium' })}>Koniec meczu, pokaż podium<//>`
    : html`<${Btn} icon="refresh" disabled=${!!v.problem} onClick=${() => act({ t: 'start' })}>Następna runda<//>${v.problem && html`<p class="problem">${v.problem}</p>`}<${Btn} kind="ghost" onClick=${() => act({ t: 'lobby' })}>Wróć do lobby<//>`)
    : html`<p class="waitline">${v.match.over ? `Koniec meczu! Podium odsłoni ${host}.` : `Następną rundę zacznie ${host}.`}</p>`}</div></div>`;
}

function Finale({ v, act, isHost }) {
  return html`<${Podium} data=${v.podium} players=${v.players} tv=${v.tv} />
    <div class="col tail">${!v.tv && html`<${Reactions} act=${act} />`}<div class="actions stick">${isHost ? html`<${Btn} icon="refresh" disabled=${!!v.problem} onClick=${() => act({ t: 'start' })}>Nowy mecz<//><${Btn} kind="ghost" onClick=${() => act({ t: 'lobby' })}>Wróć do lobby<//>` : html`<p class="waitline">Nowy mecz zacznie ${v.players.find((p) => p.id === v.host)?.nick}.</p>`}</div></div>`;
}

const SKIP = { deal: 'Nie czekaj na resztę', clues: 'Pomiń tę osobę', talk: 'Głosowanie teraz', vote: 'Zamknij głosowanie', guess: 'Zakończ zgadywanie' };
/** Okienko z korony na górnym pasku: zawsze pod ręką, bez przewijania na dół ekranu. */
function HostTools({ v, act, close }) {
  const [ask, setAsk] = useState(false);
  if (ask) return html`<${Confirm} title="Przerwać rundę?" text="Wszyscy wrócą do lobby, a punkty za tę rundę przepadną." yes="Przerwij" no="Gramy dalej" close=${close} onYes=${() => act({ t: 'lobby' })} />`;
  const run = (m) => (e) => { act(m); dismiss(e); };
  return html`<${Sheet} title="Opcje gospodarza" close=${close}><div class="host-tools">
    <${Btn} icon="next" onClick=${run({ t: 'skip' })}>${SKIP[v.phase]}<//>
    ${v.phase === 'talk' && html`<${Btn} kind="paper" icon="plus" onClick=${run({ t: 'more' })}>Dodaj minutę<//>`}
    <${Btn} kind="ghost" icon="x" onClick=${() => setAsk(true)}>Przerwij rundę<//></div><//>`;
}

// ---------------------------------------------------------------- czat

const Reactions = ({ act }) => html`<div class="reacts" role="group" aria-label="Reakcje">${REACTIONS.map((e) => html`<button type="button" key=${e} aria-label=${`Reakcja ${e}`} onClick=${() => act({ t: 'react', e })}>${e}</button>`)}</div>`;

function Chat({ v, act, left, close }) {
  const [text, setText] = useState('');
  const box = useRef();
  const last = v.chat.at(-1)?.n;
  useEffect(() => { const b = box.current; if (b) b.scrollTop = b.scrollHeight; }, [last, v.phase]);
  const [, kick] = useState(0);
  const muteLeft = v.phase === 'talk' && v.role?.wild?.kind === 'mute' ? left() - v.total / 2 : 0;
  const mute = muteLeft > 0;
  useEffect(() => { if (!mute) return undefined; const t = setTimeout(() => kick((n) => n + 1), muteLeft + 50); return () => clearTimeout(t); }, [mute, v.total]);
  const send = (e) => { e.preventDefault(); if (!text.trim()) return; act({ t: 'chat', text }); setText(''); };
  return html`<aside class="chat" aria-label="Czat"><header><h2>Czat</h2><${IconBtn} icon="x" label="Zamknij czat" onClick=${close} /></header>
    <div class="msgs" ref=${box} role="log">${v.chat.length ? v.chat.map((m) => (m.sys ? html`<p class="sys" key=${m.n}>${m.text}</p>` : html`<p class=${`msg ${m.from === v.me ? 'mine' : ''} ${m.react ? 'react' : ''}`} key=${m.n}>${m.from !== v.me && html`<${Avatar} id=${m.avatar} size=${32} />`}<span>${m.from !== v.me && html`<b>${m.nick}</b>`}${m.text}</span></p>`)) : html`<p class="sys">Cisza na pastwisku. Napisz coś.</p>`}</div>
    ${!v.tv && html`<${Reactions} act=${act} />`}
    ${!v.tv && html`<form class="say" onSubmit=${send}><input value=${text} maxlength="160" disabled=${!v.canChat} placeholder=${!v.canChat ? 'Czat wróci w dyskusji' : mute ? 'Niemowa: tylko emoji' : 'Napisz wiadomość'} aria-label="Wiadomość" autocomplete="off" enterkeyhint="send" onInput=${(e) => setText(e.currentTarget.value)} /><button class="btn main" disabled=${!v.canChat || !text.trim()}><${Icon} n="send" /><span class="sr">Wyślij</span></button></form>`}</aside>`;
}
