// Ilustracje gry: geometryczne maski ze światłem z lewej strony, rysowane w SVG.
// Cień to ta sama bryła przycięta do prawej połowy; przycięcie i gradienty siedzą raz w <ArtDefs/>.
import { html, Component } from '../vendor/preact-htm.js';

/** Rysunki zależą tylko od propsów, więc nie ma po co porównywać ich ścieżek przy każdej zmianie stanu gry. */
const still = (draw) => class extends Component {
  shouldComponentUpdate(next) { return Object.keys({ ...next, ...this.props }).some((k) => next[k] !== this.props[k]); }

  render(props) { return draw(props); }
};

const INK = '#14172b';
const CREAM = '#f4ead9';

/** Obrys z drobnych loków, czyli wełna. */
function fleece(cx, cy, rx, ry, n, r, turn = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((i + turn) / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  }
  return `${d}M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
}
const RUFF = fleece(60, 60, 49, 49, 24, 6.8);

/** Wspólne definicje. Muszą być w dokumencie raz, poza display:none (Safari). */
export const ArtDefs = () => html`<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>
  <clipPath id="half"><rect x="60" y="0" width="60" height="120" /></clipPath>
  <linearGradient id="wool" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fffaf0" /><stop offset=".55" stop-color="#f3ecdf" /><stop offset="1" stop-color="#cfc8bd" /></linearGradient>
  <linearGradient id="coat" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffaf0" /><stop offset=".5" stop-color="#efe7d9" /><stop offset="1" stop-color="#b3afae" /></linearGradient>
</defs></svg>`;

/** Bryła z cieniem po prawej. */
const solid = (d, fill, shade = 0.16) => html`<path d=${d} fill=${fill} /><path d=${d} fill=${INK} opacity=${shade} clip-path="url(#half)" />`;
/** Para symetrycznych kształtów; prawy w cieniu. */
const pair = (d, fill, dark = fill) => html`<path d=${d} fill=${fill} /><path d=${d} fill=${dark} transform="matrix(-1 0 0 1 120 0)" />`;
/** Oczy w kształcie migdałów. tilt > 0 = spojrzenie spode łba. */
const eyes = (x, y, { w = 6, h = 3.6, tilt = 0, iris = null } = {}) => {
  const one = (cx, s) => html`<g transform=${`translate(${cx} ${y}) rotate(${s * tilt})`}>
    <path d=${`M${-w} 0Q0 ${-h * 2} ${w} 0Q0 ${h * 2} ${-w} 0Z`} fill=${iris || INK} />${iris && html`<ellipse rx=${h * 0.5} ry=${h * 0.92} fill=${INK} />`}
    <circle cx=${-w * 0.22} cy=${-h * 0.36} r="1.05" fill="#fff" opacity=".9" /></g>`;
  return html`<g class="eyes">${one(x, 1)}${one(120 - x, -1)}</g>`;
};
const line = (d, w = 2, c = INK) => html`<path d=${d} stroke=${c} stroke-width=${w} fill="none" stroke-linecap="round" stroke-linejoin="round" />`;

const FACES = {
  lis: () => html`
    ${pair('M33 19Q50 28 56 43L32 58Q27 36 33 19Z', '#e2683a', '#b94e28')}${pair('M36.5 29Q45 35 49 43L37 50Q34 39 36.5 29Z', '#4a2320')}
    ${solid('M29 52Q42 37 60 39Q78 37 91 52Q86 72 66 92Q60 98 54 92Q34 72 29 52Z', '#e2683a', 0.2)}
    ${pair('M29 52Q45 55 52 71Q55 82 60 96Q56 95 54 92Q34 72 29 52Z', '#f8e9d6', '#d9c2b0')}
    ${eyes(46.5, 61, { w: 6.2, h: 3, tilt: 20 })}<path d="M54.5 87.500Q60 84.5 65.5 87.500Q64 94.5 60 95.500Q56 94.5 54.5 87.500Z" fill=${INK} />`,
  kot: () => html`
    ${pair('M33 22Q47 31 55 42L31 60Q28 38 33 22Z', '#59618a', '#434a70')}${pair('M36 31Q44 37 48 43L36 51Q34 40 36 31Z', '#d99a9f')}
    ${solid('M30 60Q32 38 60 38Q88 38 90 60Q88 88 60 91Q32 88 30 60Z', '#59618a')}
    <path d="M55 38.500h10l-2.5 12h-5Z" fill="#363c5e" />${pair('M41 42l7 9-9-5Z', '#363c5e')}
    <path d="M43 76Q60 63 77 76Q72 89 60 90Q48 89 43 76Z" fill="#dfe1ec" />${eyes(46, 60, { w: 7, h: 4.4, tilt: 10, iris: '#e9bf4b' })}
    <path d="M56 72h8l-4 4.500Z" fill="#b9666f" />${line('M60 76.500v3Q56 83 52 81M60 79.500Q64 83 68 81', 1.8)}${line('M41 77l-13-2M41 81l-12 3M79 77l13-2M79 81l12 3', 1.2, '#dfe1ec')}`,
  mis: () => html`
    ${pair('M25 40a12 12 0 1 1 22-4L30 52Q26 47 25 40Z', '#80502f', '#5f3a22')}${pair('M30 40a7 7 0 0 1 13-3L33 47Z', '#b98561')}
    ${solid('M29 62Q29 36 60 36Q91 36 91 62Q90 91 60 93Q30 91 29 62Z', '#80502f')}
    ${solid('M42 76Q43 62 60 62Q77 62 78 76Q75 90 60 90Q45 90 42 76Z', '#d8b088', 0.1)}${eyes(46, 57, { w: 4.6, h: 2.9 })}
    <path d="M53 67Q60 63 67 67Q66 74 60 75Q54 74 53 67Z" fill=${INK} />${line('M60 75v4Q55 84 51 81M60 79Q65 84 69 81', 1.9)}`,
  zaba: () => html`
    ${pair('M29 45a13.5 13.5 0 1 1 27 0v12H30Z', '#6c9c4b', '#517b39')}
    ${solid('M25 66Q27 47 60 47Q93 47 95 66Q92 91 60 92Q28 91 25 66Z', '#6c9c4b')}<path d="M29 72Q60 88 91 72Q86 91 60 92Q34 91 29 72Z" fill="#c6d08f" />
    ${eyes(42.5, 44, { w: 8.5, h: 5, iris: '#ecc862' })}${line('M30 70Q60 85 90 70', 2.2)}<circle cx="56" cy="61" r="1.3" fill=${INK} /><circle cx="64" cy="61" r="1.3" fill=${INK} />
    <g fill="#446b2e" opacity=".65"><circle cx="36" cy="61" r="2.6" /><circle cx="44" cy="65" r="1.7" /><circle cx="82" cy="59" r="2.4" /></g>`,
  sowa: () => html`
    ${solid('M28 25Q44 37 60 36Q76 37 92 25Q97 58 88 78Q78 95 60 96Q42 95 32 78Q23 58 28 25Z', '#70563f')}
    ${solid('M60 50Q50 37 37 44Q29 52 33 65Q40 79 60 80Q80 79 87 65Q91 52 83 44Q70 37 60 50Z', '#dcc7a5', 0.1)}
    <circle cx="46" cy="58" r="9.5" fill="#e2a63b" /><circle cx="74" cy="58" r="9.5" fill="#c98e2c" /><circle cx="46.5" cy="58" r="5.2" fill=${INK} /><circle cx="73.5" cy="58" r="5.2" fill=${INK} /><circle cx="44.8" cy="56" r="1.4" fill="#fff" /><circle cx="71.8" cy="56" r="1.4" fill="#fff" />
    ${line('M33 41Q47 41 55 52M87 41Q73 41 65 52', 3.4, '#46331f')}<path d="M54.5 63Q60 59 65.5 63L60 76Z" fill="#383447" />${line('M45 86q3 3.5 6 0M57 89q3 3.5 6 0M69 86q3 3.5 6 0', 1.8, '#c0a67f')}`,
  swinka: () => html`
    ${pair('M30 27Q48 29 55 41L35 57Q26 44 30 27Z', '#cf8286', '#aa6369')}${solid('M29 62Q30 37 60 37Q90 37 91 62Q89 91 60 92Q31 91 29 62Z', '#e3a09f')}
    ${eyes(45, 57, { w: 4.8, h: 2.9, tilt: -4 })}${solid('M45 72Q46 62 60 62Q74 62 75 72Q74 82 60 82Q46 82 45 72Z', '#cf8286', 0.1)}
    <ellipse cx="54.5" cy="72" rx="2.4" ry="4" fill="#6f333f" /><ellipse cx="65.5" cy="72" rx="2.4" ry="4" fill="#6f333f" />${line('M52 87Q60 90.5 68 87', 1.8, '#6f333f')}`,
  krolik: () => html`
    ${pair('M40 50Q29 25 37 9Q52 13 56 45Z', '#b3a08c', '#8f7d6b')}${pair('M43 44Q36 26 40 16Q49 22 52 43Z', '#dfb3a7')}
    ${solid('M33 66Q33 42 60 42Q87 42 87 66Q85 91 60 94Q35 91 33 66Z', '#b3a08c')}<path d="M44 78Q60 64 76 78Q72 91 60 93Q48 91 44 78Z" fill="#efe6d8" />
    ${eyes(46.5, 62, { w: 5, h: 3.5 })}<path d="M56 73h8l-4 4Z" fill="#b76a68" />${line('M60 77v3Q56 83.5 52 82M60 80Q64 83.5 68 82', 1.7)}<path d="M57 82.500h6v5.500q-3 1.5-6 0Z" fill="#fff" /><path d="M60 82.500v6" stroke="#b9b0a4" stroke-width="1" />`,
  panda: () => html`
    ${pair('M25 40a12 12 0 1 1 22-4L30 52Q26 47 25 40Z', '#262a40', '#14172b')}${solid('M29 63Q29 37 60 37Q91 37 91 63Q90 91 60 92Q30 91 29 63Z', '#ece8e0', 0.14)}
    ${pair('M38 66Q35 54 45 51Q55 50 54 59Q50 69 43 70Q39 70 38 66Z', '#262a40')}${eyes(47, 59.5, { w: 4, h: 2.6, iris: '#f4ead9' })}
    <path d="M54 71Q60 67.5 66 71Q65 76.5 60 77.500Q55 76.5 54 71Z" fill=${INK} />${line('M60 77.500v3Q56 84.5 52 82.500M60 80.500Q64 84.5 68 82.5', 1.8)}`,
  pies: () => html`
    ${solid('M32 60Q32 35 60 35Q88 35 88 60Q87 91 60 94Q33 91 32 60Z', '#c99a5b')}${pair('M42 37Q25 35 21 55Q20 73 28 80Q38 74 40 56Z', '#6a4327', '#4f301b')}
    <path d="M54 35Q60 34 66 35L64 62Q75 69 75 79Q72 92 60 93Q48 92 45 79Q45 69 56 62Z" fill="#f1e4cd" />${eyes(47, 57, { w: 5, h: 3.2, tilt: -6 })}
    <path d="M52.5 69Q60 65 67.5 69Q66 76 60 77Q54 76 52.5 69Z" fill=${INK} />${line('M60 77v3.500Q55 85.5 50 83M60 80.500Q65 85.5 70 83', 1.9)}`,
  kaczka: () => html`
    ${solid('M31 58Q32 29 60 29Q88 29 89 58Q88 89 60 91Q32 89 31 58Z', '#2f6b58', 0.24)}<path d="M36 80Q60 94 84 80Q78 91 60 92Q42 91 36 80Z" fill="#f0ebe0" />
    ${eyes(46, 52, { w: 5, h: 3.4 })}${solid('M35 71Q46 58 60 60Q74 58 85 71Q78 82 60 82Q42 82 35 71Z', '#dfa13a', 0.14)}${line('M38 72Q60 77 82 72', 1.8, '#8a5a14')}<circle cx="56" cy="66" r="1.2" fill="#6d4610" /><circle cx="64" cy="66" r="1.2" fill="#6d4610" />`,
  jez: () => html`
    ${solid('M60 18L66 28 75 20 78 31 89 27 87 39 98 41 91 50 101 57 91 63 98 73 87 76 86 86H34L33 76 22 73 29 63 19 57 29 50 22 41 33 39 31 27 42 31 45 20 54 28Z', '#54433a')}
    ${line('M60 26v9M48 28l4 9M72 28l-4 9M37 37l7 6M83 37l-7 6M30 51l8 3M90 51l-8 3', 1.8, '#a08a78')}
    ${solid('M36 62Q37 45 52 48Q57 50 60 54Q63 50 68 48Q83 45 84 62Q81 82 66 92Q60 96 54 92Q39 82 36 62Z', '#dcbb95', 0.12)}${eyes(49, 65, { w: 4.6, h: 3.2 })}<path d="M54 86Q60 82 66 86Q65 94 60 94.500Q55 94 54 86Z" fill=${INK} />`,
  krowa: () => html`
    ${pair('M43 38Q30 35 29 20Q39 26 50 32Z', '#d2bd94', '#a8946d')}${pair('M41 43Q27 37 17 46Q23 58 38 55Z', '#2e2a36', '#1c1a26')}
    ${solid('M37 46Q44 34 60 34Q76 34 83 46Q86 68 77 86Q60 97 43 86Q34 68 37 46Z', '#ece6dc', 0.14)}<path d="M37 46Q43 36 54 34.500Q61 52 51 64Q44 69 37.5 66Q35 56 37 46Z" fill="#2e2a36" />
    ${eyes(47, 56, { w: 4.6, h: 3.1, iris: '#8c6337' })}${solid('M40 80Q44 68 60 68Q76 68 80 80Q76 94 60 94Q44 94 40 80Z', '#d3a09b', 0.12)}<ellipse cx="52" cy="79" rx="2.5" ry="3.4" fill="#5b2f36" /><ellipse cx="68" cy="79" rx="2.5" ry="3.4" fill="#5b2f36" />${line('M53 88Q60 90.5 67 88', 1.7, '#5b2f36')}`,
  goblin: () => html`
    ${pair('M39 47Q21 39 3 43Q13 62 37 67Z', '#7a9a45', '#5a7631')}${pair('M36 51Q24 46 12 47Q20 57 36 61Z', '#4b6029')}<circle cx="17" cy="56" r="3.6" fill="none" stroke="#e5b84b" stroke-width="2" />
    ${solid('M33 52Q35 27 60 27Q85 27 87 52Q86 70 77 82Q70 95 60 96Q50 95 43 82Q34 70 33 52Z', '#7a9a45', 0.2)}
    <path d="M36 46Q46 43 57 53L55 57Q45 51 37 53Z" fill="#4b6029" /><path d="M84 46Q74 43 63 53L65 57Q75 51 83 53Z" fill="#3c4e20" />
    ${eyes(46.5, 58.5, { w: 6.6, h: 3.4, tilt: 17, iris: '#f0c443' })}
    <path d="M56.5 55Q60 52 63.5 55Q69 68 68 74Q64 80 59 77Q52 79 52 73Q53 65 56.5 55Z" fill="#8fae55" /><path d="M60 53.500Q62 53.5 63.5 55Q69 68 68 74Q65 79 60 77.500Z" fill="#5f7c35" /><path d="M54.5 74.500q2-1.5 3.5 0M63 75q2-1.5 3.5 0" stroke="#35451b" stroke-width="1.6" fill="none" stroke-linecap="round" />
    <path d="M45 82Q60 87 75 80Q71 90 60 90Q50 90 45 82Z" fill="#2b2320" /><path d="M49 84.500l2.3-7 3 8Z M67.5 84.800l2-7.5 3 6Z" fill=${CREAM} />
    ${line('M44 36Q50 33 54 35M66 35Q71 33 76 37', 1.6, '#4b6029')}<circle cx="76" cy="68" r="1.9" fill="#4b6029" /><circle cx="41" cy="71" r="1.5" fill="#5a7631" />`,
  taxi: () => html`
    <path d="M47 25h26l2 11H45Z" fill="#20243b" />${line('M51 31h18', 3, '#e9bb3f')}${solid('M40 36H80Q86 46 89 59H31Q34 46 40 36Z', '#dfac2f')}<path d="M44 40H76Q80 48 82 57H38Q40 48 44 40Z" fill="#26314d" /><path d="M44 40H59L49 57H38Q40 48 44 40Z" fill="#4c5f85" />
    ${solid('M31 57H89Q96 60 96 70V82Q95 86 90 86H30Q25 86 24 82V70Q24 60 31 57Z', '#dfac2f')}${line('M26 71h68', 4.5, '#20243b')}<path d="M28 71h64" stroke="#f4ead9" stroke-width="4.5" stroke-dasharray="4.5 4.5" />
    ${pair('M28 65Q34 59 43 64Q42 68 35 69Q29 69 28 65Z', '#fff3cf', '#e6d7ad')}<path d="M47 76h26l-3 7H50Z" fill="#20243b" />${line('M52 79.500h16', 1.3, '#8a8ea6')}${pair('M30 85h13v7q-6.5 3-13 0Z', '#20243b')}`,
  robot: () => html`
    ${line('M60 36V25', 3, '#7b8aa0')}<circle cx="60" cy="22" r="4.5" fill="#dd5d4a" />${pair('M24 53h8v20h-8q-3-10 0-20Z', '#62738b', '#4b5a70')}
    ${solid('M41 34H79Q89 35 90 46V76Q88 91 76 92H44Q32 91 30 76V46Q31 35 41 34Z', '#99a9bc')}<path d="M42 45H78Q84 46 84 55Q84 65 78 66H42Q36 65 36 55Q36 46 42 45Z" fill="#171b30" />
    <path d="M44 55.500h10M66 55.500h10" stroke="#74dfc0" stroke-width="4" stroke-linecap="round" />${line('M46 78h28M48 83h24', 2, '#4b5a70')}<g fill="#62738b"><circle cx="37" cy="41" r="1.6" /><circle cx="83" cy="41" r="1.6" /><circle cx="37" cy="85" r="1.6" /><circle cx="83" cy="85" r="1.6" /></g>`,
  duch: () => html`
    ${solid('M32 92V56Q33 27 60 26Q87 27 88 56V92Q83 84 78 86Q73 94 69 94Q64 86 60 85Q56 86 51 94Q47 94 42 86Q37 84 32 92Z', '#a9a6c9', 0.2)}
    <path d="M42 57Q43 47 49 47Q54 48 54 57Q53 66 48 66Q43 65 42 57Z M78 57Q77 47 71 47Q66 48 66 57Q67 66 72 66Q77 65 78 57Z" fill="#1d1f38" /><path d="M55 74Q60 70 65 74Q65 82 60 83Q55 82 55 74Z" fill="#1d1f38" /><circle cx="48" cy="54" r="1.5" fill="#e9e6ff" /><circle cx="71" cy="54" r="1.5" fill="#e9e6ff" />`,
};
// Zapisane profile z pierwszej wersji.
FACES.zombie = FACES.goblin;

/** Gracz w owczym przebraniu. `bare` zdejmuje wełnę (tak wygląda zdemaskowany impostor). */
export const Avatar = still(({ id, size = 56, bare = false, cls = '' }) => html`
  <svg class=${`avatar ${bare ? 'bare' : ''} ${cls}`} width=${size} height=${size} viewBox="0 0 120 120" aria-hidden="true">
    <path class="ruff" d=${RUFF} fill="url(#wool)" /><g class="face">${(FACES[id] || FACES.lis)()}</g>
  </svg>`);

/**
 * Znak gry: jedna głowa, dwie natury. Z lewej spokojna owca, z prawej lis.
 * Wspólna linia środka i wspólny nos sprawiają, że czyta się to jako jedno zwierzę.
 */
export const Mark = still(({ size = 72, cls = '' }) => html`
  <svg class=${`mark ${cls}`} width=${size} height=${size} viewBox="0 0 120 120" aria-hidden="true">
    <path d=${`M60 14C52 8 43 11 41 17C32 15 26 21 27 29C18 31 15 40 19 46C13 53 16 62 23 65C21 74 28 81 36 80C40 88 50 91 60 88Z`} fill="#f7f0e3" />
    <path d="M37 46Q22 42 10 52Q16 65 35 62Z" fill="#2b2e48" />
    <path d="M60 33Q44 33 37 45Q33 64 45 88Q51 103 60 104Z" fill="#2b2e48" />
    <path d="M60 14C52 8 43 11 41 17C37 23 37 31 42 37C49 41 55 41 60 38Z" fill="#f7f0e3" />
    <path d="M43 61Q48.5 55.5 54 61Q48.5 66 43 61Z" fill="#f7f0e3" /><circle cx="49" cy="61" r="2" fill="#14172b" />
    <path d="M90 9Q70 19 62 39L91 59Q99 33 90 9Z" fill="#c95428" /><path d="M86.5 21Q76 28 71 39L86 49Q90 35 86.5 21Z" fill="#4a2320" />
    <path d="M60 33Q81 33 95 52Q90 74 69 97Q64 103 60 104Z" fill="#ea7040" />
    <path d="M95 52Q76 55 69 73Q65 85 60 92V104Q64 103 69 97Q90 74 95 52Z" fill="#f9e5cf" />
    <path d="M67 65Q72 55.5 84 56Q79 67 67 65Z" fill="#14172b" /><circle cx="76" cy="60" r="1.5" fill="#f7f0e3" />
    <path d="M52 94Q60 89 68 94Q66 103 60 104.500Q54 103 52 94Z" fill="#14172b" />
  </svg>`);

const BODY = fleece(76, 60, 37, 22, 20, 8.5, 0.3);
const CAP = fleece(29, 35, 9, 3.6, 8, 4.6);

/** Owca na hali. `fox` to ta podejrzana. */
export const Sheep = still(({ fox = false, cls = '' }) => html`
  <svg class=${`sheep ${cls}`} viewBox="0 0 140 120" aria-hidden="true">
    <ellipse cx="76" cy="112" rx="42" ry="4" fill=${INK} opacity=".22" />
    ${fox && html`<g class="tail"><path d="M104 68Q126 72 134 52Q138 40 131 28Q121 35 117 46Q111 56 100 58Z" fill="#d95f33" /><path d="M131 28Q122 34 119 42Q127 47 136 43Q136 35 131 28Z" fill="#f8e9d6" /></g>`}
    <path d="M56 80l-1 31M67 82v30M90 82v30M100 80l1 31" stroke="#3b3f5c" stroke-width="5" stroke-linecap="round" />
    ${fox && html`<ellipse cx="77" cy="64" rx="36" ry="19" fill="#d95f33" />`}
    <path class="fleece" d=${BODY} fill="url(#coat)" />
    ${fox ? html`<g transform="translate(-6 8) scale(.56)">${FACES.lis()}</g><path class="cap" d=${fleece(27.5, 27, 9, 3.2, 8, 4.6)} fill="url(#wool)" />` : html`
      <path d="M20 45Q10 41 3 47Q7 54 19 52Z M39 45Q49 41 55 46Q51 53 40 52Z" fill="#23263d" />
      <path d="M18 43Q22 34 29.5 34Q37 34 41 43Q42 58 35 69Q29.5 74 24 69Q17 58 18 43Z" fill="#2b2e48" /><path d="M29.5 34Q37 34 41 43Q42 58 35 69Q32 72 29.5 72Z" fill="#1d2036" />
      <path d="M21 50q3-2.6 6 0q-3 2.6-6 0ZM32 50q3-2.6 6 0q-3 2.6-6 0Z" fill="#f4ead9" /><path d=${CAP} fill="url(#wool)" />`}
  </svg>`);
