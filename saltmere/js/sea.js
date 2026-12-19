// The water: one waterline on the front glass, everything behind it fades with distance, and a torch for the dark part.
import * as THREE from '../vendor/three.min.js';
import { Water } from './water.js';
import { REEL } from './core.js';
export { THREE };
const lin = (hex) => new THREE.Color(hex);
export const N = 96;
export function makeSea() {
  const W = new Water(N), data = new Float32Array(N), tex = new THREE.DataTexture(data, N, 1, THREE.RedFormat, THREE.FloatType); tex.needsUpdate = true;
  const u = { uLine: { value: tex }, uRes: { value: new THREE.Vector2(1, 1) }, uHi: { value: lin('#25c3b4') }, uLo: { value: lin('#109a9a') }, uFog: { value: 0.05 }, uTime: { value: 0 }, uCaus: { value: 1 }, uCausT: { value: null }, uGrime: { value: null }, uBase: { value: 0.5 }, uHaze: { value: 0 }, uShaft: { value: 1 }, uDark: { value: 0 }, uTorch: { value: new THREE.Vector3(0.5, 0.5, 0.2) }, uSkyHi: { value: lin('#9cc9de') }, uSkyLo: { value: lin('#f3f6e2') }, uNight: { value: 0 }, uMoon: { value: new THREE.Vector2(0.78, 0.8) } };
  return { W, u, base: 0.5, upload() { for (let i = 0; i < N; i++) data[i] = this.base + W.at(i / (N - 1)); tex.needsUpdate = true; } };
}
export const LINE = `uniform sampler2D uLine; uniform sampler2D uCausT; uniform vec2 uRes; uniform vec3 uHi; uniform vec3 uLo; uniform float uFog; uniform float uTime; uniform float uCaus; uniform float uDark; uniform vec3 uTorch;
float lineAt(float x){ float c = clamp(x, 0., 1.) * ${(N - 1).toFixed(1)}; float i = min(floor(c), ${(N - 2).toFixed(1)}); return mix(texelFetch(uLine, ivec2(int(i), 0), 0).r, texelFetch(uLine, ivec2(int(i) + 1, 0), 0).r, c - i); }
// two sheets of the same net of light, sliding over each other: only where both are bright does it burn
float caus(vec2 p){ float t = uTime * .020; float a = texture2D(uCausT, p * .165 + vec2(t, t * .6)).r, b = texture2D(uCausT, p.yx * .21 + vec2(-t * .8, t * .5) + .37).r; return min(a, b) * 2.6 + a * b * 1.2; }
float beam(vec2 s){ vec2 d = (s - uTorch.xy) * vec2(uRes.x / uRes.y, 1.); float r = length(d) / uTorch.z; return (smoothstep(1.35, .30, r) * .55 + exp(-r * r * 1.9) * .62) * (.93 + .07 * sin(r * 16.)); }
vec3 film(vec3 x){ x *= .82; return clamp(x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14), 0., 1.); }
// water eats red first, then green
vec3 thru(float z){ float q = z * z * uFog * uFog; return exp(-q * vec3(2.3, 1.0, .82)); }
`;
/* teach a built-in material about the water. color, rough and bump are bits of GLSL that can read vO (where on the thing we are), vK (which way it faces) and gr(scale), the grime picture. thin lets light through. */
export function wet(mat, u, { head = '', vert = '', uniforms = {}, glow = 1, frag = '', color = '', rough = '', bump = '', thin = 0 } = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vO; varying vec3 vK; varying float vZ; uniform float uTime; ${head}`).replace('#include <begin_vertex>', `#include <begin_vertex>\nvO = position; vK = normal;\n${vert}`).replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wp_ = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwp_ = instanceMatrix * wp_;\n#endif\nvW = (modelMatrix * wp_).xyz; vZ = -mvPosition.z;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying vec3 vO; varying vec3 vK; varying float vZ; uniform sampler2D uGrime; ${LINE}
vec3 gr(float k){ vec3 n = abs(vK); vec2 q = n.x > n.y && n.x > n.z ? vO.zy : n.y > n.z ? vO.xz : vO.xy; return texture2D(uGrime, q * k).rgb; }
vec3 bumped(vec3 n, float h){ vec3 p = -vViewPosition, dx = dFdx(p), dy = dFdy(p), a = cross(dy, n), b = cross(n, dx); float k = dot(dx, a); vec3 g = sign(k) * (dFdx(h) * a + dFdy(h) * b); return normalize(abs(k) * n - g); }
${frag}`).replace('#include <map_fragment>', `#include <map_fragment>\n${color}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\n${rough}`).replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${bump ? `normal = bumped(normal, ${bump});` : ''}`).replace('#include <opaque_fragment>', `#include <opaque_fragment>
vec2 sc_ = gl_FragCoord.xy / uRes; float un_ = smoothstep(-.0015, .0015, lineAt(sc_.x) - sc_.y); vec3 c_ = gl_FragColor.rgb; vec3 wn_ = inverseTransformDirection(normal, viewMatrix);
float ca_ = un_ * uCaus * caus(vW.xz + vW.y * vec2(-.29, -.71)); float up_ = dot(wn_, vec3(.23, .80, .55));
c_ += ca_ * max(0., up_ * .9 + .1) * diffuseColor.rgb * vec3(1.5, 1.6, 1.45);
${thin ? `c_ += diffuseColor.rgb * diffuseColor.rgb * (${thin.toFixed(2)} * (.35 + .65 * max(0., -up_)) * (1. + ca_ * .9)) * (1. - uDark * .9) * (.35 + uCaus);` : ''}
c_ = film(c_); vec3 tr_ = mix(vec3(1.), mix(thru(vZ), vec3(1., .98, .94) * thru(vZ).g, uDark * .75), un_); vec3 wc_ = mix(uLo, uHi, sc_.y); c_ = c_ * mix(vec3(1.), vec3(.80, .97, 1.), un_ * (1. - uDark)) * tr_ + wc_ * (1. - tr_.g);
if (uDark > .001) { float b_ = beam(sc_); c_ = mix(c_, c_ * (.012 + b_ * 1.9) + film(totalEmissiveRadiance * ${glow.toFixed(2)}), uDark); }
gl_FragColor.rgb = c_;`);
  };
  mat.customProgramCacheKey = () => [head, vert, glow, frag, color, rough, bump, thin].join('|'); return mat;
}
// what wet things reflect: the bright round window of the surface overhead, green sides, dark below
export function studio(renderer) {
  const sc = new THREE.Scene(); sc.add(new THREE.Mesh(new THREE.SphereGeometry(10, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 vD; void main(){ vD = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: 'varying vec3 vD; void main(){ vec3 d = normalize(vD); float r = sin(d.x * 9. + sin(d.z * 7.) * 1.6) * sin(d.z * 11. + sin(d.x * 5.) * 1.8); float w = smoothstep(.52, .74, d.y + r * .05); vec3 c = mix(vec3(.012, .045, .055), vec3(.10, .34, .36), smoothstep(-.55, .55, d.y)); c = mix(c, vec3(1.5, 1.75, 1.7) * (.85 + r * .3), w); c += vec3(13., 12., 9.5) * smoothstep(.965, .99, dot(d, normalize(vec3(2., 7., 5.)))); gl_FragColor = vec4(c, 1.); }' })));
  const p = new THREE.PMREMGenerator(renderer), t = p.fromScene(sc, 0.015).texture; p.dispose(); return t;
}
const quad = (frag, u, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `${LINE}\n${frag}`, depthTest: false, depthWrite: false, ...o })); m.frustumCulled = false; return m; };
export function backdrop(u, phone) {
  const m = quad(`uniform float uShaft; uniform vec3 uSkyHi; uniform vec3 uSkyLo; uniform float uNight; uniform vec2 uMoon; uniform float uBase; uniform sampler2D uGrime;
float h1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
float fb(vec2 p){ float s = 0., a = .5; for (int i = 0; i < ${phone ? 4 : 6}; i++) { s += a * ns(p); p = p * 2.03 + vec2(17.1, 9.2); a *= .5; } return s; }
float ray(float a){ return textureLod(uCausT, vec2(a * .42 + uTime * .0045, uTime * .006), ${phone ? '2.5' : '3.2'}).r * 1.5 * textureLod(uCausT, vec2(a * .95 - uTime * .0065, .4 + uTime * .004), 2.6).r * 3.2; }
void main(){ vec2 s = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y, L = lineAt(s.x); float un = smoothstep(-.0012, .0012, L - s.y); float hz = uBase + .030; vec3 sky = vec3(0.);
if (un < 1.) { float y = max(s.y - hz, 0.); sky = mix(uSkyLo, uSkyHi, smoothstep(.0, .50, y)); vec2 d = (s - uMoon) * vec2(asp, 1.); float r = length(d);
 float py = 1. / (y + .16); vec2 q = vec2((s.x - .5) * asp * py * .55, py * 1.15) + vec2(uTime * .006, uTime * .002); float c = fb(q + fb(q * .7 + 4.) * 1.1), c2 = fb(q + vec2(-.10, .12) + fb(q * .7 + 4.) * 1.1); float cov = smoothstep(.40, .70, c) * smoothstep(.01, .14, y) , lit = clamp(.62 + (c - c2) * 3.2, 0., 1.);
 vec3 cl = mix(mix(uSkyHi * .78, vec3(1., .99, .95), lit), mix(vec3(.035, .05, .13), vec3(.30, .34, .50), lit * exp(-r * 2.2) + .10), uNight); sky = mix(sky, cl, cov * mix(.88, .75, uNight));
 float cr = ns(d * 60.) * .5 + ns(d * 26. + 5.) * .5; vec3 mo = vec3(1., .95, .82) * (.80 + .30 * smoothstep(.30, .62, cr)) * (.72 + .28 * sqrt(max(0., 1. - r * r / .0041))); sky = mix(sky, mo, smoothstep(.0645, .0632, r) * uNight * (1. - cov * .55)); sky += vec3(.50, .56, .72) * (.20 * exp(-r * 6.) + .5 * exp(-r * 26.)) * uNight; vec2 g = floor(s * vec2(asp, 1.) * 90.); float st = h1(g); sky += uNight * (1. - cov) * step(.975, st) * smoothstep(.16, .0, length(fract(s * vec2(asp, 1.) * 90.) - .5 - .6 * (vec2(h1(g + 7.), h1(g + 13.)) - .5))) * pow(h1(g + 3.), 2.) * (.75 + .25 * sin(uTime * 1.6 + st * 900.));
 if (s.y < hz) { float k = clamp((hz - s.y) / .075, 0., 1.), z = 1. / (k + .045); vec2 w = vec2((s.x - .5) * asp * z * 1.5, z * 2.6 + uTime * .35); float a = ns(w * vec2(2.2, 3.4)) * .55 + ns(w * vec2(5.5, 8.) + uTime * .6) * .45; vec3 dk = mix(vec3(.050, .20, .215), vec3(.010, .020, .062), uNight), hi = mix(uSkyLo * .92, vec3(.20, .24, .44), uNight); vec3 se = mix(dk, hi, .20 + .62 * smoothstep(.30, .78, a) * (.55 + .45 * k) + .18 * exp(-k * 9.)); float gl = smoothstep(.80, .92, a) * exp(-abs(s.x - mix(.36, uMoon.x, uNight)) * mix(3., 11., uNight)); se += gl * mix(vec3(.9, .85, .7), vec3(1., .95, .8), uNight) * .9; sky = mix(se, sky, smoothstep(-.0012, .0012, s.y - hz)); } }
float dp = clamp((L - s.y) / max(L, .25), 0., 1.); vec3 w = mix(uHi, uLo, pow(dp, .72)); float a = (s.x - .30) * asp / (1.5 - s.y * .9); float sh = ray(a + .02 * sin(s.y * 5. + uTime * .2)); w += (uHi * .9 + .06) * sh * uShaft * pow(clamp(s.y * 1.02, 0., 1.), 1.7) * .85;
// the underside of the surface, running away from the glass
float ub = L - s.y; if (ub < .16 && uDark < .5 && uBase < 1.4) { float k = ub / .15, z = 1. / (k + .07); vec2 q = vec2((s.x - .5) * asp * z * .50, z * .50 - uTime * .022); float n = texture2D(uCausT, q).r, n2 = texture2D(uCausT, q * vec2(.6, 1.2) + vec2(uTime * .02, .3)).r; float f = exp(-k * 2.4); w = mix(w, w * (.80 + n2 * .5) + (uHi * .7 + .16) * (min(n, n2) * 2.6 + n * .45), f * .85 * uShaft); w += uHi * .30 * exp(-ub * 42.); }
w *= 1. - .16 * dot((s - vec2(.5, .6)) * vec2(1., .8), (s - vec2(.5, .6)) * vec2(1., .8)) * 2.;
if (uDark > .001) { float b = beam(s); vec2 tp = (s - vec2(.5, -.35)) , td = (uTorch.xy - vec2(.5, -.35)); float al = dot(tp, td) / dot(td, td), of = length((tp - td * al) * vec2(asp, 1.)); float shaft = smoothstep(uTorch.z * (al + .12), 0., of) * smoothstep(1.35, .55, al) * step(0., al); float du = b + shaft > .01 ? ${phone ? 'ns(s * vec2(asp, 1.) * 9. + uTime * .05)' : 'fb(s * vec2(asp, 1.) * 5. + uTime * .05)'} : 0.; w = mix(w, w * (.75 + b * 1.6) + vec3(.10, .19, .22) * (b * .26 + shaft * .30) * (.5 + du), uDark); }
vec3 o = mix(sky, w, un) + (h1(gl_FragCoord.xy + fract(uTime)) - .5) / 150. * mix(.4, 1., un); gl_FragColor = vec4(max(o, 0.), 1.);
#include <colorspace_fragment>
}`, u, {}); m.renderOrder = -100; return m;
}
// the front glass: the skin of the water climbing up it, in front of everything
export function glass(u) { const m = quad(`uniform float uNight; void main(){ vec2 s = gl_FragCoord.xy / uRes; float L = lineAt(s.x), px = uRes.y / 900., d = (L - s.y) * uRes.y / px; if (d < -9. || d > 130.) discard; float w = texture2D(uCausT, vec2(s.x * 2.1 + uTime * .03, uTime * .05)).r, fo = texture2D(uCausT, vec2(s.x * 9. - uTime * .02, d * .012 + uTime * .02)).r;
float rim = smoothstep(-5.5, -3.2, d) * smoothstep(-.2, -2.2, d), lip = smoothstep(-1.4, -.2, d) * smoothstep(2.6 + w * 3., .6, d), body = step(0., d) * (.26 * exp(-d / 15.) + .10 * exp(-d / 60.)) * (.7 + w * .9), foam = step(0., d) * smoothstep(.30, .55, fo) * exp(-d / 9.) * .6;
vec3 c = mix(uHi * 1.15 + .05, vec3(.97, 1., .98) * (1. - uNight * .25), clamp(lip * (.62 + w * .6) + foam, 0., 1.)); float a = max(max(lip * (.62 + w * .5), body), foam) ; c = mix(c, uLo * .35, rim * (1. - lip)); a = max(a, rim * .34); gl_FragColor = vec4(c, a * (1. - uDark)); if (gl_FragColor.a < .004) discard;
#include <colorspace_fragment>
}`, u, { transparent: true }); m.renderOrder = 100; return m; }
// the air you drag under with you: a burst of bubbles that breaks up on its way back to the surface
export function plunge(u, count) {
  const p = new Float32Array(count * 3).fill(-999), r = new Float32Array(count), v = new Float32Array(count * 2), g = new THREE.BufferGeometry(), pa = new THREE.BufferAttribute(p, 3), ra = new THREE.BufferAttribute(r, 1); g.setAttribute('position', pa); g.setAttribute('aS', ra);
  const uPx = { value: 1 }, m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: { ...u, uPx }, transparent: true, depthWrite: false, vertexShader: 'attribute float aS; varying float vS; uniform float uPx; void main(){ vS = aS; vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv; gl_PointSize = uPx * aS * 1500. / -mv.z; }', fragmentShader: `${LINE} varying float vS; void main(){ vec2 s = gl_FragCoord.xy / uRes; if (s.y > lineAt(s.x)) discard; vec2 c = gl_PointCoord - .5; float r = length(c); if (r > .5) discard; float rim = smoothstep(.5, .45, r) * smoothstep(.28, .47, r), top = smoothstep(.46, .30, length(c - vec2(0., .16))) * .22, glint = smoothstep(.11, .04, length(c - vec2(-.17, -.19))); gl_FragColor = vec4(mix(uHi * 1.25 + .12, vec3(.96, 1., .98), clamp(rim * .7 + glint, 0., 1.)), clamp(rim * .85 + top + glint, 0., 1.) * smoothstep(0., .012, vS));
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.visible = false; m.renderOrder = 60;
  let t = 0, live = false;
  return { m, uPx, go(y, hw, hh) { for (let i = 0; i < count; i++) { const big = Math.random(); p[i * 3] = (Math.random() * 2 - 1) * hw * 1.1; p[i * 3 + 1] = y - Math.random() * hh * 2.2; p[i * 3 + 2] = -2.5 + Math.random() * 4.6; r[i] = 0.018 + big ** 4 * 0.10; v[i * 2] = 0.9 + Math.sqrt(r[i]) * 6 + Math.random() * 0.6; v[i * 2 + 1] = Math.random() * 6.3; } t = 0; live = m.visible = true; pa.needsUpdate = ra.needsUpdate = true; },
    step(dt, top) { if (!live) return; t += dt; let any = false; for (let i = 0; i < count; i++) { if (r[i] <= 0) continue; p[i * 3 + 1] += v[i * 2] * dt * Math.min(1, 0.25 + t * 1.6); p[i * 3] += Math.sin(t * (5 + v[i * 2]) + v[i * 2 + 1]) * 0.35 * dt; r[i] -= dt * 0.010 * (t > 0.8 ? 1 : 0); if (p[i * 3 + 1] > top || r[i] <= 0) { r[i] = 0; p[i * 3 + 1] = -999; } else any = true; } pa.needsUpdate = ra.needsUpdate = true; if (!any) live = m.visible = false; } };
}
// specks that drift past at every depth, and bubbles that only go up
export function drift(u, count, bubbles) {
  const p = new Float32Array(count * 3), r = new Float32Array(count); for (let i = 0; i < count; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); r[i] = Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(r, 1)); const uu = { ...u, uCam: { value: new THREE.Vector3() }, uPx: { value: 1 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uu, transparent: true, depthWrite: false, vertexShader: `attribute float aR; varying float vR; varying float vF; uniform vec3 uCam; uniform float uTime; uniform float uPx; void main(){ vR = aR; vec3 b = vec3(16., 10., 11.); vec3 q = position * b; q.y += uTime * ${bubbles ? '(.6 + aR * .9)' : '-.10'}; q.x += sin(uTime * (.3 + aR) + aR * 40.) * ${bubbles ? '.12' : '.25'}; q = mod(q - uCam, b) - b * .5; q += uCam; q.z = uCam.z - 1.6 - (position.z * b.z); vec4 mv = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; vF = smoothstep(11., 4., -mv.z); gl_PointSize = uPx * ${bubbles ? '(5. + aR * aR * 26.)' : '(1.2 + aR * aR * aR * aR * 15.)'} * 5. / -mv.z; }`, fragmentShader: `${LINE} varying float vR; varying float vF; void main(){ vec2 s = gl_FragCoord.xy / uRes; if (s.y > lineAt(s.x)) discard; vec2 c = gl_PointCoord - .5; float r = length(c); if (r > .5) discard; float a = ${bubbles ? 'smoothstep(.5, .44, r) * (.20 + .8 * smoothstep(.30, .47, r)) + smoothstep(.13, .05, length(c - vec2(-.16, -.18)))' : 'smoothstep(.5, .0, r) * mix(.62, .16, smoothstep(.3, 1., vR))'}; float l = mix(1., .06 + beam(s) * 1.4, uDark); gl_FragColor = vec4(vec3(.92, 1., .97), a * vF * l * ${bubbles ? '.75' : '.8'});
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 50; return m;
}
export function loop(renderer, canvas, size, step, { phone = false } = {}) {
  let raf = 0, last = 0, on = false, live = false, seen = true, slow = 0, n = 0, pr = 1, cost = 0, half = false, odd = false, T = 0; const cap = () => Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75) * pr;
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(cap()); renderer.setSize(w, h, false); size(w, h, cap()); };
  // a phone that needs more than 7 ms for one frame of the sea draws it every other frame, so the page keeps scrolling smoothly and the picture keeps its sharpness
  const go = (t) => { raf = requestAnimationFrame(go); if (half && (odd = !odd)) return; const raw = (t - last) / 1000; last = t; const w0 = performance.now(); step(Math.min(0.05, raw), t / 1000); T += raw; if (T > 2 && raw < 0.2) { cost = cost * 0.94 + (performance.now() - w0) * 0.06; if (!half && cost > 7) half = true; else if (half && cost < 3.5) half = false; } if (!half && ++n > 60 && raw < 0.2) { slow = slow * 0.95 + raw * 0.05; if (slow > 0.0235 && pr > 0.75 && !REEL) { pr -= 0.15; slow = 0.014; n = 0; fit(); } } };
  const want = () => { const w = on && seen && !document.hidden; if (w && !raf) { last = performance.now(); raf = requestAnimationFrame(go); } else if (!w && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new ResizeObserver(() => { fit(); if (!raf && live) step(0, last / 1000); }).observe(canvas); new IntersectionObserver((e) => { seen = e[0].isIntersecting; want(); }).observe(canvas); document.addEventListener('visibilitychange', want); fit();
  return { start() { on = live = true; want(); }, stop() { on = false; want(); }, fit };
}
