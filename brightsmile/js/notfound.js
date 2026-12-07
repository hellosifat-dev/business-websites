// 404: the loose tooth wiggles and a sparkle flies by; both pause when off screen or the tab is hidden.
import { init } from './site.js';
const art = document.getElementById('nfArt');
let vis = true;
const sync = () => art.classList.toggle('paused', !vis || document.hidden);
new IntersectionObserver(([e]) => { vis = e.isIntersecting; sync(); }).observe(art);
document.addEventListener('visibilitychange', sync);
init();
