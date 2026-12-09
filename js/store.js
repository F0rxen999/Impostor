// localStorage, który nigdy nie wywala gry (tryb prywatny, pełny dysk, śmieci w środku).
import { cleanSettings } from './engine.js';

const P = 'impostor2:';

export const store = {
  get(k, dflt) {
    try { const v = localStorage.getItem(P + k); return v === null ? dflt : JSON.parse(v); } catch { return dflt; }
  },
  set(k, v) { try { localStorage.setItem(P + k, JSON.stringify(v)); } catch { /* trudno */ } },
  del(k) { try { localStorage.removeItem(P + k); } catch { /* trudno */ } },
  settings() { return cleanSettings(this.get('settings', {})); },
  saveSettings(s) { this.set('settings', cleanSettings(s)); },
};
