// Ruch: domyślnie słuchamy systemu ("ogranicz animacje"), ale gracz może zdecydować inaczej w opcjach.
import { store } from './store.js';

const mq = matchMedia('(prefers-reduced-motion: reduce)');
const pref = () => store.get('motion', 'auto');

export const systemCalm = () => mq.matches;
export const isCalm = () => pref() === 'off' || (pref() === 'auto' && mq.matches);
export const applyMotion = () => document.documentElement.classList.toggle('calm', isCalm());
export const setMotion = (on) => { store.set('motion', on === !mq.matches ? 'auto' : on ? 'on' : 'off'); applyMotion(); };

mq.addEventListener?.('change', applyMotion);
applyMotion();
