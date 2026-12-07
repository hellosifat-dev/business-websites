// 404: a full-screen ember field that follows the pointer.
import { init, $ } from './core.js';
import { embers } from './embers.js';

init();
const sec = $('.lost');
const fx = embers($('canvas', sec), { host: sec, density: 0.8 });
sec.addEventListener('pointerdown', (e) => { const r = sec.getBoundingClientRect(); fx.burst(e.clientX - r.left, e.clientY - r.top, 50); });
