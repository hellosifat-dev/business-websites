// A bottle, a bay, and a page that is not here.
import { $, tank } from './core.js';
const t = tank($('#bay'), { line: 0.40, floats: [{ sel: '.bottle', sink: 0.6 }] });
setTimeout(() => t.splash(0.5, 1), 500);
