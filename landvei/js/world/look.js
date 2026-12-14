// How things look: one set of surface textures drawn in code, and the light of the sky in every material.
// The sky is a formula rather than a picture, so reflections, shade and haze follow the weather along the way without a jump.
import * as THREE from '../../vendor/three.min.js';

export const SMALL = Math.min(innerWidth, innerHeight) < 600 || innerWidth < 760;
const V = v => ({ value: v }), Co = h => new THREE.Color(h);
// shared by all materials; each scene sets them before it draws
export const U = {
  uTop: V(Co('#6f9fc8')), uLow: V(Co('#dfe6e2')), uGnd: V(Co('#5d5f50')), uSun: V(Co('#ffe9cc')), uDir: V(new THREE.Vector3(0.5, 0.7, 0.5)), uAmb: V(1),
  uHaze: V(Co('#cfd8d6')), uHz: V(new THREE.Vector2(0, 0.02)), uWet: V(0), uGlow: V(1), uT: V(0), uLay: V(null), uNoi: V(null),
  uMir: V(null), uMirM: V(new THREE.Matrix4()), uMirK: V(0)
};

// ---------- textures ----------
const S = SMALL ? 256 : 512;
let sd = 11; const rn = () => { sd = (sd * 16807) % 2147483647; return (sd - 1) / 2147483646; };
export const L = { plain: 0, brick: 1, plank: 2, tile: 3, seam: 4, concrete: 5, asphalt: 6, grass: 7, gravel: 8, snow: 9, rock: 10, wood: 11, plaster: 12, plate: 13, wave: 14, window: 15 };
const SCALE = [0.5, 0.62, 0.6, 0.55, 0.8, 0.28, 0.75, 0.5, 0.6, 0.35, 0.09, 0.9, 0.5, 0.4, 0.1, 1];

// a square of cloudy noise that repeats without a seam
function noiseTile(n) {
  const out = new Float32Array(n * n), P = new Float32Array(4096); for (let i = 0; i < 4096; i++) P[i] = rn();
  let amp = 0.5, f = 4, sum = 0;
  for (let o = 0; o < 6 && f <= n / 2; o++, f *= 2, amp *= 0.55) {
    sum += amp;
    for (let y = 0; y < n; y++) {
      const fy = y / n * f, iy = fy | 0; let ty = fy - iy; ty = ty * ty * (3 - 2 * ty);
      for (let x = 0; x < n; x++) {
        const fx = x / n * f, ix = fx | 0; let tx = fx - ix; tx = tx * tx * (3 - 2 * tx);
        const h = (a, b) => P[((a % f) * 157 + (b % f) * 311 + o * 733) & 4095], a = h(ix, iy), b = h(ix + 1, iy), c = h(ix, iy + 1), d = h(ix + 1, iy + 1);
        out[y * n + x] += amp * (a + (b - a) * tx + (c - a) * ty + (a - b - c + d) * tx * ty);
      }
    }
  }
  let lo = 9, hi = -9; for (const v of out) { if (v < lo) lo = v; if (v > hi) hi = v; } for (let i = 0; i < out.length; i++) out[i] = (out[i] - lo) / (hi - lo);
  return out;
}
const g3 = (h, t, r) => `rgb(${h | 0},${t | 0},${r | 0})`; // height, tone (128 = as painted), roughness (128 = as given)

