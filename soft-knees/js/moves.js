// Eight moves. Each is a track of poses and a track of places, so it can be played, scrubbed or printed as a strip.
import { keys, gait, step, take, clamp, mix, smooth, POSES } from './rig.js';
// path nodes: [time, x, y, held by, arc]. An arc means the body flies to the next node.
export const MOVES = [
  { id: 'land', name: 'Soft landing', depth: 0, len: 3.6, secs: 1.5, boxes: [[0, 0, 1.05, 1.15]],
    line: 'Toes, then knees, then breathe out.', tell: 'The first thing anybody learns here and the last thing anybody finishes learning. Land on the balls of your feet, let the knees fold past a right angle, and try not to be heard.', home: 'Step off the bottom stair twenty times. Stop when a person in the next room cannot count them.',
    poses: [[0, 'stand'], [.14, 'soft'], [.28, 'push2'], [.42, 'tuck'], [.56, 'reach'], [.66, 'soft'], [.76, 'crouch'], [1, 'stand']],
    path: [[0, .62, 1.15], [.16, .7, 1.15], [.28, .86, 1.15, 'low', .42], [.62, 2.45, 0], [1, 2.62, 0]] },
  { id: 'kong', name: 'Kong vault', depth: 1, len: 5.2, secs: 1.6, boxes: [[2.1, 0, .9, .95]],
    line: 'Hands down, knees up, through the middle.', tell: 'Dive at the wall as if it were not there, put both hands on top, and pull your knees through the gap between your arms. The wall does the pushing.', home: 'On the floor: hands flat, hop both feet up to your hands and back. Ten, three times.',
    poses: [[0, 'run'], [.24, 'run'], [.32, 'push'], [.42, 'dive'], [.52, 'plant'], [.62, 'shoot'], [.72, 'reach'], [.79, 'soft'], [.88, 'run'], [1, 'run']],
    path: [[0, .2, 0], [.3, 1.5, 0, 'low', .18], [.52, 2.55, .97, 'hands', .12], [.78, 3.75, 0], [1, 4.9, 0]] },
  { id: 'cat', name: 'Cat leap', depth: 1, len: 4.2, secs: 2.1, boxes: [[2.5, 0, 1.7, 2.35]],
    line: 'Arrive with your hands, stay with your feet.', tell: 'Jump for a ledge you could not reach by standing. Hands catch the top, feet catch the wall a moment sooner, and then you walk your hips up and over.', home: 'Hang from a bar for as long as one song. Any song.',
    poses: [[0, 'run'], [.22, 'run'], [.28, 'push2'], [.36, 'hang'], [.44, 'cat'], [.56, 'cat'], [.72, 'mantle'], [.86, 'crouch'], [1, 'stand']],
    path: [[0, .2, 0], [.27, 1.65, 0, 'low', .12], [.44, 2.47, 2.38, 'hands'], [.58, 2.5, 2.38, 'hands'], [.74, 2.74, 2.36, 'hands'], [.86, 2.95, 2.35], [1, 3.15, 2.35]] },
  { id: 'roll', name: 'Safety roll', depth: 0, len: 5.4, secs: 1.9, boxes: [[0, 0, 1, 1.5]],
    line: 'Shoulder to hip, never over your head.', tell: 'For when the drop is bigger than your knees. You land, tip over one shoulder and let the floor take it out of you along a diagonal, from the back of the shoulder to the opposite hip.', home: 'Start kneeling on grass. If your ears touch the ground, it was a forward roll, and that is a different sport.',
    poses: [[0, 'stand'], [.12, 'soft'], [.2, 'push2'], [.32, 'tuck'], [.42, 'reach'], [.49, 'crouch'], [.56, 'roll:0'], [.6, 'roll:.13'], [.64, 'roll:.27'], [.68, 'roll:.4'], [.73, 'roll:.55'], [.78, 'roll:.7'], [.84, 'roll:.85'], [.9, 'roll:1'], [1, 'run']],
    path: [[0, .55, 1.5], [.2, .82, 1.5, 'low', .35], [.48, 2.15, 0], [.56, 2.35, 0], [.82, 4.0, 0], [1, 4.9, 0]] },
  { id: 'speed', name: 'Speed vault', depth: 1, len: 5, secs: 1.4, boxes: [[2.1, 0, .55, .9]],
    line: 'One hand, both feet to the side.', tell: 'The quickest way over anything waist high. You hardly touch it: one hand, a kick to the side, and you are running again before the wall has noticed.', home: 'Run along a low wall touching it with one hand. Bored yet? Now with a hop.',
    poses: [[0, 'run'], [.3, 'run'], [.38, 'fly'], [.5, 'speed'], [.62, 'reach'], [.72, 'run'], [1, 'run']],
    path: [[0, .2, 0], [.36, 1.6, 0, 'low', .55], [.66, 3.15, 0], [1, 4.75, 0]] },
  { id: 'wallrun', name: 'Wall run', depth: 1, len: 4.2, secs: 2.2, boxes: [[2.35, 0, 1.85, 2.85]],
    line: 'Turn forwards into upwards.', tell: 'Two steps up a wall that is far too tall for you. The trick is to run at it without slowing down, which is a trick about trust and not about legs.', home: 'Find a wall, stand a step away, and put one foot flat on it at hip height. Push until you float.',
    poses: [[0, 'run'], [.2, 'run'], [.3, 'wallA'], [.42, 'wallB'], [.5, 'hang'], [.6, 'cat'], [.74, 'mantle'], [.88, 'crouch'], [1, 'stand']],
    path: [[0, .2, 0], [.26, 1.75, .25, 'low', .05], [.5, 2.29, 2.88, 'hands'], [.6, 2.33, 2.88, 'hands'], [.75, 2.58, 2.86, 'hands'], [.88, 2.8, 2.85], [1, 3, 2.85]] },
  { id: 'lache', name: 'Bar swing', depth: 2, len: 5, secs: 2.3, boxes: [[3.75, 0, 1.15, .8]], bar: [1.15, 2.55],
    line: 'Let go later than you think.', tell: 'Swing from a bar, let go at the far end and land somewhere else. Everybody lets go too early for the first month. The foam pit is there for the first month.', home: 'Ask a playground. Go before the children get there.',
    poses: [[0, 'hang'], [.16, 'swingB'], [.36, 'swingF'], [.5, 'swingB'], [.68, 'swingF'], [.78, 'tuck'], [.85, 'reach'], [.91, 'soft'], [1, 'stand']],
    path: [[0, 1.15, 2.55, 'hands'], [.68, 1.15, 2.55, 'hands', .1], [.9, 4.2, .8], [1, 4.3, .8]] },
  { id: 'hand', name: 'Handstand', depth: 0, len: 2.6, secs: 2.4, boxes: [],
    line: 'Look at your thumbs.', tell: 'Not a trick to show people, although you will. It teaches you where your hips are when you cannot see them, which is most of what we do in the deep end.', home: 'Walk your feet up a wall, belly facing it. Come down before you have to.',
    poses: [[0, 'stand'], [.18, { ...POSES.dive, lean: 70, aN: 120, aF: 112, hN: 20, hF: 70, kF: 70 }], [.4, 'hand'], [.66, 'hand'], [.84, { ...POSES.dive, lean: 74, aN: 112, aF: 106, hN: 60, hF: 30 }], [1, 'stand']],
    path: [[0, .85, 0], [.2, 1.1, 0], [.4, 1.5, 0], [.66, 1.5, 0], [.84, 1.2, 0], [1, 1.1, 0]] },
];
export const move = (id) => MOVES.find((m) => m.id === id);

