// The home page: dive in if the browser can draw it, otherwise leave the still pictures up.
import './core.js';
const ok = () => { try { const c = document.createElement('canvas'); return !!c.getContext('webgl2'); } catch { return false; } };
const still = () => document.documentElement.classList.add('still');
if (ok()) import('./home.js').then((m) => m.start()).catch((e) => { console.warn('Showing still pictures instead.', e); still(); }); else still();