const DRAW = {
  brick(g) { g.fillStyle = g3(70, 112, 150); g.fillRect(0, 0, S, S); const rows = 20, cols = 6, h = S / rows, w = S / cols; for (let j = 0; j < rows; j++) for (let i = -1; i < cols; i++) { const t = 104 + rn() * 46; g.fillStyle = g3(175 + rn() * 30, t, 120 + rn() * 20); const x = (i + (j % 2) * 0.5) * w; for (const o of i < 0 ? [0, S] : [0]) g.fillRect(x + o + w * 0.03, j * h + h * 0.1, w * 0.94, h * 0.8); } },
  plank(g) { const n = 10, w = S / n; for (let i = 0; i < n; i++) { g.fillStyle = g3(170, 116 + rn() * 22, 128); g.fillRect(i * w, 0, w, S); for (let j = 0; j < 14; j++) { g.fillStyle = `rgba(${150 + rn() * 40 | 0},${100 + rn() * 40 | 0},130,.35)`; g.fillRect(i * w + rn() * w, 0, 1 + rn() * 2, S); } g.fillStyle = g3(40, 62, 170); g.fillRect(i * w, 0, Math.max(1.5, w * 0.06), S); } },
  tile(g) { const r = 8, c = 8, h = S / r, w = S / c; for (let j = 0; j < r; j++) for (let i = 0; i < c; i++) { const t = 106 + rn() * 42, q = g.createLinearGradient(i * w, 0, i * w + w, 0); q.addColorStop(0, g3(60, t * 0.62, 140)); q.addColorStop(0.35, g3(190, t * 1.05, 120)); q.addColorStop(0.7, g3(200, t, 120)); q.addColorStop(1, g3(70, t * 0.7, 140)); g.fillStyle = q; g.fillRect(i * w, j * h, w, h); const s = g.createLinearGradient(0, j * h, 0, j * h + h); s.addColorStop(0, 'rgba(30,40,140,.75)'); s.addColorStop(0.16, 'rgba(90,90,130,0)'); g.fillStyle = s; g.fillRect(i * w, j * h, w, h); } },
  seam(g) { g.fillStyle = g3(110, 128, 120); g.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) { const x = i * S / 4; g.fillStyle = g3(230, 140, 110); g.fillRect(x, 0, S * 0.016, S); g.fillStyle = g3(60, 92, 140); g.fillRect(x + S * 0.016, 0, S * 0.012, S); } },
  concrete(g) { g.fillStyle = g3(140, 128, 130); g.fillRect(0, 0, S, S); g.fillStyle = g3(70, 92, 140); g.fillRect(0, 0, S, 3); g.fillRect(0, 0, 3, S); g.fillRect(0, S / 2, S, 1.5); for (const x of [0.2, 0.8]) for (const y of [0.15, 0.35, 0.65, 0.85]) { g.beginPath(); g.arc(x * S, y * S, S * 0.008, 0, 7); g.fill(); } for (let i = 0; i < 24; i++) { g.fillStyle = `rgba(120,${80 + rn() * 30 | 0},150,.16)`; g.fillRect(rn() * S, rn() * S * 0.5, 2 + rn() * 8, S * (0.1 + rn() * 0.4)); } },
  asphalt(g) { g.fillStyle = g3(96, 112, 150); g.fillRect(0, 0, S, S); for (let i = 0; i < 7200; i++) { const t = rn(); g.fillStyle = g3(110 + t * 120, 84 + t * 96, 150 - t * 50); const r = (0.6 + rn() * 1.5) * S / 512; spot(g, rn() * S, rn() * S, r); } },
  grass(g) { g.fillStyle = g3(70, 84, 140); g.fillRect(0, 0, S, S); g.lineCap = 'round'; for (let i = 0; i < 7000; i++) { const t = i / 7000, x = rn() * S, y = rn() * S, a = rn() * 6.28, l = (4 + rn() * 11) * S / 512; g.strokeStyle = g3(80 + t * 160, 78 + t * 70 + rn() * 34, 140 - rn() * 20); g.lineWidth = (0.8 + rn() * 1.2) * S / 512; line(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); } },
  gravel(g) { g.fillStyle = g3(40, 70, 150); g.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { const t = rn(), r = (3 + rn() * 7) * S / 512, x = rn() * S, y = rn() * S; g.fillStyle = g3(60 + i / 2600 * 90, 72, 150); spot(g, x + r * 0.2, y + r * 0.3, r); g.fillStyle = g3(110 + i / 2600 * 120, 96 + t * 70, 130); spot(g, x, y, r * 0.86); } },
  snow(g) { g.fillStyle = g3(128, 128, 128); g.fillRect(0, 0, S, S); for (let i = 0; i < 900; i++) { const t = rn(); g.fillStyle = `rgba(${100 + t * 70 | 0},${118 + t * 20 | 0},${100 + t * 60 | 0},.25)`; spot(g, rn() * S, rn() * S, (4 + rn() * 14) * S / 512); } },
  rock(g) { g.fillStyle = g3(120, 124, 130); g.fillRect(0, 0, S, S); for (let i = 0; i < 620; i++) { const x = rn() * S, y = rn() * S, l = (30 + rn() * 130) * S / 512, t = rn(), a = 1.15 + (rn() - 0.5) * 0.9; g.strokeStyle = `rgba(${40 + t * 190 | 0},${70 + t * 100 | 0},130,.42)`; g.lineWidth = (1 + rn() * 9) * S / 512; line(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l); } },
  wood(g) { g.fillStyle = g3(140, 124, 130); g.fillRect(0, 0, S, S); for (let i = 0; i < 260; i++) { const t = rn(); g.fillStyle = `rgba(${70 + t * 130 | 0},${76 + t * 84 | 0},130,.4)`; g.fillRect(rn() * S, 0, (0.6 + rn() * 3) * S / 512, S); } },
  plaster(g) { g.fillStyle = g3(128, 128, 130); g.fillRect(0, 0, S, S); for (let i = 0; i < 2600; i++) { const t = rn(); g.fillStyle = `rgba(${90 + t * 80 | 0},${118 + t * 20 | 0},130,.4)`; spot(g, rn() * S, rn() * S, (1 + rn() * 3) * S / 512); } },
  plate(g) { g.fillStyle = g3(150, 128, 120); g.fillRect(0, 0, S, S); for (let j = 0; j < 2; j++) { g.fillStyle = g3(96, 106, 130); g.fillRect(0, j * S / 2, S, 2); g.fillStyle = g3(200, 138, 130); g.fillRect(0, j * S / 2 + 2, S, 1.5); g.fillStyle = g3(96, 106, 130); g.fillRect((j * 0.5 + 0.2) * S, j * S / 2, 2, S / 2); } for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(140,${96 + rn() * 20 | 0},160,.2)`; g.fillRect(rn() * S, rn() * S * 0.5, 1 + rn() * 5, S * (0.1 + rn() * 0.3)); } },
  window(g) { g.fillStyle = g3(128, 128, 128); g.fillRect(0, 0, S, S); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const x = i * S / 4, y = j * S / 4, w = S / 4, q = g.createLinearGradient(0, y, 0, y + w), k = 0.7 + rn() * 0.5; q.addColorStop(0, g3(128, 170 * k, 128)); q.addColorStop(1, g3(128, 84 * k, 128)); g.fillStyle = q; g.fillRect(x, y, w, w); } }
};
function spot(g, x, y, r) { for (const a of x < r ? [0, S] : x > S - r ? [0, -S] : [0]) for (const b of y < r ? [0, S] : y > S - r ? [0, -S] : [0]) { g.beginPath(); g.arc(x + a, y + b, r, 0, 6.3); g.fill(); } }
function line(g, x, y, X, Y) { for (const a of Math.min(x, X) < 0 ? [0, S] : Math.max(x, X) > S ? [0, -S] : [0]) for (const b of Math.min(y, Y) < 0 ? [0, S] : Math.max(y, Y) > S ? [0, -S] : [0]) { g.beginPath(); g.moveTo(x + a, y + b); g.lineTo(X + a, Y + b); g.stroke(); } }
// how much of the cloudy noise goes into height and tone
const AMP = { plain: [0.35, 0.3, 0.5], brick: [0.12, 0.3, 0.1], plank: [0.1, 0.2, 0.2], tile: [0.1, 0.3, 0.2], seam: [0.1, 0.25, 0.4], concrete: [0.3, 0.4, 0.2], asphalt: [0.1, 0.2, 0.2], grass: [0.15, 0.28, 0.1], gravel: [0.1, 0.2, 0.1], snow: [0.7, 0.1, 0.3], rock: [0.8, 0.5, 0.2], wood: [0.15, 0.25, 0.2], plaster: [0.2, 0.22, 0.1], plate: [0.12, 0.3, 0.4], window: [0, 0, 0] };

let ready = null;
const rest = () => new Promise(r => setTimeout(r));
export function surfaces() {
  return ready ||= (async () => {
    const n = 256, A = noiseTile(n), keys = Object.keys(L), data = new Uint8Array(S * S * 4 * keys.length), c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d', { willReadFrequently: true }); await rest();
    const B = noiseTile(n); await rest();
    const nd = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { nd[i * 4] = A[i] * 255; nd[i * 4 + 1] = B[i] * 255; nd[i * 4 + 2] = (1 - Math.abs(A[i] * 2 - 1)) * 255; nd[i * 4 + 3] = 255; }
    const nt = new THREE.DataTexture(nd, n, n); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true; U.uNoi.value = nt;
    const k = S / n; let o = 0;
    for (const key of keys) {
      if (key === 'wave') { // slope x, slope z, height
        const at = (x, y) => A[((y + n) % n) * n + (x + n) % n];
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const X = x / k | 0, Y = y / k | 0, h = at(X, Y); data[o++] = 128 + (at(X + 2, Y) - at(X - 2, Y)) * 420; data[o++] = 128 + (at(X, Y + 2) - at(X, Y - 2)) * 420; data[o++] = h * 255; data[o++] = 255; }
      } else {
        const m = AMP[key]; let px = null; if (DRAW[key]) { DRAW[key](g); px = g.getImageData(0, 0, S, S).data; }
        const cl = v => v < 0 ? 0 : v > 255 ? 255 : v;
        for (let y = 0, i = 0; y < S; y++) for (let x = 0; x < S; x++, i += 4) {
          const j = (y / k | 0) * n + (x / k | 0), j2 = ((y * 3) % n) * n + (x * 3) % n, a = A[j] - 0.5, b = B[j] - 0.5, f = A[j2] - 0.5;
          data[o++] = cl((px ? px[i] : 128) + (a * 0.6 + f * 0.6) * m[0] * 255); data[o++] = cl((px ? px[i + 1] : 128) + (b + f * 0.5) * m[1] * 128); data[o++] = cl((px ? px[i + 2] : 128) + (a + f * 0.4) * m[2] * 255); data[o++] = 255;
        }
      }
      await rest();
    }
    const t = new THREE.DataArrayTexture(data, S, S, keys.length); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = SMALL ? 2 : 8; t.needsUpdate = true; U.uLay.value = t;
  })();
}

// ---------- shared shader parts ----------
export const PARS = `
uniform vec3 uTop,uLow,uGnd,uSun,uDir,uHaze;uniform vec2 uHz;uniform float uAmb,uWet,uGlow,uT,uMirK;uniform mat4 uMirM;uniform highp sampler2DArray uLay;uniform sampler2D uNoi,uMir;
// what a surface sees in direction d, blurred by its roughness
vec3 skySee(vec3 d,float r){
  float b=mix(.015,.75,r),a=atan(d.z,d.x),tl=.07+.035*sin(a*7.)+.025*sin(a*17.+1.)+.012*sin(a*41.);
  vec3 s=mix(uLow,uTop,pow(clamp(d.y,0.,1.),.5)),g=mix(uGnd*.55,uGnd,smoothstep(.0,-.5,d.y));
  vec3 c=mix(g,s,smoothstep(tl-b,tl+b*.7+.02,d.y));float q=max(dot(d,uDir),0.);
  return (c+uSun*(.10*pow(q,5.)+.35*pow(q,mix(90.,8.,r))*(1.-r)))*uAmb;
}
vec3 skyAll(vec3 n){return mix(uGnd*.8,mix(uLow,uTop,.55+.2*n.y),smoothstep(-.9,.75,n.y))*uAmb;}
// air between the eye and the thing: thicker low down, warm towards the sun
vec3 hazeOn(vec3 c,vec3 p){
  vec3 d=p-cameraPosition;float l=length(d),f=1.-exp(-pow(l*uHz.y,1.5)),q=max(dot(d/l,uDir),0.);f*=mix(1.,.62,clamp((p.y-6.)/70.,0.,1.))*uHz.x;
  return mix(c,uHaze+uSun*.16*pow(q,4.),clamp(f,0.,.97));
}
vec3 bend(vec3 n,float h,float hx,float hy,float k){
  vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,n),r2=cross(n,sx);float det=dot(sx,r1);
  vec3 gr=sign(det)*((hx-h)*r1+(hy-h)*r2)*k;return normalize(abs(det)*n-gr);
}`;
const ENVI = `#include <lights_fragment_maps>
#if defined( RE_IndirectDiffuse )
  iblIrradiance+=PI*skyAll(inverseTransformDirection(geometryNormal,viewMatrix));
