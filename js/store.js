// localStorage, który nigdy nie wywala gry (tryb prywatny, pełny dysk, śmieci w środku).
import { cleanSettings } from './engine.js';

const P = 'impostor2:';

export const store = {
  get(k, dflt) {
    try { const v = localStorage.getItem(P + k); return v === null ? dflt : JSON.parse(v); } catch { return dflt; }
  },
  set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* trudno */ } },
  del(k) { try { localStorage.removeItem(P + k); } catch { /* trudno */ } },
  settings() {
    const s = this.get('settings', {});
    // Wersja 2.2: impostor domyślnie dostaje słowo i emoji. Stare zapisane „słowo” przechodzi na nowe.
    if (!this.get('hint2', false)) { if (s?.hint === 'word') s.hint = 'both'; this.set('hint2', true); }
    return cleanSettings(s);
  },
  saveSettings(s) { this.set('settings', cleanSettings(s)); },
};
