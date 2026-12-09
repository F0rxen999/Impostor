// Ilustracje gry. Wycinankowe, płaskie SVG rysowane w kodzie, bez plików graficznych.
import { html } from '../vendor/preact-htm.js';

const INK = '#1a1b3a';
const WOOL = '#fffdf7';

/** Obrys z obłoczków, czyli wełna. */
function cloud(cx, cy, rx, ry, n, r, turn = 0) {
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = ((i + turn) / n) * Math.PI * 2;
    const x = cx + Math.cos(a) * rx;
    const y = cy + Math.sin(a) * ry;
    d += `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  }
  return `${d}M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
}
const RUFF = cloud(60, 60, 41, 41, 11, 14.5, 0.25);

const eyes = (x1, x2, y, r = 4.6, fill = INK) => html`
  <g class="eyes"><circle cx=${x1} cy=${y} r=${r} fill=${fill} /><circle cx=${x2} cy=${y} r=${r} fill=${fill} />
  <circle cx=${x1 + r * 0.35} cy=${y - r * 0.35} r=${r * 0.32} fill="#fff" /><circle cx=${x2 + r * 0.35} cy=${y - r * 0.35} r=${r * 0.32} fill="#fff" /></g>`;

// Każda buźka mieści się w kole o promieniu ok. 36 wokół (60,60).
const FACES = {
  lis: () => html`
    <path d="M31 22 58 42 33 58Z M89 22 62 42 87 58Z" fill="#ff7a2f" /><path d="M35 30 49 42 37 50Z M85 30 71 42 83 50Z" fill=${INK} />
    <path d="M29 52Q60 24 91 52Q88 74 60 94Q32 74 29 52Z" fill="#ff7a2f" />
    <path d="M29 53Q46 56 57 80L60 94Q32 74 29 53Z M91 53Q74 56 63 80L60 94Q88 74 91 53Z" fill="#ffe6d3" />
    ${eyes(47, 73, 60)}<ellipse cx="60" cy="91" rx="6" ry="4.6" fill=${INK} />`,
  kot: () => html`
    <path d="M32 26 56 40 32 58Z M88 26 64 40 88 58Z" fill="#5b6494" /><path d="M36 34 47 42 37 49Z M84 34 73 42 83 49Z" fill="#ffb3c4" />
    <ellipse cx="60" cy="62" rx="31" ry="27" fill="#5b6494" /><path d="M54 36h12l-2 13h-8Z" fill="#3e4675" />
    <ellipse cx="60" cy="74" rx="15" ry="11" fill="#e9ebfa" /><ellipse cx="46" cy="59" rx="6.5" ry="7.5" fill="#ffd338" /><ellipse cx="74" cy="59" rx="6.5" ry="7.5" fill="#ffd338" />
    <ellipse cx="46" cy="59" rx="2.3" ry="6.2" fill=${INK} /><ellipse cx="74" cy="59" rx="2.3" ry="6.2" fill=${INK} />
    <path d="M55 69h10l-5 6Z" fill="#ff8fa8" /><path d="M60 75q-5 6-9 2M60 75q5 6 9 2" stroke=${INK} stroke-width="2.4" fill="none" stroke-linecap="round" />`,
  mis: () => html`
    <circle cx="36" cy="38" r="12" fill="#9a5b34" /><circle cx="84" cy="38" r="12" fill="#9a5b34" /><circle cx="36" cy="38" r="6" fill="#e2a878" /><circle cx="84" cy="38" r="6" fill="#e2a878" />
    <circle cx="60" cy="62" r="31" fill="#9a5b34" /><ellipse cx="60" cy="74" rx="17" ry="14" fill="#f0c79c" />
    ${eyes(47, 73, 56)}<ellipse cx="60" cy="68" rx="7" ry="5" fill=${INK} /><path d="M60 73v5q-5 5-9 1M60 78q5 5 9 1" stroke=${INK} stroke-width="2.4" fill="none" stroke-linecap="round" />`,
  zaba: () => html`
    <circle cx="42" cy="40" r="14" fill="#5fc14b" /><circle cx="78" cy="40" r="14" fill="#5fc14b" /><ellipse cx="60" cy="65" rx="34" ry="26" fill="#5fc14b" />
    <circle cx="42" cy="40" r="9" fill="#fff" /><circle cx="78" cy="40" r="9" fill="#fff" />${eyes(43, 77, 41, 5)}
    <path d="M36 68q24 18 48 0" stroke=${INK} stroke-width="3.4" fill="none" stroke-linecap="round" /><circle cx="35" cy="62" r="5" fill="#ff9eb5" /><circle cx="85" cy="62" r="5" fill="#ff9eb5" />`,
  sowa: () => html`
    <path d="M30 28Q60 46 90 28Q98 92 60 94Q22 92 30 28Z" fill="#7d5ba6" /><circle cx="46" cy="56" r="15" fill="#fff" /><circle cx="74" cy="56" r="15" fill="#fff" />
    ${eyes(48, 72, 57, 7.5)}<path d="M53 66h14l-7 13Z" fill="#ffb02e" /><path d="M44 82q4 5 8 0M56 85q4 5 8 0M68 82q4 5 8 0" stroke="#cdb4ea" stroke-width="3" fill="none" stroke-linecap="round" />`,
  swinka: () => html`
    <path d="M30 28 54 38 34 56Z M90 28 66 38 86 56Z" fill="#f27a9b" /><circle cx="60" cy="62" r="31" fill="#ffa9bf" />${eyes(46, 74, 54)}
    <ellipse cx="60" cy="70" rx="14" ry="10.5" fill="#f27a9b" /><ellipse cx="55" cy="70" rx="2.7" ry="4.2" fill="#8d2f4d" /><ellipse cx="65" cy="70" rx="2.7" ry="4.2" fill="#8d2f4d" />
    <path d="M52 85q8 5 16 0" stroke="#8d2f4d" stroke-width="2.6" fill="none" stroke-linecap="round" />`,
  krolik: () => html`
    <ellipse cx="46" cy="30" rx="9" ry="23" fill="#c9a98c" transform="rotate(-8 46 30)" /><ellipse cx="77" cy="32" rx="9" ry="22" fill="#c9a98c" transform="rotate(20 77 32)" />
    <ellipse cx="46" cy="32" rx="4" ry="16" fill="#ffc9d6" transform="rotate(-8 46 32)" /><ellipse cx="77" cy="34" rx="4" ry="15" fill="#ffc9d6" transform="rotate(20 77 34)" />
    <ellipse cx="60" cy="66" rx="28" ry="26" fill="#c9a98c" />${eyes(48, 72, 62)}<path d="M55 70h10l-5 5Z" fill="#ff8fa8" />
    <rect x="54" y="79" width="5.6" height="9" rx="1.5" fill="#fff" /><rect x="60.4" y="79" width="5.6" height="9" rx="1.5" fill="#fff" /><path d="M50 78q10 5 20 0" stroke=${INK} stroke-width="2.4" fill="none" stroke-linecap="round" />`,
  panda: () => html`
    <circle cx="36" cy="38" r="12" fill=${INK} /><circle cx="84" cy="38" r="12" fill=${INK} /><circle cx="60" cy="62" r="31" fill="#eef1f8" />
    <ellipse cx="46" cy="58" rx="10" ry="12" fill=${INK} transform="rotate(25 46 58)" /><ellipse cx="74" cy="58" rx="10" ry="12" fill=${INK} transform="rotate(-25 74 58)" />
    <circle cx="47" cy="57" r="4" fill="#fff" /><circle cx="73" cy="57" r="4" fill="#fff" /><ellipse cx="60" cy="72" rx="6" ry="4.4" fill=${INK} /><path d="M52 80q8 6 16 0" stroke=${INK} stroke-width="2.6" fill="none" stroke-linecap="round" />`,
  pies: () => html`
    <circle cx="60" cy="61" r="30" fill="#f2c063" /><path d="M36 34Q20 40 24 72Q36 74 42 48Z M84 34Q100 40 96 72Q84 74 78 48Z" fill="#8a4f2b" />
    <circle cx="73" cy="55" r="11" fill="#8a4f2b" /><ellipse cx="60" cy="74" rx="16" ry="12" fill="#fff3d9" />${eyes(47, 73, 55)}
    <ellipse cx="60" cy="68" rx="7" ry="5" fill=${INK} /><path d="M55 79h10v6a5 5 0 0 1-10 0Z" fill="#ff6f86" />`,
  kaczka: () => html`
    <path d="M52 32q2-12 12-10q-4 4 0 10Z" fill="#ffd338" /><circle cx="60" cy="60" r="31" fill="#ffd338" />${eyes(45, 75, 54)}
    <path d="M36 70q24-14 48 0q-4 15-24 15t-24-15Z" fill="#ff7a2f" /><path d="M38 71q22 5 44 0" stroke="#b8480f" stroke-width="2.8" fill="none" stroke-linecap="round" />`,
  jez: () => html`
    <path d="M60 22l6 9 9-7 2 11 11-3-2 11 11 2-6 9 9 6-9 6 6 9-11 2H34l-11-2 6-9-9-6 9-6-6-9 11-2-2-11 11 3 2-11 9 7Z" fill="#6b4a3a" />
    <path d="M36 62Q36 42 60 50Q84 42 84 62Q82 84 60 93Q38 84 36 62Z" fill="#f3cfa5" />${eyes(49, 71, 64)}<circle cx="60" cy="87" r="6" fill=${INK} /><circle cx="43" cy="75" r="4" fill="#ff9eb5" /><circle cx="77" cy="75" r="4" fill="#ff9eb5" />`,
  krowa: () => html`
    <path d="M40 34Q30 30 32 20Q42 22 48 34Z M80 34Q90 30 88 20Q78 22 72 34Z" fill="#e5c487" /><ellipse cx="29" cy="48" rx="11" ry="6.5" fill=${INK} transform="rotate(-15 29 48)" /><ellipse cx="91" cy="48" rx="11" ry="6.5" fill=${INK} transform="rotate(15 91 48)" />
    <path d="M36 42Q60 24 84 42Q88 76 60 92Q32 76 36 42Z" fill="#f4f5fb" /><path d="M36 42Q46 30 56 33Q60 56 44 66Q33 58 36 42Z" fill=${INK} />
    <circle cx="47" cy="54" r="5.6" fill="#fff" />${eyes(47, 73, 54)}<ellipse cx="60" cy="79" rx="20" ry="13" fill="#ffb0c2" /><ellipse cx="53" cy="78" rx="3" ry="4" fill="#8d2f4d" /><ellipse cx="67" cy="78" rx="3" ry="4" fill="#8d2f4d" />`,
  zombie: () => html`
    <path d="M32 44Q34 26 60 26Q86 26 88 44L86 78Q80 94 60 94Q40 94 34 78Z" fill="#9ccf6a" /><path d="M31 46Q30 24 60 23Q90 24 89 46L81 38 74 45 66 37 57 45 49 37 41 45Z" fill="#4a3b5e" />
    <circle cx="46" cy="60" r="10" fill="#fff" /><circle cx="74" cy="59" r="7" fill="#fff" /><circle cx="48" cy="62" r="3.6" fill=${INK} /><circle cx="73" cy="57" r="2.8" fill=${INK} />
    <path d="M44 79q16 -7 32 0" stroke=${INK} stroke-width="3.4" fill="none" stroke-linecap="round" /><path d="M52 76v7M60 73v8M68 76v7" stroke=${INK} stroke-width="2.4" stroke-linecap="round" /><path d="M78 68l8 8M85 67l-6 9" stroke="#5f8f3a" stroke-width="2.6" stroke-linecap="round" />`,
  taxi: () => html`
    <rect x="48" y="24" width="24" height="12" rx="3" fill=${INK} /><path d="M53 30h14" stroke="#ffd338" stroke-width="3.4" stroke-dasharray="3.5 2" />
    <path d="M40 36H80L88 58H32Z" fill="#ffc400" /><path d="M44 40H76L82 56H38Z" fill="#bfe6f5" />${eyes(50, 70, 49, 4.4)}
    <rect x="26" y="56" width="68" height="26" rx="9" fill="#ffc400" /><path d="M28 70h64" stroke=${INK} stroke-width="5" stroke-dasharray="5 5" /><circle cx="37" cy="63" r="4.6" fill="#fff" /><circle cx="83" cy="63" r="4.6" fill="#fff" />
    <rect x="32" y="80" width="13" height="11" rx="3" fill=${INK} /><rect x="75" y="80" width="13" height="11" rx="3" fill=${INK} /><path d="M52 62q8 5 16 0" stroke=${INK} stroke-width="2.6" fill="none" stroke-linecap="round" />`,
  robot: () => html`
    <path d="M60 36V24" stroke="#5c7fa3" stroke-width="4" /><circle cx="60" cy="22" r="5.5" fill="#ff5b6e" /><rect x="24" y="52" width="10" height="20" rx="4" fill="#5c7fa3" /><rect x="86" y="52" width="10" height="20" rx="4" fill="#5c7fa3" />
    <rect x="31" y="34" width="58" height="56" rx="14" fill="#a9c8e4" /><rect x="38" y="43" width="44" height="22" rx="10" fill=${INK} /><circle cx="50" cy="54" r="5" fill="#5ff2c0" /><circle cx="70" cy="54" r="5" fill="#5ff2c0" />
    <rect x="44" y="73" width="32" height="9" rx="3" fill="#fff" /><path d="M52 73v9M60 73v9M68 73v9" stroke="#5c7fa3" stroke-width="2.4" />`,
  duch: () => html`
    <path d="M32 92V56Q32 26 60 26Q88 26 88 56V92L79 84 70 93 60 84 50 93 41 84Z" fill="#b9a7f0" /><ellipse cx="49" cy="55" rx="6" ry="8" fill=${INK} /><ellipse cx="71" cy="55" rx="6" ry="8" fill=${INK} />
    <circle cx="51" cy="52" r="2" fill="#fff" /><circle cx="73" cy="52" r="2" fill="#fff" /><ellipse cx="60" cy="71" rx="5.5" ry="7" fill=${INK} /><circle cx="40" cy="66" r="4.4" fill="#ff9eb5" /><circle cx="80" cy="66" r="4.4" fill="#ff9eb5" />`,
};

