import { html, render, useState, useEffect, useRef } from '../vendor/preact-htm.js';
import { Home, Entry, loadProfile } from './home.js';
import { Solo } from './solo.js';
import { Online } from './online.js';
import { HostSession, ClientSession, savedHostRoom, forgetHostRoom } from './session.js';
import { cleanCode } from './net.js';
import { store } from './store.js';
import { Toasts, Confirm } from './ui.js';
import { Sky } from './sky.js';
import { ArtDefs } from './art.js';
import { watchKeyboard } from './keyboard.js';

// #KOD to zaproszenie do pokoju, #KOD-tv otwiera grę jako duży ekran.
const hashCode = () => { const c = cleanCode(location.hash.slice(1).split('-')[0]); return c.length === 4 ? c : ''; };
const hashTv = () => /-tv$/i.test(location.hash);
const setHash = (c, tv) => history.replaceState(null, '', c ? `#${c}${tv ? '-tv' : ''}` : location.pathname + location.search);

/** Po odświeżeniu strony wracamy tam, gdzie byliśmy: do własnego pokoju, na swoje miejsce albo do formularza. */
function boot() {
  const code = hashCode();
  const profile = loadProfile();
  const host = savedHostRoom();
  if (code && hashTv()) return { at: 'room', session: new ClientSession(code, null, { tv: true }) };
  if (code && host?.room.code === code && profile) return { at: 'room', session: new HostSession(profile, host) };
  if (code && profile && store.get(`seat:${code}`, null)) return { at: 'room', session: new ClientSession(code, profile) };
  if (code) return { at: 'join', code };
  return { at: 'home' };
}

function App() {
  const [s, setS] = useState(boot);
  const [, kick] = useState(0);
  const [quit, setQuit] = useState(false);
  const ref = useRef(s);
  ref.current = s;
  useEffect(() => { window.scrollTo(0, 0); }, [s.at]);
  // Pokój przeszedł do nowego gospodarza: ekran idzie za nim.
  useEffect(() => s.session?.on((ev) => { if (ev.t === 'moved') { setHash(ev.session.code, ev.session.tv); setS({ at: 'room', session: ev.session }); } }), [s.session]);

  // Ktoś wkleił link do innego pokoju w otwartej karcie.
  useEffect(() => {
    const onHash = () => {
      const code = hashCode();
      const now = ref.current;
      if (now.session) { if (code !== now.session.code) { setHash(now.session.code, now.session.tv); setQuit(true); } } else if (code) setS(boot());
    };
    addEventListener('hashchange', onHash);
    return () => removeEventListener('hashchange', onHash);
  }, []);

  const home = () => { setHash(''); setS({ at: 'home' }); };
  const exit = () => { ref.current.session?.leave(); home(); };
  const enter = (session) => { setHash(session.code, session.tv); setS({ at: 'room', session }); };
  const go = (to) => (to === 'resume' ? enter(new HostSession(loadProfile() || { nick: 'Gospodarz', avatar: 'lis' }, savedHostRoom())) : setS({ at: to }));

  let screen;
  // Pokoju nie ma, bo gospodarz wyszedł z gry. Jeśli to ty, otwórz go od nowa pod tym samym kodem: zaproszenie dalej działa.
  const reopen = () => { const old = ref.current.session; old?.leave(); enter(new HostSession(loadProfile() || old.profile, null, null, old.code)); };
  if (s.at === 'room') screen = html`<${Online} session=${s.session} exit=${exit} reopen=${reopen} />`;
  else if (s.at === 'solo') screen = html`<${Solo} exit=${home} />`;
  else if (s.at === 'create') screen = html`<${Entry} key="create" mode="create" back=${home} done=${(p) => enter(new HostSession(p))} />`;
  else if (s.at === 'join') screen = html`<${Entry} key=${`join${s.code}`} mode="join" code=${s.code} back=${home} done=${(p, code, tv) => enter(new ClientSession(code, p, { tv }))} />`;
  else screen = html`<${Home} go=${go} resume=${savedHostRoom()} forget=${() => { forgetHostRoom(); kick((n) => n + 1); }} />`;
  return html`<${ArtDefs} /><${Sky} />${screen}<${Toasts} />${quit && s.session && html`<${Confirm} title="Wyjść z pokoju?" text=${s.session.isHost ? 'Jesteś gospodarzem. Pokój zamknie się dla wszystkich.' : s.session.tv ? 'Ten ekran przestanie pokazywać grę.' : 'Twoje punkty przepadną.'} yes="Wyjdź" no="Zostaję" close=${() => setQuit(false)} onYes=${exit} />`}`;
}

watchKeyboard();
const root = document.getElementById('app');
root.textContent = '';
render(html`<${App} />`, root);

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
