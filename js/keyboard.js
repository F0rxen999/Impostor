// iOS nie zmniejsza strony, gdy wysuwa klawiaturę, tylko ją zasłania. Android robi to sam (interactive-widget w index.html).
// Wystawiamy wysokość klawiatury jako --kb, a CSS podnosi o nią przyklejone paski i czat.
export function watchKeyboard() {
  const vv = window.visualViewport;
  if (!vv) return;
  const root = document.documentElement;
  let last = 0;
  const update = () => {
    const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || '');
    const kb = typing && vv.scale < 1.05 ? Math.max(0, Math.round(window.innerHeight - vv.height - vv.offsetTop)) : 0;
    const next = kb > 80 ? kb : 0; // mniejsze różnice to pasek adresu
    if (next === last) return;
    last = next;
    root.style.setProperty('--kb', `${next}px`);
  };
  vv.addEventListener('resize', update);
  vv.addEventListener('scroll', update);
  document.addEventListener('focusout', () => setTimeout(update, 60));
}