#endif
#if defined( RE_IndirectSpecular )
  {vec3 rv=reflect(-geometryViewDir,geometryNormal);rv=normalize(mix(rv,geometryNormal,material.roughness*material.roughness));radiance+=skySee(inverseTransformDirection(rv,viewMatrix),material.roughness)*occ;
  #ifdef USE_CLEARCOAT
    clearcoatRadiance+=skySee(inverseTransformDirection(reflect(-geometryViewDir,geometryClearcoatNormal),viewMatrix),material.clearcoatRoughness)*occ;
  #endif
  }
#endif`;

// puts sky light, haze and (if asked) the drawn surfaces into a standard material
export function dress(m, { key = 'base', vert = '', vpars = '', pars = '', color = '', rough = '', normal = '', light = '', end = '' } = {}) {
  m.fog = false; m.customProgramCacheKey = () => 'lv-' + key + (SMALL ? 's' : '');
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, m.userData.u || {});
    sh.vertexShader = 'varying vec3 vWp,vOp,vOn;uniform float uT;\n' + vpars + '\n' + sh.vertexShader
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvOp=position;vOn=normal;${vert}`)
      .replace('#include <project_vertex>', `#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWp=(modelMatrix*wq).xyz;}`);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vWp,vOp,vOn;${pars}`)
      .replace('void main() {', `${PARS}\nvoid main(){float occ=1.;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${color}`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>\n${rough}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n${normal}`)
      .replace('#include <lights_fragment_maps>', ENVI)
      .replace('#include <opaque_fragment>', `${light}\n#include <opaque_fragment>\n${end}\ngl_FragColor.rgb=hazeOn(gl_FragColor.rgb,vWp);`);
  };
  return m;
}