/** Gracz w owczym przebraniu. `bare` zdejmuje wełnę (tak wygląda zdemaskowany impostor). */
export const Avatar = ({ id, size = 56, bare = false, cls = '' }) => html`
  <svg class=${`avatar ${bare ? 'bare' : ''} ${cls}`} width=${size} height=${size} viewBox="0 0 120 120" aria-hidden="true">
    <path class="ruff" d=${RUFF} fill=${WOOL} /><g class="face">${(FACES[id] || FACES.lis)()}</g>
  </svg>`;

const BODY = cloud(74, 62, 40, 26, 12, 12.5, 0.4);

/** Owca na pastwisku. `fox` to ta podejrzana. */
export const Sheep = ({ fox = false, cls = '' }) => html`
  <svg class=${`sheep ${cls}`} viewBox="0 0 140 120" aria-hidden="true">
    ${fox && html`<g class="tail"><path d="M108 70Q142 66 136 30Q124 34 118 46Q110 54 100 58Z" fill="#ff7a2f" /><path d="M136 30Q124 34 121 42Q130 47 137 44Q138 37 136 30Z" fill="#fff" /></g>`}
    <path d="M52 82v30M66 86v28M88 86v28M100 82v30" stroke=${INK} stroke-width="7" stroke-linecap="round" />
    ${fox && html`<ellipse cx="76" cy="66" rx="38" ry="22" fill="#ff7a2f" />`}
    <path class="fleece" d=${BODY} fill=${WOOL} />
    <g transform=${fox ? 'translate(-9 2) scale(.62)' : null}>
      ${fox ? FACES.lis() : html`
        <ellipse cx="13" cy="48" rx="10" ry="5" fill=${INK} transform="rotate(-18 13 48)" /><ellipse cx="46" cy="46" rx="10" ry="5" fill=${INK} transform="rotate(14 46 46)" />
        <path d="M15 42Q29 28 43 42Q45 68 29 74Q13 68 15 42Z" fill=${INK} /><circle cx="24" cy="50" r="4" fill="#fff" /><circle cx="35" cy="50" r="4" fill="#fff" /><circle cx="23" cy="51" r="2" fill=${INK} /><circle cx="34" cy="51" r="2" fill=${INK} />
        <path d=${cloud(29, 34, 10, 4, 6, 6)} fill=${WOOL} />`}
    </g>
    ${fox && html`<path class="cap" d=${cloud(28, 23, 11, 4, 7, 6.5)} fill=${WOOL} />`}
  </svg>`;
