import { $, send, boot } from './core.js';
$('.towers').addEventListener('pointerdown', (e) => { const t = e.target.closest('.tw'); if (t) send(e.clientX, t.getBoundingClientRect().top + scrollY, 4000); });
boot();