// ---------- the everyday material: colour, roughness, metal and surface come with each part ----------
const PICK = `vec3 an=abs(vOn);vec2 q=an.y>an.x&&an.y>an.z?vOp.xz:(an.x>an.z?vOp.zy:vOp.xy);float ly=floor(vMat.z+.5);`;
const everyday = grime => ({
  key: 'part' + grime, vpars: 'attribute vec4 mat;varying vec4 vMat;', vert: 'vMat=mat;', pars: `varying vec4 vMat;uniform float uSc[16];`,
  color: `${PICK} q*=uSc[int(ly)];vec4 tx=texture(uLay,vec3(q,ly));vec3 ma=texture2D(uNoi,vec2(vOp.x+vOp.z*.7,vOp.y+vOp.z*.3)*.06).rgb;
    diffuseColor.rgb*=tx.g*2.*(.84+.32*ma.r);float dirt=${grime ? 'smoothstep(1.9,.25,vOp.y)*(.35+.65*smoothstep(.3,.7,ma.g+tx.r*.25-.1))*.62' : '0.'};
    if(ly>8.5&&ly<9.5)diffuseColor.rgb*=mix(vec3(.74,.82,.94),vec3(1.06,1.03,.99),smoothstep(.3,.7,texture2D(uNoi,q*.22).r*.7+ma.g*.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.065),dirt);`,
  rough: `roughnessFactor=clamp(vMat.x*(.55+.9*tx.b),.04,1.);metalnessFactor=vMat.y*(1.-dirt);roughnessFactor=mix(roughnessFactor,.85,dirt);
    {float up=clamp(vOn.y,0.,1.),w=uWet*(.35+.65*up);diffuseColor.rgb*=1.-.3*w*(1.-vMat.y);roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.16),w*.8);}`,
  normal: `if(ly>8.5&&ly<9.5){float sw=texture2D(uNoi,q*.22).r;normal=bend(normal,0.,dFdx(sw),dFdy(sw),.5);}` + (SMALL ? `normal=bend(normal,0.,dFdx(tx.r),dFdy(tx.r),ly<.5?.004:.02);` : `{vec2 ax=dFdx(q),ay=dFdy(q);normal=bend(normal,tx.r,texture(uLay,vec3(q+ax,ly)).r,texture(uLay,vec3(q+ay,ly)).r,ly<.5?.003:.022);}`)
});
const part = (grime, o = {}) => { const m = dress(new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), everyday(grime)); m.userData.u = { uSc: V(SCALE) }; return m; };
export const paint = part(0), machine = part(1), herd = part(0); // herd: for rows of copies
// windows and lamps: dark glass by day, lit at night
export const glow = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 }), {
  key: 'glow', vpars: 'attribute vec4 mat;varying vec4 vMat;', vert: 'vMat=mat;', pars: 'varying vec4 vMat;',
  color: `vec3 lit=diffuseColor.rgb;${PICK}vec2 w=q*.9+floor(vOp.xz*.11)*.25;float pane=texture(uLay,vec3(w*.25,15.)).g*2.,room=texture2D(uNoi,vOp.xz*.37+vOp.y*.21).r;diffuseColor.rgb=vec3(.035,.045,.05);`,
  end: `gl_FragColor.rgb+=lit*pow(pane,1.3)*(.55+.8*room)*uGlow*vMat.w;`
});
glow.userData.u = {};

