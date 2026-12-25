// The runner: a person in a tee and joggers, posed by joint angles, lit like the rest of the room.
// A single WebGL renderer draws every stage on the page; each stage is an ordinary canvas it copies into.
import * as THREE from '../vendor/three.min.js';
import { NAMES, CYCLES, TRACKS } from './motion.js';
import { PARENT, BONES } from './bones.js';

const RAD = Math.PI / 180;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const smooth = (t) => t * t * (3 - 2 * t);

/* ---------- ink ---------- */
const shared = { uDot: { value: 5 }, uDpr: { value: 1 } };
const VERT = `varying vec3 vN;varying vec3 vP;varying vec3 vC;attribute vec3 tint;void main(){vec4 q=vec4(position,1.);vec3 m=normal;vC=vec3(1.);
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;vC=tint;
#endif
vN=normalize(mat3(modelMatrix)*m);vec4 w=modelMatrix*q;vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const FRAG = `precision highp float;varying vec3 vN;varying vec3 vP;varying vec3 vC;uniform vec3 uCol;uniform vec3 uInk;uniform float uTone,uGhost,uDot,uDpr;
void main(){vec3 n=normalize(vN);float l=dot(n,normalize(vec3(-.45,.8,.55)))*.5+.5;
 vec2 p=mat2(.7071,.7071,-.7071,.7071)*gl_FragCoord.xy/(uDot*uDpr);vec2 c=fract(p)-.5;float d=length(c);
 float shade=clamp(1.-l*1.25+uTone,0.,1.);float r=shade*.78;float w=.5/(uDot*uDpr);
 float k=1.-smoothstep(r-w,r+w,d);if(shade<.06)k=0.;
 vec3 col=mix(uCol*vC,uInk,k);if(uGhost>0.){vec2 g=floor(gl_FragCoord.xy/(uDpr*1.5));float h=fract(sin(dot(mod(g,64.),vec2(12.9898,78.233)))*43758.5453);if(h<uGhost)discard;}
 gl_FragColor=vec4(col,1.);}`;
const HULLV = `uniform float uW;void main(){vec4 q=vec4(position,1.);vec3 m=normal;
#ifdef USE_INSTANCING
q=instanceMatrix*q;m=mat3(instanceMatrix)*m;
#endif
vec4 w=modelMatrix*q;vec3 n=normalize(mat3(modelMatrix)*m);w.xyz+=n*uW;vec4 c=projectionMatrix*viewMatrix*w;c.z+=.35;gl_Position=c;}`;
const HULLF = `precision mediump float;uniform vec3 uLine;uniform float uGhost;void main(){if(uGhost>.5)discard;gl_FragColor=vec4(uLine,1.);}`;
const col = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
export function ink(hex, inkHex, tone = 0) { return new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { ...shared, uCol: { value: col(hex) }, uInk: { value: col(inkHex) }, uTone: { value: tone }, uGhost: { value: 0 } } }); }
export function hull(hex, w) { return new THREE.ShaderMaterial({ vertexShader: HULLV, fragmentShader: HULLF, side: THREE.BackSide, uniforms: { uLine: { value: col(hex) }, uW: { value: w }, uGhost: { value: 0 } } }); }

/* ---------- the people: one file each, made in Blender (MakeHuman, CC0) ---------- */
const DIR = new URL('../model/', import.meta.url).href, texLoader = new THREE.TextureLoader();
const tex = (n, wait) => { let ok; wait.push(new Promise((r) => { ok = r; })); const t = texLoader.load(DIR + n + '.webp', ok, undefined, ok); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t; };
const people = {};
/** Loads a person once. Everybody who asks gets the same promise. */
export function person(who = 'woman') {
  return people[who] ||= fetch(DIR + who + '.bin').then((r) => { if (!r.ok) throw new Error(who); return r.arrayBuffer(); }).then((b) => {
    const n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o = 4 + n, K = 2.2 / 32767; H.geo = {}; const wait = [];
    for (const p of H.parts) {
      const g = new THREE.BufferGeometry(), v = p.v, spot = (at) => { const a = new Int16Array(b.slice(o + at, o + at + v * 6)), f = new Float32Array(v * 3); for (let i = 0; i < f.length; i++) f[i] = a[i] * K; return new THREE.BufferAttribute(f, 3); };
      g.setAttribute('position', spot(p.pos)); g.setAttribute('young', p.kid !== undefined ? spot(p.kid) : g.attributes.position); if (p.scalp !== undefined) g.setAttribute('scalp', new THREE.BufferAttribute(new Uint8Array(b.slice(o + p.scalp, o + p.scalp + v)), 1, true));
      g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(b.slice(o + p.uv, o + p.uv + v * 4)), 2, true)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(b.slice(o + p.nor, o + p.nor + v * 4)), 4, true));
      g.setAttribute('occ', new THREE.BufferAttribute(new Uint8Array(b.slice(o + p.ao, o + p.ao + v)), 1, true)); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(b.slice(o + p.si, o + p.si + v * 4)), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(b.slice(o + p.sw, o + p.sw + v * 4)), 4, true));
      g.setIndex(new THREE.BufferAttribute(new Uint16Array(b.slice(o + p.idx, o + p.idx + p.i * 2)), 1)); H.geo[p.n] = g;
    }
    H.maps = { skin: tex(who + '-skin', wait), hair: tex(who + '-hair', wait), shoes: tex('shoes', wait), tee: tex(who + '-tee', wait), legs: tex(who + '-legs', wait) }; return Promise.all(wait).then(() => H);
  });
}
const BV = `#include <common>
#include <skinning_pars_vertex>
attribute float occ,scalp;attribute vec3 young;uniform float uKid;uniform vec4 uFit;varying vec3 vN,vP,vL;varying vec2 vT;varying float vO,vS;void main(){
#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
vec3 transformed=mix((position-vec3(0.,uFit.y,0.))*uFit.x,(young-vec3(0.,uFit.w,0.))*uFit.z,uKid);vL=transformed;vS=scalp;
#include <skinning_vertex>
vO=occ;vT=uv;vN=normalize(mat3(modelMatrix)*objectNormal);vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const SUN = new THREE.Vector3(-.5, .74, .52).normalize(), light = { uShade: { value: null }, uSunM: { value: new THREE.Matrix4() }, uSh: { value: 0 } };
const BF = `precision highp float;varying vec3 vN,vP,vL;varying vec2 vT;varying float vO,vS;uniform vec3 uCol,uHair,uSun;uniform float uGhost,uDpr,uGrey,uSh,uCut;uniform sampler2D uMap,uShade;uniform mat4 uSunM;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
// soft light of a photographed studio (Poly Haven, CC0), stored as nine numbers
vec3 shL(vec3 n){return vec3(0.2878,0.2805,0.2812)*.282095+vec3(0.0393,0.0421,0.0455)*(.488603*n.y)+vec3(0.0278,0.029,0.0287)*(.488603*n.z)+vec3(-0.0202,-0.0241,-0.0273)*(.488603*n.x)+vec3(-0.0399,-0.0402,-0.0417)*(1.092548*n.x*n.y)+vec3(-0.0205,-0.021,-0.0228)*(1.092548*n.y*n.z)+vec3(-0.0008,-0.0022,-0.0036)*(.315392*(3.*n.z*n.z-1.))+vec3(0.0064,0.0091,0.012)*(1.092548*n.x*n.z)+vec3(0.0003,-0.0001,-0.0004)*(.546274*(n.x*n.x-n.y*n.y));}
vec3 lin(vec3 c){return c*c*(c*.305306+.682171)+c*.012523;}
// creases baked from the settled cloth
vec3 relief(vec3 n,vec3 m,float k){vec3 a=dFdx(vP),b=dFdy(vP);vec2 u=dFdx(vT),v=dFdy(vT);vec3 p=cross(b,n),q=cross(n,a);vec3 T=p*u.x+q*v.x,B=p*u.y+q*v.y;float s=inversesqrt(max(max(dot(T,T),dot(B,B)),1e-20));m=m*2.-1.;m.xy*=k;return normalize(T*s*m.x+B*s*m.y+n*m.z);}
float sunlit(vec3 n){if(uSh<.5)return 1.;vec4 q=uSunM*vec4(vP+n*.012,1.);vec3 p=q.xyz*.5+.5;if(p.x<0.||p.y<0.||p.x>1.||p.y>1.)return 1.;float s=0.,j=h3(vec3(gl_FragCoord.xy,3.))*6.283;for(int i=0;i<TAPS;i++){float a=j+float(i)*2.4,r=sqrt((float(i)+.5)/float(TAPS))*.0065;s+=step(p.z-.004,texture2D(uShade,p.xy+vec2(cos(a),sin(a))*r).r);}return s/float(TAPS);}
void main(){
 if(uGhost>0.){vec2 g=floor(gl_FragCoord.xy/(uDpr*1.5));if(fract(sin(dot(mod(g,64.),vec2(12.9898,78.233)))*43758.5453)<uGhost)discard;}
 vec3 N=normalize(vN);if(!gl_FrontFacing)N=-N;vec3 a;float ro=.8,sp=.04,sss=0.,sheen=0.,al=1.;
#if KIND==0
 vec4 t=texture2D(uMap,vT);vec3 hc=mix(uHair,vec3(.3,.295,.285),uGrey);vec3 q=lin(t.rgb)/MEAN;q=min(q,1.12+(q-1.12)*.22);a=uCol*pow(q,vec3(.62));a=mix(a,vec3(dot(a,vec3(.3,.6,.1))),.12); // palms and lips keep their own shade, a little calmer
 a=min(a,vec3(.75));a=mix(a,hc*.9,vS*.9);ro=mix(.47,.62,vS);sss=1.-vS;sp=.035;
#elif KIND==1
 vec3 m=texture2D(uMap,vT).rgb;N=relief(N,m,1.35);float w=n3(vL*vec3(620.,420.,620.)),f=n3(vL*38.);a=uCol*(.90+.10*w+.10*f);ro=.92;sheen=.22;
#elif KIND==2
 vec3 m=texture2D(uMap,vT).rgb;N=relief(N,m,1.25);float w=n3(vL*vec3(480.,300.,480.)),f=n3(vL*26.);a=uCol*(.91+.10*w+.08*f);ro=.95;sheen=.16;
#elif KIND==3
 vec3 t=texture2D(uMap,vT).rgb;bool eye=vT.x<.12&&vT.y>.88;a=lin(t)*(eye?vec3(.8):uCol);ro=eye?.08:.7;
#else
 vec4 t=texture2D(uMap,vT);al=t.a;if(al<.32||(uCut>.5&&vT.y>.245))discard;float g=dot(lin(t.rgb),vec3(.33));a=uHair*(.45+4.6*g);a=mix(a,vec3(.36,.355,.345)*(.42+1.7*g),uGrey);ro=.42;
#endif
 vec3 V=vec3(0,0,1),L=uSun,H=normalize(L+V);float nl=dot(N,L),sh=sunlit(normalize(vN));
 float dif=sss>0.?clamp((nl+.25)/1.25,0.,1.):max(nl,0.);vec3 sc=mix(vec3(1),vec3(1.,.55,.42),sss*.5*smoothstep(.0,.6,1.-abs(nl+.08))*(1.-max(nl,0.)));
 float r2=ro*ro,nh=max(dot(N,H),0.),D=r2*r2/(3.1416*pow(nh*nh*(r2*r2-1.)+1.,2.)),fr=.04+.96*pow(1.-max(dot(H,V),0.),5.);float spc=D*fr*max(nl,0.)*.25*sp/.04;
#if KIND==4
 vec3 T=normalize(cross(N,vec3(0,0,1))+vec3(0,.2,0));float th=dot(T,H);spc=(.05*pow(sqrt(max(0.,1.-th*th)),60.)+.03*pow(sqrt(max(0.,1.-pow(dot(T,normalize(L+V*.4)),2.))),16.))*(.5+2.*a.r);
#endif
 float rim=pow(1.-max(dot(N,V),0.),2.5),oc=vO*mix(.72,1.,vO);
 vec3 amb=shL(N)*3.9*vec3(.92,1.02,1.04)+vec3(.05,.10,.10)*max(-N.y,0.); // tiles throw a little green back up
 vec3 c=a*(dif*sc*vec3(1.55,1.48,1.38)*sh*mix(.75,1.,oc)+amb*oc)+spc*vec3(1.5,1.45,1.35)*oc*sh+a*sheen*rim*oc;
 c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const linear = (h) => { const v = col(h), f = (x) => (x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return new THREE.Vector3(f(v.x), f(v.y), f(v.z)); };
const KIND = { skin: 0, tee: 1, legs: 2, shoes: 3, hair: 4 }, SMALL = typeof innerWidth === 'number' && innerWidth < 760;
export function cloth(part, map, tint, hair, who) { const m = new THREE.ShaderMaterial({ vertexShader: BV, fragmentShader: BF, side: part === 'skin' || part === 'shoes' ? THREE.FrontSide : THREE.DoubleSide, defines: { KIND: KIND[part], TAPS: SMALL ? 5 : 9, MEAN: who === 'man' ? 'vec3(.1095,.0437,.0232)' : 'vec3(.1413,.0437,.0242)' }, uniforms: { ...light, uDpr: shared.uDpr, uSun: { value: SUN }, uMap: { value: map }, uCol: { value: tint }, uHair: { value: hair }, uGrey: { value: 0 }, uCut: { value: 0 }, uKid: { value: 0 }, uFit: { value: new THREE.Vector4(1, 0, 1, 0) }, uGhost: { value: 0 } } }); return m; }
/* The sun's view of whoever is on the stage, drawn small before each picture, so an arm darkens the shirt behind it. */
const sunCam = new THREE.OrthographicCamera(-1.25, 1.25, 1.25, -1.25, .1, 9), sunMat = new THREE.ShaderMaterial({ vertexShader: BV, fragmentShader: 'void main(){gl_FragColor=vec4(1.);}', side: THREE.DoubleSide, colorWrite: false, uniforms: { uKid: { value: 0 }, uFit: { value: new THREE.Vector4(1, 0, 1, 0) } } }), sunRT = new Map(), _c = new THREE.Vector3();
export function sunPass(r, scene, figs) {
  const f = figs.find((q) => q.root.visible && q.live); if (!f) { light.uSh.value = 0; return; } let rt = sunRT.get(r); const S = SMALL ? 320 : 512; if (!rt) { rt = new THREE.WebGLRenderTarget(S, S, { depthTexture: new THREE.DepthTexture(S, S) }); rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.NearestFilter; sunRT.set(r, rt); }
  _c.setFromMatrixPosition(f.sp.matrixWorld); sunCam.position.copy(_c).addScaledVector(SUN, 4); sunCam.lookAt(_c); sunCam.updateMatrixWorld(true); light.uSunM.value.multiplyMatrices(sunCam.projectionMatrix, sunCam.matrixWorldInverse); light.uShade.value = null; light.uSh.value = 0; sunMat.uniforms.uKid.value = f.kid.value; sunMat.uniforms.uFit.value.copy(f.M.skin.uniforms.uFit.value);
  const hid = []; scene.children.forEach((o) => { if (o.visible && o !== f.root) { hid.push(o); o.visible = false; } }); const hair = f.mesh.hair; hair.visible = false; const old = scene.overrideMaterial, auto = r.autoClear; scene.overrideMaterial = sunMat; r.setRenderTarget(rt); r.setScissorTest(false); r.clear(); r.render(scene, sunCam); r.setRenderTarget(null); scene.overrideMaterial = old; hair.visible = true; hid.forEach((o) => { o.visible = true; });
  light.uShade.value = rt.depthTexture; light.uSh.value = 1;
}

/* ---------- poses: degrees. N is the near side, F the far side ---------- */
const BASE = { lean: 0, spine: 0, head: 0, aN: 0, eN: 10, aF: 0, eF: 10, hN: 0, kN: 0, hF: 0, kF: 0, fN: 0, fF: 0, out: 6, yaw: 22, lift: 0, grip: 0, tw: 12, wr: 0 };
for (const n of NAMES) BASE[n] ??= 0; // turns and side leans, which the recordings have and the plain poses leave at rest
const pose = (o) => ({ ...BASE, ...o });
export const POSES = {
  stand: pose({ spine: 2, aN: -4, eN: 14, aF: 8, eF: 18, hN: 5, kN: 5, hF: -5, kF: 4, out: 10 }),
  crouch: pose({ lean: 34, spine: 26, head: -28, aN: 62, eN: 22, aF: 48, eF: 30, hN: 112, kN: 128, hF: 104, kF: 122, fN: 16, fF: 18 }),
  soft: pose({ lean: 24, spine: 18, head: -18, aN: 46, eN: 24, aF: 30, eF: 34, hN: 74, kN: 92, hF: 66, kF: 86, fN: 14, fF: 16 }),
  push: pose({ lean: 22, spine: 4, head: -10, aN: 120, eN: 30, aF: -40, eF: 40, hN: -22, kN: 10, hF: 84, kF: 86, fN: -42 }),
  push2: pose({ lean: 14, spine: 0, head: -8, aN: 148, eN: 8, aF: 140, eF: 12, hN: -8, kN: 8, hF: -14, kF: 10, fN: -46, fF: -46 }),
  fly: pose({ lean: 12, spine: 8, head: -8, aN: 92, eN: 18, aF: -50, eF: 20, hN: -24, kN: 46, hF: 82, kF: 40, fN: -20 }),
  tuck: pose({ lean: 16, spine: 30, head: -12, aN: 88, eN: 22, aF: 76, eF: 30, hN: 108, kN: 104, hF: 100, kF: 100, fN: -12, fF: -12 }),
  reach: pose({ lean: 4, spine: 12, head: 6, aN: 100, eN: 14, aF: 88, eF: 18, hN: 52, kN: 26, hF: 44, kF: 28, fN: 4, fF: 4, out: 18 }),
  dive: pose({ tw: 70, wr: 45, lean: 58, spine: -4, head: -44, aN: 138, eN: 10, aF: 128, eF: 14, hN: -8, kN: 22, hF: -18, kF: 34, fN: -40, fF: -40 }),
  plant: pose({ tw: 80, wr: 74, lean: 66, spine: 16, head: -46, aN: 74, eN: 6, aF: 66, eF: 8, hN: 118, kN: 122, hF: 112, kF: 124, fN: -24, fF: -24 }),
  shoot: pose({ lean: 12, spine: 22, head: -8, aN: -26, eN: 8, aF: -34, eF: 10, hN: 102, kN: 62, hF: 96, kF: 66 }),
  speed: pose({ tw: 60, wr: 55, lean: 50, spine: -4, head: -30, aN: 70, eN: 4, aF: -44, eF: 40, hN: 96, kN: 26, hF: 70, kF: 18, fN: -20, fF: -20, yaw: 46 }),
  ball: pose({ grip: 30, lean: 40, spine: 56, head: 46, aN: 96, eN: 84, aF: 88, eF: 92, hN: 128, kN: 130, hF: 122, kF: 132, fN: -8, fF: -8 }),
  hang: pose({ tw: 80, grip: 78, lean: 0, spine: 0, head: -14, aN: 174, eN: 6, aF: 168, eF: 8, hN: 4, kN: 8, hF: -4, kF: 12, fN: -24, fF: -24 }),
  swingF: pose({ tw: 80, grip: 78, lean: -44, spine: 18, head: 16, aN: 160, eN: 4, aF: 156, eF: 6, hN: 62, kN: 18, hF: 54, kF: 24, fN: -20, fF: -20 }),
  swingB: pose({ tw: 80, grip: 78, lean: 46, spine: -12, head: -32, aN: 178, eN: 4, aF: 172, eF: 6, hN: -26, kN: 30, hF: -32, kF: 40, fN: -30, fF: -30 }),
  cat: pose({ tw: 76, grip: 62, lean: -4, spine: 20, head: -22, aN: 142, eN: 28, aF: 136, eF: 34, hN: 106, kN: 88, hF: 78, kF: 72, fN: -6, fF: -14 }),
  mantle: pose({ tw: 75, wr: 78, lean: 44, spine: 18, head: -34, aN: 10, eN: 78, aF: 4, eF: 84, hN: 40, kN: 78, hF: 8, kF: 44, fN: -30, fF: -30 }),
  wallA: pose({ lean: -20, spine: 6, head: -10, aN: 120, eN: 50, aF: -30, eF: 50, hN: 98, kN: 64, hF: -2, kF: 20, fN: 24, fF: -30 }),
  wallB: pose({ lean: -8, spine: -4, head: -18, aN: 40, eN: 50, aF: 156, eF: 16, hN: 8, kN: 10, hF: 84, kF: 74, fN: -30, fF: 16 }),
  sit: pose({ lean: -10, spine: 14, head: 4, aN: -20, eN: 4, aF: -26, eF: 6, hN: 84, kN: 78, hF: 80, kF: 92, fN: -14, fF: -18 }),
  hand: pose({ tw: 88, wr: 82, lean: 180, spine: -6, head: -24, aN: 178, eN: 2, aF: 172, eF: 4, hN: -6, kN: 6, hF: 14, kF: 26, fN: -30, fF: -30 }),
  wave: pose({ tw: 60, spine: -2, aN: 168, eN: 20, aF: 4, eF: 16, hN: 5, kN: 4, hF: -6, kF: 5, out: 14, yaw: 50 }),
  flat: pose({ lean: -88, spine: 4, head: 10, aN: 96, eN: 10, aF: 70, eF: 20, hN: 24, kN: 30, hF: 8, kF: 12, out: 34 }),
};
const KEYS = Object.keys(BASE);
export const blend = (a, b, t, out = {}) => { for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t; return out; };
/* ---------- pace ---------- */
/** How much of a run a speed is (metres a second): 0 standing, .32 a walk, .66 a jog, 1 a run. */
export const pace = (v) => (v < 1.31 ? .32 * v / 1.31 : v < 3 ? mix(.32, .66, (v - 1.31) / 1.69) : clamp(mix(.66, 1, (v - 3) / 1.6)));
/** Turns of the legs, in radians, for one metre at that speed: longer strides when faster, so the feet do not slide. */
export const step = (v) => Math.PI * 2 / (v < 1.31 ? 1.46 * Math.sqrt(Math.max(.16, v / 1.31)) : v < 4.26 ? mix(1.46, 2.77, (v - 1.31) / 2.95) : 2.77 * Math.sqrt(v / 4.26));
const FRAME = {};
for (const n of ['walk', 'jog', 'run']) FRAME[n] = CYCLES[n].f.map((r) => { const o = {}; NAMES.forEach((k, i) => { o[k] = r[i]; }); return o; });
const TRACK = {}; for (const n in TRACKS) TRACK[n] = TRACKS[n].map((r) => { const o = pose({ out: 0, yaw: 16 }); NAMES.forEach((k, i) => { o[k] = r[i]; }); return o; });
{ const [, , , a, b, c] = TRACK.roll; for (const k of ['lean', 'pr', 'pt']) b[k] = (a[k] + c[k]) / 2; } // one frame lies sideways, where these three angles flip over
const cyc = (n, u, k) => { const F = FRAME[n], t = (u - Math.floor(u)) * F.length, i = Math.floor(t) % F.length, f = t - Math.floor(t), a = F[(i + F.length - 1) % F.length][k], b = F[i][k], c = F[(i + 1) % F.length][k], d = F[(i + 2) % F.length][k]; return b + .5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
/** Walking and running, sampled from recordings of real people. One turn of phase is two steps. */
export function gait(phase, amt, out = {}) {
  if (amt <= 0) return blend(POSES.stand, POSES.stand, 0, out); const u = phase / (Math.PI * 2);
  const [a, b, t] = amt < .32 ? ['walk', 'walk', 0] : amt < .66 ? ['walk', 'jog', smooth((amt - .32) / .34)] : ['jog', 'run', smooth(clamp((amt - .66) / .34))], s = smooth(clamp(amt / .22));
  for (const k of KEYS) { let v = BASE[k]; if (k in FRAME.walk[0]) v = t < 1 ? cyc(a, u, k) : 0; if (t > 0 && k in FRAME.walk[0]) v = mix(v, cyc(b, u, k), t); if (k === 'out') v = 0; if (k === 'yaw') v = 16; if (k === 'grip') v = 26 * amt; if (k === 'tw') v = 22; out[k] = mix(POSES.stand[k], v, s); } return out;
}
/** A recorded movement at u, 0 to 1. */
export function take(name, u, out = {}) { const T = TRACK[name], t = clamp(u) * (T.length - 1), i = Math.min(T.length - 2, Math.floor(t)); return blend(T[i], T[i + 1], t - i, out); }
/** Plays [[time, poseName], ...] at u. */
export function keys(list, u, out = {}) {
  let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++;
  const [a, pa] = list[i], [b, pb] = list[i + 1]; const t = clamp((u - a) / (b - a || 1));
  return blend(typeof pa === 'string' ? POSES[pa] : pa, typeof pb === 'string' ? POSES[pb] : pb, smooth(t), out);
}

/* ---------- the figure ---------- */
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion(), _m = new THREE.Matrix4(), _x = new THREE.Vector3(), _y = new THREE.Vector3(), _z = new THREE.Vector3(), _e = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1);
const SKINNED = ['pel', 'sp1', 'sp2', 'sp3', 'neck', 'head', 'clavN', 'armN', 'foreN', 'handN', 'fingN', 'clavF', 'armF', 'foreF', 'handF', 'fingF', 'thighN', 'calfN', 'footN', 'ballN', 'thighF', 'calfF', 'footF', 'ballF', 'tail'];
const TINT = { '#0b0b0c': '#26272b', '#ffc72e': '#e2a92c', '#ff5233': '#e2492d', '#1e7482': '#1f6c7a' };
/** Hair wound into a knot: one rope of it, coiled up on itself. */
function bun(hair) {
  const pts = []; for (let i = 0; i <= 60; i++) { const u = i / 60, a = u * Math.PI * 2 * 2.6, r = mix(.030, .004, u * u * .6 + u * .4); pts.push(new THREE.Vector3(-.006 - .030 * u * (2 - u) , Math.cos(a) * r, Math.sin(a) * r)); }
  const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 110, .0165, 12), n = g.attributes.position.count; g.setAttribute('young', g.attributes.position); g.setAttribute('scalp', new THREE.BufferAttribute(new Float32Array(n), 1));
  const p = g.attributes.position, nr = g.attributes.normal, occ = new Float32Array(n); for (let i = 0; i < n; i++) occ[i] = clamp(.42 + .75 * clamp(-nr.getX(i) * .7 + .35) + Math.hypot(p.getY(i), p.getZ(i)) * 3.2, .3, 1); g.setAttribute('occ', new THREE.BufferAttribute(occ, 1));
  const c = document.createElement('canvas'); c.width = 256; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#4a4a4a'; x.fillRect(0, 0, 256, 128); for (let i = 0; i < 520; i++) { const v = 40 + Math.random() * 85 | 0, y = Math.random() * 128; x.strokeStyle = `rgba(${v},${v},${v},.55)`; x.lineWidth = .6 + Math.random(); x.beginPath(); x.moveTo(-5, y); x.lineTo(261, y + (Math.random() - .5) * 16); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1); const m = cloth('hair', t, hair, hair, 'woman'); m.uniforms.uFit.value.set(1, 0, 1, 0); return new THREE.Mesh(g, m);
}
export class Figure {
  constructor({ top = '#0b0b0c', legs = '#a9a8a3', skin = '#8a5a41', hair = 'tail', shoe = '#ffffff', who, hairColor = '#1a1411' } = {}) {
    const root = this.root = new THREE.Group(); root.fig = this; this.who = who || (hair === 'none' ? 'man' : 'woman'); if (!BONES[this.who]) this.who = 'woman'; this.style = hair;
    this.look = { top: linear(TINT[top.toLowerCase()] || top), legs: linear(TINT[legs.toLowerCase()] || legs), skin: linear(skin), shoe: linear(shoe), hair: linear(hairColor) };
    const B = this.B = {}; for (const n in PARENT) { const b = B[n] = new THREE.Bone(); (PARENT[n] ? B[PARENT[n]] : root).add(b); }
    this.pel = B.pel; this.sp = B.sp2; this.hd = B.head; this.crown = B.crown; this.back = B.back; this.seat = B.seat; this.L = {};
    for (const [s, z] of [['N', 1], ['F', -1]]) this.L[s] = { c: B['clav' + s], a: B['arm' + s], e: B['fore' + s], wrist: B['hand' + s], hand: B['palm' + s], fing: B['fing' + s], h: B['thigh' + s], k: B['calf' + s], f: B['foot' + s], ball: B['ball' + s], tip: B['tip' + s], heel: B['heel' + s], z };
    this.sk = new THREE.Skeleton(SKINNED.map((n) => B[n]), SKINNED.map(() => new THREE.Matrix4())); this.size = 1; this.face = 1; this.turn = 1; this.up = 0; this.mats = []; this.kid = { value: 0 }; this.gh = 0; this.mesh = {}; this.live = false; this.fit(0);
    this.loaded = person(this.who).then((H) => {
      const D = BONES[this.who], M = this.M = {};
      for (const n in H.geo) { const m = M[n] = cloth(n, H.maps[n], n === 'tee' ? this.look.top : n === 'shoes' ? this.look.shoe : this.look[n], this.look.hair, this.who); m.uniforms.uKid = this.kid; m.uniforms.uFit.value.set(D.k, D.lo, D.k2 || 1, D.lo2 || 0); m.uniforms.uGhost.value = this.gh; this.mats.push(m); const o = this.mesh[n] = new THREE.SkinnedMesh(H.geo[n], m); o.frustumCulled = false; root.add(o); o.bind(this.sk, new THREE.Matrix4()); }
      if (hair === 'bun') { const o = this.mesh.bun = bun(this.look.hair); this.mats.push(o.material); o.material.uniforms.uGhost.value = this.gh; o.position.copy(B.tail.position); o.position.x += .004; o.position.y += .004; o.rotation.set(0, 0, -.42); B.head.add(o); }
      if (hair === 'none') M.hair.uniforms.uCut.value = 1; this.grey(this.old || 0); this.live = true; root.updateMatrixWorld(true);
    });
  }
  ghost(v) { this.gh = v; for (const m of this.mats) m.uniforms.uGhost.value = v; }
  /** 0 is their own hair, 1 is grey. */
  grey(v) { this.old = v; if (this.M) { this.M.hair.uniforms.uGrey.value = v; this.M.skin.uniforms.uGrey.value = v; } }
  scale(s, kid = 0) { this.size = s; this.root.scale.setScalar(s); if (Math.abs(kid - this.kid.value) > .002 || (!kid && this.kid.value)) this.fit(kid); }
  /** Moves the joints between the grown-up and the child. */
  fit(kid) {
    this.kid.value = kid; const { b, c = b } = BONES[this.who], R = {}, at = (n) => { const p = b[n], q = c[n]; return { h: new THREE.Vector3(mix(p[0], q[0], kid), mix(p[1], q[1], kid), mix(p[2], q[2], kid)), q: new THREE.Quaternion(p[3], p[4], p[5], p[6]).slerp(_q.set(q[3], q[4], q[5], q[6]), kid) }; };
    for (const n in PARENT) { const r = R[n] = at(n), p = R[PARENT[n]]; if (p) this.B[n].position.copy(r.h).sub(p.h).applyQuaternion(_q.copy(p.q).invert()); else this.B[n].position.set(0, 0, 0); }
    SKINNED.forEach((n, i) => { this.sk.boneInverses[i].compose(R[n].h, R[n].q, ONE).invert(); }); this.pelY = R.pel.h.y;
  }
  /** An arm that goes above the shoulder takes the shoulder with it. */
  shrug(L, x, y, z) { const u = smooth(clamp((Math.abs(z) - .9) / 2.1)) + clamp(Math.abs(x) - 1, 0, 1) * .6, s = Math.sign(z || 1); L.c.rotation.set(-L.z * u * .5, L.z * u * .12 * s, 0); L.a.quaternion.setFromEuler(_e.set(x, y, z, 'ZXY')).premultiply(_q.copy(L.c.quaternion).invert()); }
  /** Sets every joint. Call place() next. */
  pose(p) {
    this.root.rotation.set(0, (1 - this.turn) * Math.PI / 2 - p.yaw * RAD * this.turn, 0); this.up = p.lift / 1000; const B = this.B;
    this.pel.rotation.set(p.pr * RAD, p.pt * RAD, -p.lean * RAD, 'ZXY');
    for (const [n, k] of [['sp1', .3], ['sp2', .36], ['sp3', .34]]) B[n].rotation.set(p.sr * RAD * k, p.st * RAD * k, -p.spine * RAD * k, 'ZXY');
    B.neck.rotation.set(p.hr * RAD * .45, p.ht * RAD * .45, -p.head * RAD * .5, 'ZXY'); B.head.rotation.set(p.hr * RAD * .55, p.ht * RAD * .55, -p.head * RAD * .5, 'ZXY');
    { const w = (((p.head + p.spine + p.lean + 120) % 360) + 360) % 360 - 120; B.tail.rotation.set(0, 0, (w < 0 ? -.3 * Math.sin(Math.min(90, -w) * RAD) : w < 90 ? 1.2 * Math.sin(w * RAD) : w < 200 ? 1.2 : mix(1.2, -.3, (w - 200) / 40)) - p.lift / 1000 * 7 - .06); } if (this.style === 'bun') B.tail.scale.setScalar(.05); else if (this.style === 'puff') B.tail.scale.set(1.12, .46, 1.12);
    for (const s of ['N', 'F']) {
      const L = this.L[s]; this.shrug(L, (p['ao' + s] - L.z * p.out) * RAD, p['at' + s] * RAD, p['a' + s] * RAD);
      L.e.rotation.set(0, L.z * p.tw * RAD, p['e' + s] * RAD, 'ZYX'); L.wrist.rotation.set(-L.z * p.wr * RAD, 0, 0); L.fing.rotation.set(L.z * (12 + p.grip) * RAD, 0, 0);
      L.h.rotation.set((p['ho' + s] - L.z * p.out * .4) * RAD, p['hw' + s] * RAD, p['h' + s] * RAD, 'ZXY'); L.k.rotation.set(0, 0, -p['k' + s] * RAD); const f = p['f' + s]; L.f.rotation.set(0, p['fw' + s] * RAD, f * RAD, 'ZYX'); L.ball.rotation.set(0, 0, clamp(-f - 16, 0, 34) * .7 * RAD);
    }
  }
  /** Puts the figure so that its lowest point (or its hands) sits at x, y. */
  place(x, y, by = 'low', lift = 0) {
    const r = this.root; r.position.set(x, 0, 0); r.updateMatrixWorld(true); let ref = 0;
    if (by === 'low') { ref = 1e9; for (const o of this.points()) { const w = _v.setFromMatrixPosition(o.matrixWorld).y; if (w < ref) ref = w; } ref -= this.up * this.size; }
    else if (by === 'hands') { const a = _v.setFromMatrixPosition(this.L.N.hand.matrixWorld); const ax = a.x, ay = a.y; const b = _v.setFromMatrixPosition(this.L.F.hand.matrixWorld); ref = (ay + b.y) / 2; r.position.x += x - (ax + b.x) / 2; }
    else if (by === 'seat') ref = _v.setFromMatrixPosition(this.seat.matrixWorld).y;
    r.position.y = y - ref + lift; r.updateMatrixWorld(true);
  }
  points() { return this._p ||= [this.L.N.tip, this.L.N.heel, this.L.F.tip, this.L.F.heel, this.L.N.hand, this.L.F.hand, this.crown, this.back, this.seat]; }
  at(o, v = new THREE.Vector3()) { return v.setFromMatrixPosition(o.matrixWorld); }
  /** Bends an arm or a leg so its end reaches a world point. */
  reach(kind, s, target, pole) {
    const L = this.L[s], arm = kind === 'arm', A = arm ? L.a : L.h, B = arm ? L.e : L.k, l1 = B.position.length(), l2 = arm ? L.wrist.position.length() + L.hand.position.length() : L.f.position.length();
    if (arm) { L.c.rotation.set(0, 0, 0); L.c.updateWorldMatrix(true, false); _v.copy(target).applyMatrix4(_m.copy(L.c.matrixWorld).invert()).sub(A.position).normalize(); L.c.rotation.set(-L.z * .55 * smooth(clamp((_v.y + .2) / 1.1)), 0, 0); L.wrist.rotation.set(0, 0, 0); }
    const par = A.parent; par.updateWorldMatrix(true, false); const p = target.clone().applyMatrix4(_m.copy(par.matrixWorld).invert()).sub(A.position), pl = pole.clone().applyQuaternion(par.getWorldQuaternion(_q).invert()).normalize();
    const d = clamp(p.length(), .08, l1 + l2 - .004), dir = p.normalize(), a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), bend = Math.PI - Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
    const side = pl.sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize(), up = dir.clone().multiplyScalar(Math.cos(a)).addScaledVector(side, Math.sin(a));
    _y.copy(up).negate(); _x.copy(side).multiplyScalar(arm ? -1 : 1); _x.addScaledVector(_y, -_x.dot(_y)).normalize(); _z.crossVectors(_x, _y); A.quaternion.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); B.rotation.set(0, arm ? B.rotation.y : 0, arm ? bend : -bend, 'ZYX'); A.updateMatrixWorld(true);
  }
}

/* ---------- stages ---------- */
let renderer = null, failed = false, RW = 0, RH = 0;
function gl() {
  if (renderer || failed) return renderer;
  try { const c = document.createElement('canvas'); renderer = new THREE.WebGLRenderer({ canvas: c, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setPixelRatio(1); renderer.setClearColor(0, 0); renderer.autoClear = false; renderer.debug.checkShaderErrors = false; }
  catch { failed = true; document.documentElement.classList.add('no-gl'); }
  return renderer;
}
export const hasGL = () => !!gl();
export const DPR = () => Math.min(devicePixelRatio || 1, innerWidth < 760 ? 1.5 : 1.75);
/* Shaders compile in the background (the browser does it off the page's thread). A stage draws nothing until its
   programs are ready, so the page never freezes for a compile; the stage is woken with a 'stage-ready' event. */
const STAGES = []; let warm = 0;
function warmUp() {
  if (warm) return; warm = setTimeout(function next() { const st = STAGES.find((s) => !s.prepping && !s.ownGL && !s.sync); if (!st) { warm = 0; return; } st.prep(); warm = setTimeout(next, 90); }, 300);
}
/** A canvas on the page. unit = CSS pixels for one metre. Origin: ox, oy in CSS pixels from its top left; y points up. */
export class Stage {
  constructor(canvas, { unit = 100, ox = 0, oy = 0, own = false } = {}) { this.c = canvas; this.ownGL = own; this.ctx = own ? null : canvas.getContext('2d'); STAGES.push(this); warmUp(); this.ready = false; this.unit = unit; this.ox = ox; this.oy = oy; this.scene = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(); this.cam.position.set(0, 0, 10); this.cam.near = .1; this.cam.far = 30; this.w = this.h = 0; this.passes = null; }
  size(w, h) { const d = this.d = DPR(); w = Math.round(w); h = Math.round(h); if (w === this.w && h === this.h && this.c.width === Math.round(w * d)) return; this.w = w; this.h = h; this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.c.style.width = w + 'px'; this.c.style.height = h + 'px'; }
  /** Draws the scene. passes: a function called before each repeat, returns false to stop. */
  draw(passes) {
    if (this.ownGL) return this.drawOwn(); const r = gl(); if (!r || !this.w) return; const W = this.c.width, H = this.c.height;
    if (!this.ready && !this.sync) { this.prep(r); this.ctx.clearRect(0, 0, W, H); return false; }
    if (W > RW || H > RH) { RW = Math.max(RW, W); RH = Math.max(RH, H); r.setSize(RW, RH, false); }
    const u = this.unit, c = this.cam; c.left = -this.ox / u; c.right = (this.w - this.ox) / u; c.top = this.oy / u; c.bottom = -(this.h - this.oy) / u; c.updateProjectionMatrix(); this.pre?.(r, W, H, RH); const sun = () => { sunPass(r, this.scene, this.figs); r.setViewport(0, RH - H, W, H); r.setScissor(0, RH - H, W, H); r.setScissorTest(true); };
    shared.uDpr.value = this.d; sun(); r.clear();
    if (passes) { for (let i = 0; passes(i) !== false; i++) { sun(); r.render(this.scene, c); r.clearDepth(); } } else r.render(this.scene, c);
    this.ctx.clearRect(0, 0, W, H); this.ctx.drawImage(r.domElement, 0, 0, W, H, 0, 0, W, H); if (this.cast) { const k = u * this.d; shade(this.ctx, k * this.cast[0], k * this.cast[1], this.cast[2]); }
  }
  /** A stage with a WebGL context of its own draws straight to its canvas: no copy into 2D, and its shadow is a CSS filter. */
  drawOwn() {
    if (!this.own) { if (!gl()) return; try { this.own = new THREE.WebGLRenderer({ canvas: this.c, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch { this.ownGL = false; this.ctx = this.c.getContext('2d'); return; } const r = this.own; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); r.setClearColor(0, 0); r.debug.checkShaderErrors = false; }
    const r = this.own, W = this.c.width, H = this.c.height; if (!this.w) return; if (!this.ready) { this.prep(r); return false; } if (r.getSize(_sz).x !== W || _sz.y !== H) { r.setSize(W, H, false); }
    const u = this.unit, c = this.cam; c.left = -this.ox / u; c.right = (this.w - this.ox) / u; c.top = this.oy / u; c.bottom = -(this.h - this.oy) / u; c.updateProjectionMatrix();
    shared.uDpr.value = this.d; sunPass(r, this.scene, this.figs); r.setScissorTest(false); r.setViewport(0, 0, W, H); r.render(this.scene, c);
    if (this.cast && this.shadowAt !== this.unit) { this.shadowAt = this.unit; const k = this.unit, [x, y, a] = this.cast; this.c.style.filter = `drop-shadow(${(k * x).toFixed(1)}px ${(k * y).toFixed(1)}px ${(8.1 / this.d).toFixed(1)}px rgba(4,34,43,${a}))`; }
  }
  /** Starts the background compile of every material in the scene, hidden objects included. */
  prep(r = this.own || gl()) {
    if (this.prepping || !r) return; this.prepping = true; const wait = this.figs.filter((f) => !f.live).map((f) => f.loaded); if (wait.length) { Promise.all(wait).catch(() => {}).then(() => { this.prepping = false; if (this.figs.some((f) => !f.live)) { this.prepping = this.ready = true; return; } this.prep(r); }); return; } const hid = []; this.scene.traverse((o) => { if (!o.visible) { hid.push(o); o.visible = true; } });
    let p; try { p = r.compileAsync(this.scene, this.cam); } catch { p = Promise.resolve(); } hid.forEach((o) => { o.visible = false; });
    p.catch(() => {}).then(() => { this.ready = true; dispatchEvent(new Event('stage-ready')); });
  }
  add(o) { this.scene.add(o); if (o.fig && this.ready && !o.fig.live) { this.ready = this.prepping = false; } return o; }
  get figs() { return this.scene.children.filter((o) => o.fig).map((o) => o.fig); }
}
const _sz = new THREE.Vector2();
/** The soft shadow that whatever is on the canvas now throws on the wall behind it. */
const low = document.createElement('canvas'), lc = low.getContext('2d');
export function shade(c, dx, dy, a = .4) {
  const W = c.canvas.width, H = c.canvas.height, w = Math.ceil(W / 14), h = Math.ceil(H / 14); if (low.width < w || low.height < h) { low.width = Math.max(low.width, w); low.height = Math.max(low.height, h); }
  lc.globalCompositeOperation = 'copy'; lc.imageSmoothingQuality = 'high'; lc.drawImage(c.canvas, 0, 0, w, h); lc.globalCompositeOperation = 'source-in'; lc.fillStyle = '#04222b'; lc.fillRect(0, 0, w, h);
  const o = c.globalCompositeOperation; c.globalCompositeOperation = 'destination-over'; c.globalAlpha = a; c.imageSmoothingEnabled = true; c.drawImage(low, 0, 0, w, h, dx, dy, W, H); c.globalAlpha = 1; c.globalCompositeOperation = o;
}
export const setDot = (v) => { shared.uDot.value = v; };

/** A flat-sided block with a printed face and an even outline, for walls, boxes and rails. */
export function block(w, h, d, hex, inkHex = '#0b0b0c', tone = -.3, line = null) {
  const g = new THREE.Group(), m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ink(hex, inkHex, tone)); g.add(m); let o = null;
  if (line) { o = new THREE.Mesh(m.geometry, new THREE.ShaderMaterial({ vertexShader: HULLV, fragmentShader: HULLF, uniforms: { uLine: { value: col(line) }, uW: { value: 0 }, uGhost: { value: 0 } } })); o.renderOrder = -1; g.add(o); }
  g.resize = (a, b) => { m.scale.set(a, b, d); if (o) o.scale.set(a + .07, b + .07, d); }; g.resize(w, h); return g;
}
/** A cube whose outline closes at the corners. */
export function cubeHull() { const g = new THREE.BoxGeometry(1, 1, 1), p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) { const k = Math.hypot(p.getX(i), p.getY(i), p.getZ(i)); n.setXYZ(i, p.getX(i) / k, p.getY(i) / k, p.getZ(i) / k); } return g; }
export { THREE, col };
