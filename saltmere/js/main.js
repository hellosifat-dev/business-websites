// The home page: dive in if the browser can draw it, otherwise leave the still pictures up.
import './core.js';
const still = () => document.documentElement.classList.add('still');
if (window.WebGL2RenderingContext) import('./home.js').then((m) => m.start()).catch((e) => { console.warn('Showing still pictures instead.', e); still(); }); else still();