// ---------- leaves, needles and grass: pictures drawn on one sheet ----------
let sheet = null;
export const CELL = { pine: [0, 0], snowpine: [1, 0], leaf: [2, 0], twig: [0, 1], grass: [1, 1], bark: [2, 1] };
export function foliage() {
  if (sheet) return sheet;
  const n = SMALL ? 170 : 340, W = n * 3, H = n * 2, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d', { willReadFrequently: true }); g.lineCap = 'round';
  const cell = (k, f) => { g.save(); g.beginPath(); g.rect(CELL[k][0] * n, CELL[k][1] * n, n, n); g.clip(); g.translate(CELL[k][0] * n, CELL[k][1] * n); g.scale(n / 340, n / 340); f(); g.restore(); };
  const ln = (x, y, X, Y, w, s) => { g.strokeStyle = s; g.lineWidth = w; g.beginPath(); g.moveTo(x, y); g.lineTo(X, Y); g.stroke(); };
  const needles = snow => () => { // a branch from the left, hanging twigs, needles on every twig
    const twig = (x, y, a, l, d) => {
      const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; ln(x, y, X, Y, d ? 2.2 : 5, '#4a3a2c');
      for (let i = 0, m = l / 1.7; i < m; i++) { const t = i / m, px = x + (X - x) * t, py = y + (Y - y) * t, s = i % 2 ? 1 : -1, b = a + s * (0.75 + rn() * 0.5), q = (d ? 11 : 13) * (1 - t * 0.4), v = 95 + rn() * 110; ln(px, py, px + Math.cos(b) * q, py + Math.sin(b) * q, 1.9, `rgb(${v * 0.72 | 0},${v | 0},${v * 0.74 | 0})`); }
      if (snow) for (let i = 0; i < l / 7; i++) { const t = rn(); g.fillStyle = `rgba(${236 + rn() * 18 | 0},248,255,${0.75 + rn() * 0.25})`; g.beginPath(); g.ellipse(x + (X - x) * t, y + (Y - y) * t - 3.5, 5 + rn() * 7, 2.4 + rn() * 3, a, 0, 6.3); g.fill(); }
    };
    for (let i = 0; i < 17; i++) { const t = i / 17, x = 14 + t * 280, l = (1 - t) * 105 + 34, s = i % 2 ? 1 : -1; twig(x, 170, s * (0.75 - t * 0.35) + 0.08, l * (0.75 + rn() * 0.4), 1); if (i % 3 === 0) twig(x + 8, 170, s * -0.5, l * 0.6, 1); }
    twig(2, 170, 0, 326, 0);
  };
  cell('pine', needles(false)); cell('snowpine', needles(true));
  cell('leaf', () => { for (let i = 0; i < 9; i++) { const a = rn() * 6.3; ln(170, 170, 170 + Math.cos(a) * 120, 170 + Math.sin(a) * 120, 3, '#5a4a38'); } for (let i = 0; i < 560; i++) { const a = rn() * 6.3, r = Math.sqrt(rn()) * 148 * (0.8 + 0.2 * Math.sin(a * 5 + 1)), v = 90 + i / 560 * 85 + rn() * 50, x = 170 + Math.cos(a) * r, y = 170 + Math.sin(a) * r; g.fillStyle = `rgb(${v * 0.86 | 0},${v | 0},${v * 0.6 | 0})`; g.beginPath(); g.ellipse(x, y, 8.5 + rn() * 5, 4.4 + rn() * 2.4, rn() * 6.3, 0, 6.3); g.fill(); } });
  cell('twig', () => { const br = (x, y, a, l, w) => { if (l < 9) return; const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; ln(x, y, X, Y, w, `rgb(${120 + rn() * 50 | 0},${104 + rn() * 40 | 0},${96 + rn() * 40 | 0})`); const n2 = l > 40 ? 3 : 2; for (let i = 0; i < n2; i++) { const t = 0.45 + i / n2 * 0.55; br(x + (X - x) * t, y + (Y - y) * t, a + (rn() - 0.5) * 1.5, l * (0.55 + rn() * 0.2), w * 0.66); } }; br(4, 170, 0, 128, 7); br(4, 172, -0.35, 100, 5); br(4, 168, 0.35, 100, 5); });
  cell('grass', () => { for (let i = 0; i < 190; i++) { const x = 34 + rn() * 272, h = 90 + rn() * 225 * (1 - Math.abs(x - 170) / 260), v = 92 + rn() * 120, b = (rn() - 0.5) * 110; g.strokeStyle = `rgb(${v * 0.95 | 0},${v | 0},${v * 0.6 | 0})`; g.lineWidth = 2.4 + rn() * 2.6; g.beginPath(); g.moveTo(x, 340); g.quadraticCurveTo(x, 340 - h * 0.6, x + b, 340 - h); g.stroke(); if (i % 11 === 0) { g.fillStyle = `rgb(${v * 1.05 | 0},${v * 0.95 | 0},${v * 0.6 | 0})`; g.beginPath(); g.ellipse(x + b, 340 - h, 3.4, 12, b / 160, 0, 6.3); g.fill(); } } });
  cell('bark', () => { g.fillStyle = '#8d8d8d'; g.fillRect(0, 0, 340, 340); for (let i = 0; i < 260; i++) { const v = 60 + rn() * 130 | 0; g.fillStyle = `rgba(${v},${v},${v},.5)`; g.fillRect(rn() * 340, rn() * 340, 2 + rn() * 9, 20 + rn() * 120); } });
  // give see-through pixels the colour of the plant, so small sizes get no dark rim
  const im = g.getImageData(0, 0, W, H), d = im.data;
  for (let cy = 0; cy < 2; cy++) for (let cx = 0; cx < 3; cx++) { let r = 0, gr = 0, b = 0, m = 0; const x0 = cx * n, y0 = cy * n; for (let y = y0; y < y0 + n; y += 3) for (let x = x0; x < x0 + n; x += 3) { const i = (y * W + x) * 4; if (d[i + 3] > 128) { r += d[i]; gr += d[i + 1]; b += d[i + 2]; m++; } } r /= m; gr /= m; b /= m; for (let y = y0; y < y0 + n; y++) for (let x = x0; x < x0 + n; x++) { const i = (y * W + x) * 4; if (d[i + 3] < 90) { d[i] = r; d[i + 1] = gr; d[i + 2] = b; } } }
  const t = new THREE.DataTexture(new Uint8Array(d.buffer), W, H); t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
  sheet = dress(new THREE.MeshStandardMaterial({ map: t, vertexColors: true, roughness: 0.8, side: THREE.DoubleSide, alphaTest: 0.4 }), {
    key: 'leaf', vert: `{float w=max(position.y,0.);vec2 o=vec2(0.);\n#ifdef USE_INSTANCING\no=instanceMatrix[3].xz;\n#endif\ntransformed.x+=sin(uT*1.3+o.x*.4+position.y*.6)*w*w*.0016+sin(uT*3.1+position.x*3.+o.y)*w*.004;}`,
    color: `{vec2 dx=dFdx(vMapUv)*${W}.,dy=dFdy(vMapUv)*${W}.;diffuseColor.a*=1.+max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))))*.3;}diffuseColor.rgb*=1.45;diffuseColor.rgb*=1.-.25*uWet;`,
    normal: 'normal=normalize(vNormal);', rough: 'roughnessFactor=mix(.82,.45,uWet);',
    light: 'outgoingLight+=diffuseColor.rgb*uSun*.10*pow(max(dot(normalize(vWp-cameraPosition),uDir),0.),3.);'
  });
  return sheet;
}
// cards that carry the leaves
export class Cards {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
  // a, b: root and tip; w: half width vector; nr: normal; c0, c1: colour at root and tip
  card(kind, a, b, w, nr, c0, c1, flip = false) {
    const [cx, cy] = CELL[kind], e = 0.004, u0 = cx / 3 + e, u1 = (cx + 1) / 3 - e, v0 = cy / 2 + e, v1 = (cy + 1) / 2 - e, up = kind === 'grass' || kind === 'bark' || kind === 'leaf', f = flip ? -1 : 1;
    const q = [[a, -f, 0], [a, f, 0], [b, f, 1], [a, -f, 0], [b, f, 1], [b, -f, 1]], g = Array.isArray(nr[0]);
    for (const [pt, s, t] of q) {
      this.p.push(pt[0] + w[0] * s, pt[1] + w[1] * s, pt[2] + w[2] * s); const k = g ? nr[t] : nr; this.n.push(k[0], k[1], k[2]); const c = t ? c1 : c0; this.c.push(c[0], c[1], c[2]);
      const S1 = (s * f + 1) / 2; if (up) this.u.push(u0 + (u1 - u0) * S1, v1 + (v0 - v1) * t); else this.u.push(u0 + (u1 - u0) * t, v0 + (v1 - v0) * S1);
    }
  }
  geometry() { const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', this.p, 3], ['normal', this.n, 3], ['color', this.c, 3], ['uv', this.u, 2]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.computeBoundingSphere(); return g; }
}

// ---------- the sky you see ----------
export function makeSky() {
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { ...U, cloud: V(Co('#fff')), cov: V(0.5), aur: V(0), star: V(0), sunK: V(1) },
    vertexShader: 'varying vec3 d;varying vec3 vViewPosition;void main(){d=position;vViewPosition=vec3(0.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec3 d,vViewPosition;uniform vec3 cloud;uniform float cov,aur,star,sunK;${PARS}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float dens(vec2 p){return texture2D(uNoi,p).r*.62+texture2D(uNoi,p*2.7+.3).g*.26+texture2D(uNoi,p*7.3+.7).r*.12;}
void main(){
  vec3 v=normalize(d);float e=v.y,q=max(dot(v,uDir),0.);
  vec3 c=mix(uLow,uTop,pow(clamp(e*1.25,0.,1.),.6));
  c+=uSun*(.20*pow(q,6.)+.5*pow(q,60.)+9.*smoothstep(.99955,.9998,q))*sunK;
  vec2 sv=vec2(atan(v.x,-v.z),e);
  if(star>.01){vec2 p=sv*vec2(150.,170.),i=floor(p);float r=h1(i),s=step(.965,r)*(1.-smoothstep(.02,.22,length(fract(p)-.5-(vec2(h1(i+3.),h1(i+7.))-.5)*.6)));c+=s*star*(.25+1.1*pow(h1(i+11.),5.))*(.75+.25*sin(uT*2.+r*400.))*smoothstep(.02,.3,e);}
  if(aur>.01){vec3 A=vec3(0.);for(int k=0;k<3;k++){float f=float(k),w=.13+f*.085+.06*sin(sv.x*2.1+f*1.7+uT*.07)+.035*sin(sv.x*5.3-uT*.11+f*2.),dy=e-w;
      float ray=texture2D(uNoi,vec2(sv.x*.55+f*.31,uT*.006+f*.2)).r*.65+texture2D(uNoi,vec2(sv.x*2.3+f*.17,uT*.013)).g*.5;ray=pow(ray,2.2)*1.9;
      float b=smoothstep(-.012,.03,dy)*exp(-max(dy,0.)*(7.5+f*2.5))*ray;A+=b*(1.-f*.22)*mix(vec3(.10,.95,.45),vec3(.42,.16,.62),smoothstep(.05,.42,dy));}c+=A*aur*.62;}
  float cl=0.;if(e>.005){vec2 p=v.xz/(e+.16)*.085+vec2(uT*.0011,uT*.0004);float n=dens(p),th=mix(.66,.26,cov),a=smoothstep(th,th+.20,n);
    float lit=clamp((n-dens(p+uDir.xz/(uDir.y+.35)*.022))*3.4+.52,0.,1.);
    vec3 cc=mix(cloud*mix(uLow,uTop,.6)*.62,cloud+uSun*.22*sunK,lit)+uSun*pow(q,10.)*.4*(1.-a)*sunK;cl=a*smoothstep(.005,.10,e)*.94;c=mix(c,cc,cl);}
  c=mix(uHaze+uSun*.16*pow(q,4.),c,smoothstep(-.02,.11,e)*mix(1.,.45,clamp(uHz.y*120.-.5,0.,1.)*(1.-smoothstep(.05,.4,e))));
  c+=(h1(gl_FragCoord.xy)-.5)*.006;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
  });
  const k = new THREE.Mesh(new THREE.SphereGeometry(300, 32, 20), m); k.renderOrder = -10; k.frustumCulled = false;
  return k;
}

