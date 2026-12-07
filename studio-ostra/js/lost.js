// 404: a small plan of an empty room draws itself; its only door leads home.
import { $, reduce } from './site.js';
import { renderPlan } from './drawing.js';

const fig = $('#lostFig');
fig.innerHTML = renderPlan({
  w: 10, h: 6,
  rooms: [['Sheet 404', 0, 0, 10, 6]],
  labels: [['Sheet 404', 5, 3.2, 0], ['No rooms drawn yet', 5, 4.1, 0]],
  win: [[2, 0, 5, 0], [0, 2, 0, 4]],
  doors: [[10, 2.2, 1.2, 90, 1]],
  furn: [['r', 6.6, 0.6, 2.6, 1.2], ['c', 2.4, 4.4, 0.6]]
}, { title: 'Not found', sheet: 'A-404', idp: 'lp' });
const go = () => fig.classList.add('is-drawn');
if (reduce) go(); else requestAnimationFrame(() => setTimeout(go, 200));