const P = {}, Q = {}, R = {}, STEP = step(3.9);
export function poseAt(m, u, out = P) {
  const x = placeX(m, u); let past = false; const list = m.poses.map(([t, p]) => { if (p === 'run') { p = gait(x * STEP, 1, {}); if (past) p.lean += 360; } else if (typeof p === 'string' && p.includes(':')) { const [n, v] = p.split(':'); past = true; p = take(n, +v, {}); } return [t, p]; });
  keys(list, u, out); if (m.spin) out.lean += m.spin(u); return out;
}
function seg(m, u) { const p = m.path; let i = 0; while (i < p.length - 2 && u > p[i + 1][0]) i++; return i; }
function placeX(m, u) { const p = m.path, i = seg(m, u), a = p[i], b = p[i + 1]; return mix(a[1], b[1], clamp((u - a[0]) / (b[0] - a[0]))); }
/** Puts a figure into move m at time u (0 to 1), with x and y offsets in metres. */
export function setMove(f, m, u, ox = 0, oy = 0) {
  u = clamp(u); const p = m.path, i = seg(m, u), a = p[i], b = p[i + 1], t = clamp((u - a[0]) / (b[0] - a[0])), r = f.root.position;
  let x, y;
  if (a[4] !== undefined) {
    f.pose(poseAt(m, a[0], Q)); f.place(a[1] + ox, a[2] + oy, a[3] || 'low'); const ax = r.x, ay = r.y;
    f.pose(poseAt(m, b[0], R)); f.place(b[1] + ox, b[2] + oy, b[3] || 'low'); const bx = r.x, by = r.y;
    x = mix(ax, bx, t); y = mix(ay, by, t) + a[4] * 4 * t * (1 - t); f.pose(poseAt(m, u)); r.set(x, y, 0); f.root.updateMatrixWorld(true); return;
  }
  f.pose(poseAt(m, u)); const X = mix(a[1], b[1], t) + ox, Y = mix(a[2], b[2], t) + oy, A = a[3] || 'low', B = b[3] || 'low';
  f.place(X, Y, A); if (A !== B) { x = r.x; y = r.y; f.place(X, Y, B); const s = smooth(t); r.set(mix(x, r.x, s), mix(y, r.y, s), 0); f.root.updateMatrixWorld(true); }
}