// ---------- land and road ----------
export const land = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), {
  key: 'land', vpars: 'attribute vec4 mix4;varying vec4 vMx;', vert: 'vMx=mix4;', pars: 'varying vec4 vMx;',
  color: `vec2 q=vWp.xz;vec3 wn=normalize(vOn);vec3 m1=texture2D(uNoi,q*.011).rgb,m2=texture2D(uNoi,q*.07).rgb;
    vec4 g1=texture(uLay,vec3(q*.5,7.)),g2=texture(uLay,vec3(q.yx*.083,7.));float hgt=g1.r;
    vec3 c=diffuseColor.rgb*mix(1.,g1.g*2.,.85)*mix(1.,g2.g*2.,.7)*(.72+.56*m1.r)*mix(vec3(1.),vec3(1.16,1.02,.72),m2.g*.6);float ro=.95;
    if(vMx.z>.01){float rw=.5+.5*sin((q.x*.86+q.y*.5)*5.2+m2.r*1.5);c=mix(c,c*mix(vec3(.62,.60,.5),vec3(1.12),smoothstep(.25,.75,rw)),vMx.z*smoothstep(120.,30.,length(vWp-cameraPosition)));}
    if(vMx.y>.01){vec4 s=texture(uLay,vec3(q*.6,8.));float k=smoothstep(.25,.75,vMx.y+m2.r*.5-.25);c=mix(c,vec3(.43,.37,.27)*s.g*2.,k);hgt=mix(hgt,s.r,k);}
    float slope=1.-wn.y,rk=0.;if(vMx.w>.01){rk=smoothstep(.20,.42,slope+(m2.r-.5)*.22+(m1.g-.5)*.2)*vMx.w;vec2 rq=vec2(vWp.x+vWp.z*.6,vWp.y*1.1);vec3 m5=texture2D(uNoi,vec2(rq.x*.018,rq.y*.034+rq.x*.006)).rgb;vec4 r1=texture(uLay,vec3(rq*.045,10.)),r2=texture(uLay,vec3(rq*.21,10.));
      float crk=smoothstep(.07,.0,abs(m5.r-.5))+smoothstep(.05,.0,abs(m5.g-.47))*.7;vec3 rc=mix(vec3(.125,.13,.145),vec3(.21,.19,.17),smoothstep(.35,.65,m5.b))*(.35+r1.g*1.5)*(.45+r2.g*1.15)*(1.-.5*crk)*(.6+.8*m5.r);c=mix(c,rc,rk);hgt=mix(hgt,r2.r*.6+r1.r,rk);}
    float sn=0.;if(vMx.x>.005){vec4 s=texture(uLay,vec3(q*.16,9.));sn=smoothstep(.32,.62,vMx.x+(m2.r-.5)*.55+(hgt-.5)*.2)*(1.-rk*smoothstep(.40,.56,slope+(m2.g-.5)*.35+(texture2D(uNoi,vec2(vWp.x+vWp.z*.6,vWp.y*2.2)*.05).r-.5)*.75));c=mix(c,vec3(.64,.69,.76)*(.86+.14*s.g*2.)*(.93+.12*m1.r),sn);hgt=mix(hgt,s.r*.7,sn);ro=mix(ro,.62,sn);}
    diffuseColor.rgb=c*(1.-.28*uWet*(1.-sn));`,
  rough: 'roughnessFactor=mix(ro,.5,uWet*(1.-sn)*.6);occ=.35;',
  normal: SMALL ? 'normal=bend(normal,0.,dFdx(hgt),dFdy(hgt),.05);' : 'normal=bend(normal,0.,dFdx(hgt),dFdy(hgt),mix(.05,.09,sn)+rk*.5);'
});

