// The water: one waterline on the front glass, everything behind it fades with distance, and a torch for the dark part.
import * as THREE from '../vendor/three.min.js';
import { Water } from './water.js';
export { THREE };
const lin = (hex) => new THREE.Color(hex);
export const N = 96;
export function makeSea() {
  const W = new Water(N), data = new Float32Array(N), tex = new THREE.DataTexture(data, N, 1, THREE.RedFormat, THREE.FloatType); tex.needsUpdate = true;
  const u = { uLine: { value: tex }, uRes: { value: new THREE.Vector2(1, 1) }, uHi: { value: lin('#25c3b4') }, uLo: { value: lin('#109a9a') }, uFog: { value: 0.05 }, uTime: { value: 0 }, uCaus: { value: 1 }, uShaft: { value: 1 }, uDark: { value: 0 }, uTorch: { value: new THREE.Vector3(0.5, 0.5, 0.2) }, uSkyHi: { value: lin('#bfe6ea') }, uSkyLo: { value: lin('#f3f6e2') }, uNight: { value: 0 }, uMoon: { value: new THREE.Vector2(0.78, 0.8) } };
  return { W, u, base: 0.5, upload() { for (let i = 0; i < N; i++) data[i] = this.base + W.at(i / (N - 1)); tex.needsUpdate = true; } };
}
export const LINE = `uniform sampler2D uLine; uniform vec2 uRes; uniform vec3 uHi; uniform vec3 uLo; uniform float uFog; uniform float uTime; uniform float uCaus; uniform float uDark; uniform vec3 uTorch;
float lineAt(float x){ float c = clamp(x, 0., 1.) * ${(N - 1).toFixed(1)}; float i = min(floor(c), ${(N - 2).toFixed(1)}); return mix(texelFetch(uLine, ivec2(int(i), 0), 0).r, texelFetch(uLine, ivec2(int(i) + 1, 0), 0).r, c - i); }
float caus(vec2 p){ float t = uTime * .55; float a = sin(p.x * 2.1 + t + sin(p.y * 1.7 - t * .8) * 1.3); float b = sin(p.y * 2.4 - t * 1.1 + sin(p.x * 1.9 + t * .7) * 1.4); float c = abs(a + b) * .5; return pow(1. - c, 5.); }
float beam(vec2 s){ vec2 d = (s - uTorch.xy) * vec2(uRes.x / uRes.y, 1.); return exp(-dot(d, d) / (uTorch.z * uTorch.z)); }
`;
// teach a built-in material about the water
export function wet(mat, u, { head = '', vert = '', uniforms = {}, glow = 1 } = {}) {
  mat.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying float vZ; uniform float uTime; ${head}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${vert}`).replace('#include <project_vertex>', `#include <project_vertex>\nvec4 wp_ = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwp_ = instanceMatrix * wp_;\n#endif\nvW = (modelMatrix * wp_).xyz; vZ = -mvPosition.z;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vW; varying float vZ; ${LINE}`).replace('#include <opaque_fragment>', `#include <opaque_fragment>
vec2 sc_ = gl_FragCoord.xy / uRes; float un_ = smoothstep(-.0015, .0015, lineAt(sc_.x) - sc_.y); vec3 c_ = gl_FragColor.rgb; vec3 wn_ = inverseTransformDirection(normal, viewMatrix);
c_ += un_ * uCaus * caus(vW.xz * 1.5 + vW.y * .35) * max(0., wn_.y * .8 + .2) * (diffuseColor.rgb + .12) * .95;
float f_ = 1. - exp(-vZ * vZ * uFog * uFog); vec3 wc_ = mix(uLo, uHi, sc_.y); c_ = mix(c_, wc_, un_ * f_);
if (uDark > .001) { float b_ = beam(sc_); c_ = mix(c_, c_ * (.015 + b_ * 2.1) + totalEmissiveRadiance * ${glow.toFixed(2)}, uDark); }
gl_FragColor.rgb = c_;`);
  };
  mat.customProgramCacheKey = () => `${head}|${vert}|${glow}`; return mat;
}
const quad = (frag, u, o) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3)); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'void main(){ gl_Position = vec4(position.xy, 0., 1.); }', fragmentShader: `${LINE}\n${frag}`, depthTest: false, depthWrite: false, ...o })); m.frustumCulled = false; return m; };
export function backdrop(u) {
  const m = quad(`uniform float uShaft; uniform vec3 uSkyHi; uniform vec3 uSkyLo; uniform float uNight; uniform vec2 uMoon;
float h1(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 4758.5); } float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + vec2(1., 1.)), f.x), f.y); }
void main(){ vec2 s = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y, L = lineAt(s.x); float un = smoothstep(-.0015, .0015, L - s.y);
vec3 sky = mix(uSkyLo, uSkyHi, smoothstep(.45, 1., s.y)); if (un < 1.) { vec2 q = vec2(s.x * asp, s.y); float c = ns(q * vec2(1.6, 5.) + vec2(uTime * .02, 0.)) * .6 + ns(q * vec2(4., 11.) + vec2(uTime * .03, 3.)) * .4; sky = mix(sky, vec3(1.), smoothstep(.52, .78, c) * .75 * (1. - uNight)); vec2 d = (s - uMoon) * vec2(asp, 1.); float r = length(d); sky = mix(sky, vec3(1., .96, .80), (smoothstep(.0665, .064, r) + .25 * exp(-r * 7.)) * uNight); vec2 g = floor(q * 70.); float st = h1(g); sky += uNight * step(.985, st) * smoothstep(.22, .0, length(fract(q * 70.) - .5 - .5 * (vec2(h1(g + 7.), h1(g + 13.)) - .5))) * (.3 + h1(g + 3.)) * (.6 + .4 * sin(uTime * 2. + st * 90.)); }
float dp = clamp((L - s.y) / max(L, .25), 0., 1.); vec3 w = mix(uHi, uLo, pow(dp, .8)); float a = (s.x - .30) * asp / (1.5 - s.y * .9); float sh = pow(.5 + .5 * sin(a * 13. + uTime * .22 + sin(a * 5. - uTime * .13) * 2.), 3.) * .6 + pow(.5 + .5 * sin(a * 29. - uTime * .31), 4.) * .3; w += uHi * sh * uShaft * pow(clamp(s.y * 1.05, 0., 1.), 1.6) * .62; w += uHi * .55 * exp(-(L - s.y) * 34.) * step(s.y, L) * (1. - uDark);
if (uDark > .001) { float b = beam(s); w = mix(w, w * (.9 + b * 2.4) + vec3(.10, .20, .24) * b * .36, uDark); }
gl_FragColor = vec4(mix(sky, w, un), 1.);
#include <colorspace_fragment>
}`, u, {}); m.renderOrder = -100; return m;
}
// the front glass: the bright edge of the water, in front of everything
export function glass(u) { const m = quad(`uniform float uNight; void main(){ vec2 s = gl_FragCoord.xy / uRes; float L = lineAt(s.x), d = (L - s.y) * uRes.y, px = uRes.y / 900.; float e = smoothstep(-2.2 * px, -.8 * px, d) * smoothstep(5. * px, 1.5 * px, d); float body = step(0., d) * (.20 * exp(-d / (46. * px)) + .05); vec3 c = mix(uHi * 1.25, vec3(1.), e); gl_FragColor = vec4(c, max(e * .92, body) * (1. - uDark)); if (gl_FragColor.a < .004) discard;
#include <colorspace_fragment>
}`, u, { transparent: true }); m.renderOrder = 100; return m; }
// specks that drift past at every depth, and bubbles that only go up
export function drift(u, count, bubbles) {
  const p = new Float32Array(count * 3), r = new Float32Array(count); for (let i = 0; i < count; i++) { p[i * 3] = Math.random(); p[i * 3 + 1] = Math.random(); p[i * 3 + 2] = Math.random(); r[i] = Math.random(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aR', new THREE.BufferAttribute(r, 1)); const uu = { ...u, uCam: { value: new THREE.Vector3() }, uPx: { value: 1 } };
  const m = new THREE.Points(g, new THREE.ShaderMaterial({ uniforms: uu, transparent: true, depthWrite: false, vertexShader: `attribute float aR; varying float vR; varying float vF; uniform vec3 uCam; uniform float uTime; uniform float uPx; void main(){ vR = aR; vec3 b = vec3(16., 10., 11.); vec3 q = position * b; q.y += uTime * ${bubbles ? '(.6 + aR * .9)' : '-.10'}; q.x += sin(uTime * (.3 + aR) + aR * 40.) * ${bubbles ? '.12' : '.25'}; q = mod(q - uCam, b) - b * .5; q += uCam; q.z = uCam.z - 1.6 - (position.z * b.z); vec4 mv = viewMatrix * vec4(q, 1.); gl_Position = projectionMatrix * mv; vF = smoothstep(11., 4., -mv.z); gl_PointSize = uPx * ${bubbles ? '(5. + aR * aR * 26.)' : '(2. + aR * 5.)'} * 5. / -mv.z; }`, fragmentShader: `${LINE} varying float vR; varying float vF; void main(){ vec2 s = gl_FragCoord.xy / uRes; if (s.y > lineAt(s.x)) discard; vec2 c = gl_PointCoord - .5; float r = length(c); if (r > .5) discard; float a = ${bubbles ? 'smoothstep(.5, .44, r) * (.20 + .8 * smoothstep(.30, .47, r)) + smoothstep(.13, .05, length(c - vec2(-.16, -.18)))' : 'smoothstep(.5, .1, r) * .5'}; float l = mix(1., .06 + beam(s) * 1.4, uDark); gl_FragColor = vec4(vec3(.92, 1., .97), a * vF * l * ${bubbles ? '.75' : '.8'});
#include <colorspace_fragment>
}` })); m.frustumCulled = false; m.renderOrder = 50; return m;
}
export function loop(renderer, canvas, size, step, { phone = false } = {}) {
  let raf = 0, last = 0, on = false, seen = true, slow = 0, n = 0, pr = 1; const cap = () => Math.min(devicePixelRatio || 1, phone ? 1.5 : 1.75) * pr;
  const fit = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(cap()); renderer.setSize(w, h, false); size(w, h, cap()); };
  const go = (t) => { raf = requestAnimationFrame(go); const raw = (t - last) / 1000; last = t; step(Math.min(0.05, raw), t / 1000); if (++n > 60 && raw < 0.2) { slow = slow * 0.95 + raw * 0.05; if (slow > 0.0235 && pr > 0.55) { pr -= 0.15; slow = 0.014; n = 0; fit(); } } };
  const want = () => { const w = on && seen && !document.hidden; if (w && !raf) { last = performance.now(); raf = requestAnimationFrame(go); } else if (!w && raf) { cancelAnimationFrame(raf); raf = 0; } };
  new ResizeObserver(() => { fit(); if (!raf) step(0, last / 1000); }).observe(canvas); new IntersectionObserver((e) => { seen = e[0].isIntersecting; want(); }).observe(canvas); document.addEventListener('visibilitychange', want); fit();
  return { start() { on = true; want(); }, stop() { on = false; want(); }, fit };
}