export const road = dress(new THREE.MeshStandardMaterial({ roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), {
  key: 'road', vpars: 'attribute vec2 rs;varying vec2 vRs;', vert: 'vRs=rs;', pars: 'varying vec2 vRs;',
  color: `vec2 q=vWp.xz;float z=vWp.z-.1,az=abs(z),dst=length(vWp-cameraPosition);vec3 m1=texture2D(uNoi,q*.021).rgb,m2=texture2D(uNoi,q*.13).rgb,m3=texture2D(uNoi,q*.6).rgb;
    vec4 a1=texture(uLay,vec3(q*.75,6.)),a2=texture(uLay,vec3(q.yx*.27,6.));float hgt=a1.r;
    vec3 c=vec3(.085,.087,.092)*(.35+a1.g*1.35)*(.62+a2.g*.8)*(.72+.56*m1.r);float ro=.92;
    // two worn tracks in each lane, oil between them, a mended strip now and then
    float ln=abs(az-1.75),tr=exp(-pow((ln-.95)/.30,2.));c*=mix(1.,.70+.15*m2.r,tr);ro-=tr*.14;c*=1.-.28*exp(-pow(ln/.28,2.))*m2.g;
    float pt=step(.80,texture2D(uNoi,vec2(floor(q.x/11.)*.173,floor(z*.28)*.31)).r);c*=1.-.28*pt;
    float ck=smoothstep(.035,.0,abs(m1.b-.93+(m3.r-.5)*.05))*step(.45,m1.g);c*=1.-.6*ck*smoothstep(60.,15.,dst);hgt-=ck*.5;
    // painted lines, chipped
    float dash=step(fract(q.x/9.),.40),l=smoothstep(.085,.07,az)*dash+smoothstep(.085,.07,abs(az-3.45));float wear=smoothstep(.24,.50,a1.r*.45+m3.r*.5+.16-tr*.1);l*=mix(wear,.75,smoothstep(20.,70.,dst));
    c=mix(c,vec3(.66,.65,.60)*(.75+.35*m2.r),l*.92);ro=mix(ro,.6,l);
    // broken edge, gravel, earth
    vec4 gv=texture(uLay,vec3(q*.7,8.));float ed=smoothstep(3.72,3.95,az+(m3.r-.5)*.3+(m2.r-.5)*.4);c=mix(c,vec3(.23,.205,.165)*gv.g*1.9*(.7+.5*m2.g),ed);hgt=mix(hgt,gv.r*1.6,ed);ro=mix(ro,.98,ed);
    float sn=0.;if(vRs.x>.01){sn=smoothstep(.40,.74,vRs.x*(.42+.36*m2.r+.30*m1.g)+ed*.42-tr*.40*vRs.x+(m3.r-.5)*.28);c=mix(c,vec3(.74,.78,.84)*(.72+.3*m3.g+.1*m2.r),sn);hgt=mix(hgt,m3.r*1.4,sn);ro=mix(ro,.55,sn);}
    float wet=uWet*(1.-sn*.85),pud=wet*smoothstep(.46,.60,m1.r*.5+m2.r*.22+tr*.20+(m3.r-.5)*.10+uWet*.10-ed*.1);c*=1.-.52*wet;ro=mix(ro,.36,wet*(1.-ed*.6));ro=mix(ro,.09,pud);hgt=mix(hgt,.5,pud);occ=1.-.5*(1.-wet);diffuseColor.rgb=c;`,
  rough: 'roughnessFactor=ro;', normal: `normal=bend(normal,0.,dFdx(hgt),dFdy(hgt),.011);{vec2 rp=(texture2D(uNoi,q*1.7+vec2(uT*.5,-uT*.4)).rg+texture2D(uNoi,q.yx*2.9-vec2(uT*.6,uT*.3)).gr-1.)*step(.75,uWet)*pud*(1.-ed)*smoothstep(45.,12.,dst);normal=normalize(normal+(viewMatrix*vec4(rp.x,0.,rp.y,0.)).xyz*.05);}`,
  light: `if(uMirK>.01&&wet>.05){vec3 V0=normalize(cameraPosition-vWp);vec3 wn=inverseTransformDirection(normal,viewMatrix);vec4 mp=uMirM*vec4(vWp+vec3(wn.x,0.,wn.z)*.7,1.);vec2 uv=mp.xy/mp.w;float sp=mix(.045,.004,pud/max(wet,.01));vec4 r=vec4(0.);
      for(int i=0;i<5;i++){float t=(float(i)-2.)*.5;r+=texture2D(uMir,uv+vec2(t*sp*.25,(t+(m3.g-.5)*.6)*sp));}r*=.2;{r.rgb=pow(max(r.rgb/max(r.a,.001),0.),vec3(2.2));r.rgb=r.rgb/max(vec3(.12),1.15-r.rgb)*r.a;}float fr=.02+.98*pow(1.-max(dot(V0,wn),0.),5.);fr=mix(fr*.9+.05,fr*1.3+.14,pud/max(wet,.01));
      outgoingLight=mix(outgoingLight,r.rgb/max(r.a,.001),r.a*clamp(fr*2.+.10,0.,.85)*wet*uMirK);outgoingLight+=r.rgb*.10*wet*uMirK;}`
});

// ---------- water ----------
export function makeWaterMat(mobile) {
  const m = dress(new THREE.MeshStandardMaterial({ color: '#0d3a44', roughness: 0.09 }), {
    key: 'sea', vpars: 'uniform float wa;', vert: `{vec4 wp0=modelMatrix*vec4(position,1.);transformed.y+=wa*(sin(wp0.x*.21+uT*1.1)+sin(wp0.z*.33-uT*.8+wp0.x*.12)*.8+sin((wp0.x-wp0.z)*.62+uT*1.7)*.35);}`,
    pars: 'uniform float wa;uniform vec3 deep,foam;uniform float ship;',
    color: `vec2 q=vWp.xz;float dst=length(vWp-cameraPosition);vec3 w1=texture(uLay,vec3(q*.045+vec2(uT*.010,uT*.006),14.)).rgb,w2=texture(uLay,vec3(q.yx*.13+vec2(-uT*.020,uT*.013),14.)).rgb,w3=texture(uLay,vec3(q*.41+vec2(uT*.05,-uT*.03),14.)).rgb;
      vec2 sl=(w1.xy-.5)*1.1+(w2.xy-.5)*.9+(w3.xy-.5)*.55*smoothstep(90.,10.,dst);sl*=.42+wa*.9;vec3 wn=normalize(vec3(-sl.x,1.,-sl.y));
      diffuseColor.rgb=deep*(.7+.6*w1.z);float crest=smoothstep(.74,.92,w1.z*.6+w2.z*.45)*smoothstep(.3,.6,wa);diffuseColor.rgb=mix(diffuseColor.rgb,foam,crest*.5*w3.z);`,
    rough: 'roughnessFactor=mix(.07,.30,smoothstep(20.,160.,dst));', normal: 'normal=normalize((viewMatrix*vec4(wn,0.)).xyz);',
    light: `if(uMirK>.01){vec4 mp=uMirM*vec4(vWp.x+wn.x*7.,vWp.y,vWp.z+wn.z*7.,1.);vec4 r=texture2D(uMir,mp.xy/mp.w)*.5+texture2D(uMir,mp.xy/mp.w+vec2(0.,.012))*.5;{r.rgb=pow(max(r.rgb/max(r.a,.001),0.),vec3(2.2));r.rgb=r.rgb/max(vec3(.12),1.15-r.rgb)*r.a;}float fr=.03+.97*pow(1.-max(dot(normalize(cameraPosition-vWp),wn),0.),4.);outgoingLight=mix(outgoingLight,r.rgb/max(r.a,.001),r.a*clamp(fr*1.3,0.,.8)*uMirK);}`
  });
  m.userData.u = { wa: V(0.3), deep: V(Co('#0d3a44')), foam: V(Co('#dfe9ea')), ship: V(0) };
  return m;
}

// a scene on its own (footer, planner, fleet) sets its light here before each drawing
export function light(o) {
  for (const k of ['uTop', 'uLow', 'uGnd', 'uSun', 'uHaze']) if (o[k]) U[k].value.copy(o[k]);
  if (o.uDir) U.uDir.value.copy(o.uDir).normalize();
  U.uHz.value.set(o.hazeK ?? 0, o.haze ?? 0.01); U.uAmb.value = o.amb ?? 1; U.uWet.value = o.wet ?? 0; U.uGlow.value = o.glow ?? 1; U.uT.value = o.t ?? 0; U.uMirK.value = o.mirK ?? 0; U.uMir.value = null;
}
