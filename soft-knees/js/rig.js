// The runner: a person in a tee and joggers, posed by joint angles, lit like the rest of the room.
// A single WebGL renderer draws every stage on the page; each stage is an ordinary canvas it copies into.
import * as THREE from '../vendor/three.min.js';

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

/* ---------- a body: skin, knit cotton, hair, trainers ---------- */
const BV = `#include <common>
#include <skinning_pars_vertex>
attribute float occ;varying vec3 vN,vP,vL;varying float vO;void main(){
#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vL=position;vO=occ;vN=normalize(mat3(modelMatrix)*objectNormal);vec4 w=modelMatrix*vec4(transformed,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BF = `precision highp float;varying vec3 vN,vP,vL;varying float vO;uniform vec3 uCol;uniform vec3 uHair;uniform float uKind,uFar,uGhost,uDpr,uSeed,uShell;
float h3(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
// soft light of a photographed studio (Poly Haven, CC0), stored as nine numbers
vec3 shL(vec3 n){return vec3(0.2878,0.2805,0.2812)*.282095+vec3(0.0393,0.0421,0.0455)*(.488603*n.y)+vec3(0.0278,0.029,0.0287)*(.488603*n.z)+vec3(-0.0202,-0.0241,-0.0273)*(.488603*n.x)+vec3(-0.0399,-0.0402,-0.0417)*(1.092548*n.x*n.y)+vec3(-0.0205,-0.021,-0.0228)*(1.092548*n.y*n.z)+vec3(-0.0008,-0.0022,-0.0036)*(.315392*(3.*n.z*n.z-1.))+vec3(0.0064,0.0091,0.012)*(1.092548*n.x*n.z)+vec3(0.0003,-0.0001,-0.0004)*(.546274*(n.x*n.x-n.y*n.y));}
float bell(float x,float c,float w){x=(x-c)/w;return exp(-x*x);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
float hairAt(vec3 p){vec3 n=normalize(p);return n.y*.9-n.x*.85+.02+.05*(n3(p*60.)-.5)+.03*(n3(p*200.)-.5);}
vec3 bump(vec3 N,float h,float k){vec3 dx=dFdx(vP),dy=dFdy(vP);float hx=dFdx(h),hy=dFdy(h);vec3 r1=cross(dy,N),r2=cross(N,dx);float d=dot(dx,r1);if(abs(d)<1e-9)return N;vec3 g=sign(d)*(hx*r1+hy*r2);return normalize(abs(d)*N-k*g);}
void main(){
 if(uGhost>0.){vec2 g=floor(gl_FragCoord.xy);float r=fract(52.9829189*fract(dot(g,vec2(.06711056,.00583715))));if(r<uGhost)discard;}
 if(uShell>0.&&hairAt(vL)<.035)discard;
 vec3 N=normalize(vN);float inside=1.;if(!gl_FrontFacing){N=-N;inside=.25;}
 vec3 q=vL+uSeed,a=clamp(pow(uCol,vec3(2.2)),.006,.66),hc=clamp(pow(uHair,vec3(2.2)),.004,.6)*.8;float h=0.,ro=.8,sp=.03,sss=0.,sheen=0.,hair=0.;int k=int(uKind+.5);
 if(k==0){float m=n3(q*7.);a*=.9+.16*m;a=mix(a,a*vec3(1.1,.9,.88),.35*smoothstep(.4,.85,n3(q*3.+3.)));h=n3(q*90.)*.0008+n3(q*14.)*.0015;ro=.5;sp=.035;sss=1.;}
 else if(k==6){vec3 p=vL;float fr=smoothstep(.03,.09,p.x),az=abs(p.z);float m=n3(q*7.);a*=.9+.14*m;h=n3(q*90.)*.0004;ro=.5;sp=.035;sss=1.;
  float eye=exp(-pow((p.y-.006)/.012,2.)-pow((az-.036)/.017,2.))*fr,brow=exp(-pow((p.y-.026-.005*cos(az*40.))/.005,2.)-pow((az-.04)/.02,2.))*fr,lip=exp(-pow((p.y+.062)/.008,2.)-pow(az/.024,2.))*fr,nos=exp(-pow((p.y+.036)/.006,2.)-pow((az-.011)/.006,2.))*fr;
  a*=1.-.8*eye;a=mix(a,vec3(.01,.007,.005),.85*brow);a=mix(a,a*vec3(.8,.5,.48),.8*lip);a*=1.-.7*nos;a=mix(a,a*vec3(1.12,.86,.84),.3*exp(-pow((p.y+.025)/.02,2.)-pow((az-.05)/.02,2.))*fr);float hm=smoothstep(-.05,.03,hairAt(p));a=mix(a,hc,hm);sss*=1.-hm;ro=mix(ro,.45,hm);}
 else if(k==1||k==5){float f=n3(vec3(q.x*5.,q.y*13.,q.z*5.)),g=n3(vec3(q.x*12.,q.y*30.,q.z*12.)+7.);h=f*.007+g*.0025;ro=.95;sheen=.18;
  if(k==1){float y=vL.y,w=n3(vec3(q.x*30.,y*8.,q.z*30.));h+=(.006*bell(y,-.47,.07)+.005*bell(y,-.82,.05)+.003*bell(y,-.05,.06))*sin(y*95.+w*6.+q.z*20.);a*=.86+.26*n3(vec3(q.x*90.,q.y*14.,q.z*90.));
   float c=abs(vL.z-sign(vL.z)*.085)/max(length(vec2(vL.x,vL.z-sign(vL.z)*.085)),1e-4);a*=1.-.22*smoothstep(.95,.99,c);}
  else{h+=.004*bell(vL.y,.02,.05)*sin(vL.y*80.+f*5.);a*=.94+.1*n3(q*20.);}}
 else if(k==2){float st=n3(vec3(q.x*14.,atan(q.z,q.y)*30.,q.z*14.));a*=.55+.75*st;h=st*.0016;ro=.4;sp=.04;hair=1.;}
 else if(k==3){a*=.95+.07*n3(q*110.);h=n3(q*80.)*.0012+n3(q*16.)*.002;ro=.78;sheen=.25;}
 else{a*=.96+.05*n3(q*50.);ro=.62;sp=.03;}
 N=bump(N,h,1.);
 vec3 L=normalize(vec3(-.45,.8,.55)),V=vec3(0,0,1),H=normalize(L+V);float nl=dot(N,L);
 float dif=sss>0.?clamp((nl+.3)/1.3,0.,1.):max(nl,0.);vec3 sc=vec3(1);if(sss>0.)sc=mix(vec3(1),vec3(1.,.62,.5),.4*smoothstep(.0,.55,1.-abs(nl+.1))*(1.-max(nl,0.)));
 float r2=ro*ro,nh=max(dot(N,H),0.),D=r2*r2/(3.1416*pow(nh*nh*(r2*r2-1.)+1.,2.)),fr=.04+.96*pow(1.-max(dot(H,V),0.),5.);float spc=D*fr*max(nl,0.)*.25*sp/.04;
 if(hair>0.){vec3 T=normalize(cross(N,vec3(0,0,1))+vec3(0,.2,0));float th=dot(T,H);spc=.10*pow(sqrt(max(0.,1.-th*th)),70.)+.05*pow(sqrt(max(0.,1.-pow(dot(T,normalize(L+V*.4)),2.))),18.)*a.r*8.;}
 float up=N.y*.5+.5;vec3 amb=shL(N)*3.7*vec3(.9,1.02,1.05)+vec3(.04,.08,.08)*max(-N.y,0.);float occ=vO*inside;
 float rim=pow(1.-max(dot(N,V),0.),2.5);
 vec3 c=a*(dif*sc*vec3(1.32,1.28,1.22)*mix(1.,.55,uFar)*inside+amb*occ)+spc*vec3(1.5,1.45,1.35)*occ*mix(1.,.5,uFar)+a*sheen*rim*.6*occ;
 c*=mix(1.,.78,uFar);c=c*(2.51*c+.03)/(c*(2.43*c+.59)+.14);gl_FragColor=vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1.);}`;
const real = (h) => { const v = col(h); const l = (v.x + v.y + v.z) / 3; return v.set(clamp(v.x, .1, .9), clamp(v.y, .1, .9), clamp(v.z, .1, .9)).lerp(new THREE.Vector3(l, l, l), .08); };
export function flesh(kind, hex, far = 0, seed = 0, side = THREE.FrontSide) { return new THREE.ShaderMaterial({ vertexShader: BV, fragmentShader: BF, side, uniforms: { uDpr: shared.uDpr, uCol: { value: real(hex) }, uInk: { value: new THREE.Vector3() }, uTone: { value: 0 }, uKind: { value: kind }, uShell: { value: 0 }, uHair: { value: new THREE.Vector3(.11, .086, .07) }, uFar: { value: far }, uSeed: { value: seed }, uGhost: { value: 0 } } }); }

/* ---------- shapes, from real measurements in metres ---------- */
const bell = (t, c, w) => Math.exp(-(((t - c) / w) ** 2));
/** A tube hanging down from its joint. prof(t) gives [side radius, front, back] with t 0 at the joint and 1 at the far end. */
function tube(len, prof, { NY = 20, NA = 18, top = true, end = true, occ = (y, t) => 1 } = {}) {
  const rows = [], C = 6, [r0, f0, b0] = prof(0), [r1, f1, b1] = prof(1);
  if (top) for (let i = 0; i < C; i++) { const a = (1 - i / C) * Math.PI / 2; rows.push([Math.sin(a) * r0 * .9, Math.cos(a) * r0, f0, b0, 0]); }
  for (let i = 0; i <= NY; i++) { const t = i / NY, [r, f, b] = prof(t); rows.push([-t * len, r, f, b, t]); }
  if (end) for (let i = 1; i <= C; i++) { const a = i / C * Math.PI / 2; rows.push([-len - Math.sin(a) * r1 * .9, Math.cos(a) * r1, f1, b1, 1]); }
  const pos = [], oc = [], idx = [];
  for (const [y, r, f, b, t] of rows) for (let j = 0; j < NA; j++) { const th = j / NA * Math.PI * 2, c = Math.cos(th); pos.push(c * r * (c > 0 ? f : b), y, Math.sin(th) * r); oc.push(occ(y, t)); }
  for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < NA; j++) { const a = i * NA + j, b = i * NA + (j + 1) % NA, c = a + NA, d = b + NA; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('occ', new THREE.Float32BufferAttribute(oc, 1)); g.setIndex(idx); g.computeVertexNormals(); return g;
};
const lit = (g, f = () => 1) => { const p = g.attributes.position, o = []; for (let i = 0; i < p.count; i++) o.push(f(p.getX(i), p.getY(i), p.getZ(i))); g.setAttribute('occ', new THREE.Float32BufferAttribute(o, 1)); return g; };
const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, v[0], v[1], v[2]); } g.computeVertexNormals(); return g; };
const near = (k) => (y, t) => mix(k, 1, smoothstep(0, .16, t)); // darker where a limb goes into the body
function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }
/** Binds a tube made in rest pose to bones: w(y) gives the share of the second bone. */
const bindTo = (g, i0, i1, w, i2 = -1, w2 = () => 0) => { const p = g.attributes.position, si = [], sw = []; for (let n = 0; n < p.count; n++) { const y = p.getY(n), b = clamp(w(y)), c = i2 < 0 ? 0 : clamp(w2(y)) * (1 - b); si.push(i0, i1, Math.max(i2, 0), 0); sw.push(1 - b - c, b, c, 0); } g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); return g; };
const G = {};
function shapes() {
  if (G.thigh) return G;
  // joggers: loose cotton over the legs, gathered at the ankle
  G.thigh = tube(.43, (t) => [mix(.098, .074, t) + .008 * bell(t, .25, .3), 1.06, 1.08], { occ: near(.55) });
  G.shin = tube(.385, (t) => [mix(.074, .054, t) + .007 * bell(t, .3, .25) - .008 * smoothstep(.86, 1, t), 1.04, 1.1], { occ: near(.75) });
  G.cuff = tube(.05, (t) => [.039 - .004 * t, 1.1, 1], { occ: near(.6) });
  // arms: deltoid, biceps, triceps, a forearm that is wider one way, and a hand
  G.upper = tube(.275, (t) => [mix(.05, .037, t) + .009 * bell(t, .4, .25), 1 + .16 * bell(t, .5, .22), 1.08], { occ: near(.7) });
  G.sleeve = tube(.13, (t) => [.068 - .004 * t + .006 * bell(t, .1, .15), 1.08, 1.1], { top: true, end: false, occ: near(.6) });
  G.fore = tube(.25, (t) => [mix(.042, .03, t) + .007 * bell(t, .22, .2), .86, .9], { occ: near(.75) }); G.fore.scale(1, 1, 1.12);
  G.hand = tube(.085, (t) => [mix(.034, .029, t), 1.05, 1.05], { occ: (y, t) => mix(.8, 1, t) }); G.hand.scale(1, 1, .48); G.hand.translate(0, .03, 0);
  G.thumb = tube(.042, () => [.011, 1, 1]); G.thumb.rotateZ(.7); G.thumb.translate(.026, -.005, .01);
  G.delt = lit(new THREE.SphereGeometry(.074, 16, 12), (x, y) => mix(.75, 1, smoothstep(-.06, .04, y)));
  // the tee: waist, chest and shoulders, standing up from the hips
  G.torso = tube(.6, (t) => { const u = 1 - t; return [mix(.136, .124, smoothstep(0, .3, u)) + .036 * smoothstep(.3, .62, u) + .006 * bell(u, .82, .08) - .085 * smoothstep(.9, 1, u), (.82 + .14 * bell(u, .6, .2)) * (1 - .2 * smoothstep(.92, 1, u)), (.78 + .1 * bell(u, .75, .14)) * (1 - .1 * smoothstep(.92, 1, u))]; }, { NY: 30, NA: 22, top: false, end: true, occ: (y, t) => mix(.82, 1, smoothstep(.95, .7, t)) * mix(1, .7, smoothstep(.05, 0, t)) });
  G.torso.rotateX(Math.PI); G.torso.translate(0, -.15, 0);
  G.hips = bend(new THREE.SphereGeometry(.128, 20, 14), (x, y, z) => [x * (x < 0 ? .9 + .12 * Math.max(0, -y * 6) : .7) - .012, y * .78, z * .98]); lit(G.hips, (x, y) => mix(.7, 1, smoothstep(-.12, .02, y)));
  G.neck = tube(.13, (t) => [.046 + .006 * t, 1, 1], { occ: (y, t) => mix(1, .7, t) }); G.neck.rotateX(Math.PI); G.neck.translate(0, -.05, 0);
  // head: skull, jaw and chin, a nose, ears; no drawn face
  G.head = bend(new THREE.SphereGeometry(.112, 28, 22), (x, y, z) => { const low = smoothstep(.02, -.1, y), front = smoothstep(0, .1, x); y = y < 0 ? y * (1 + .22 * smoothstep(-.02, .06, x)) : y; x = x - .025 * low * (1 - front) + .008 * low * bell(z, 0, .03) * front; const eye = bell(y, .005, .018) * bell(Math.abs(z), .042, .025) * front; return [x * (1 + .04 * front) - low * .02 * (x < 0 ? 1 : 0) + .01 * bell(y, .03, .015) * front - .012 * eye, y * 1.08, z * (.78 - .2 * low * front - .06 * low)]; });
  lit(G.head, (x, y, z) => mix(.72, 1, smoothstep(-.1, -.02, y)) * (1 - .45 * bell(y, .0, .02) * bell(Math.abs(z), .04, .02) * smoothstep(.04, .1, x)));
  G.nose = bend(new THREE.SphereGeometry(.022, 10, 8), (x, y, z) => [x * .9, y * 1.25 - Math.max(0, x) * .3, z * .75]); lit(G.nose);
  G.ear = lit(bend(new THREE.SphereGeometry(.03, 10, 8), (x, y, z) => [x * .7, y * 1.25, z * .35]), () => .85);
  G.hair = G.head.clone(); G.hair.scale(1.05, 1.05, 1.07); G.hair.translate(-.004, .004, 0);
  G.bun = lit(new THREE.SphereGeometry(.05, 14, 10)); G.bun.scale(1, .9, 1.05);
  G.tail = tube(.2, (t) => [mix(.035, .012, t) + .01 * bell(t, .3, .2), 1, 1]);
  // the whole leg in one piece: hip to ankle, joggers loose at the thigh and gathered above the ankle
  G.leg = tube(.86, (t) => { const y = t * .86; return [.099 - .022 * smoothstep(.05, .5, t) - .012 * bell(t, .54, .09) + .007 * bell(t, .62, .1) - .016 * smoothstep(.82, 1, t), 1.05 + .04 * bell(t, .2, .2), 1.1 + .1 * bell(t, .64, .1)]; }, { NY: 44, NA: 20, occ: (y, t) => mix(.62, 1, smoothstep(0, .12, t)) * (1 - .25 * bell(t, .52, .05)) }); G.leg.translate(0, .02, 0);
  G.arm = tube(.56, (t) => [t < .49 ? mix(.05, .039, t / .49) + .009 * bell(t, .25, .12) : mix(.04, .03, (t - .49) / .51) + .007 * bell(t, .6, .1), t < .49 ? 1 + .16 * bell(t, .28, .12) : .88, t < .49 ? 1.06 : .9], { NY: 34, NA: 16, occ: (y, t) => mix(.7, 1, smoothstep(0, .1, t)) * (1 - .2 * bell(t, .49, .04)) }); G.arm.translate(0, .02, 0);
  // a trainer: knit upper, foam sole
  G.shoe = new THREE.SphereGeometry(.5, 22, 14); { const p = G.shoe.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), y = p.getY(i), z = p.getZ(i); y = y < 0 ? Math.max(y, -.16) : y * (x > .05 ? .58 : 1.1); p.setXYZ(i, x * .25 + .045, y * .15 * (x > .1 ? .8 : 1), z * .1 * (x > .2 ? .88 : 1)); } G.shoe.computeVertexNormals(); lit(G.shoe, (x, y) => mix(.8, 1, smoothstep(-.03, .02, y))); }
  G.sole = new THREE.SphereGeometry(.5, 22, 8); { const p = G.sole.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * .262 + .045, clamp(p.getY(i), -.12, .12) * .13 - .048, p.getZ(i) * .108); G.sole.computeVertexNormals(); lit(G.sole, (x, y) => mix(.6, 1, smoothstep(-.07, -.04, y))); }
  return G;
}

/* ---------- poses: degrees. N is the near side, F the far side ---------- */
const BASE = { lean: 0, spine: 0, head: 0, aN: 0, eN: 10, aF: 0, eF: 10, hN: 0, kN: 0, hF: 0, kF: 0, fN: 0, fF: 0, out: 6, yaw: 22 };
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
  dive: pose({ lean: 58, spine: -4, head: -44, aN: 138, eN: 10, aF: 128, eF: 14, hN: -8, kN: 22, hF: -18, kF: 34, fN: -40, fF: -40 }),
  plant: pose({ lean: 66, spine: 16, head: -46, aN: 74, eN: 6, aF: 66, eF: 8, hN: 118, kN: 122, hF: 112, kF: 124, fN: -24, fF: -24 }),
  shoot: pose({ lean: 12, spine: 22, head: -8, aN: -26, eN: 8, aF: -34, eF: 10, hN: 102, kN: 62, hF: 96, kF: 66 }),
  speed: pose({ lean: 50, spine: -4, head: -30, aN: 70, eN: 4, aF: -44, eF: 40, hN: 96, kN: 26, hF: 70, kF: 18, fN: -20, fF: -20, yaw: 46 }),
  ball: pose({ lean: 40, spine: 56, head: 46, aN: 96, eN: 84, aF: 88, eF: 92, hN: 128, kN: 130, hF: 122, kF: 132, fN: -8, fF: -8 }),
  hang: pose({ lean: 0, spine: 0, head: -14, aN: 174, eN: 6, aF: 168, eF: 8, hN: 4, kN: 8, hF: -4, kF: 12, fN: -24, fF: -24 }),
  swingF: pose({ lean: -44, spine: 18, head: 16, aN: 160, eN: 4, aF: 156, eF: 6, hN: 62, kN: 18, hF: 54, kF: 24, fN: -20, fF: -20 }),
  swingB: pose({ lean: 46, spine: -12, head: -32, aN: 178, eN: 4, aF: 172, eF: 6, hN: -26, kN: 30, hF: -32, kF: 40, fN: -30, fF: -30 }),
  cat: pose({ lean: -4, spine: 20, head: -22, aN: 142, eN: 28, aF: 136, eF: 34, hN: 106, kN: 88, hF: 78, kF: 72, fN: -6, fF: -14 }),
  mantle: pose({ lean: 44, spine: 18, head: -34, aN: 10, eN: 78, aF: 4, eF: 84, hN: 40, kN: 78, hF: 8, kF: 44, fN: -30, fF: -30 }),
  wallA: pose({ lean: -20, spine: 6, head: -10, aN: 120, eN: 50, aF: -30, eF: 50, hN: 98, kN: 64, hF: -2, kF: 20, fN: 24, fF: -30 }),
  wallB: pose({ lean: -8, spine: -4, head: -18, aN: 40, eN: 50, aF: 156, eF: 16, hN: 8, kN: 10, hF: 84, kF: 74, fN: -30, fF: 16 }),
  sit: pose({ lean: -10, spine: 14, head: 4, aN: -20, eN: 4, aF: -26, eF: 6, hN: 84, kN: 78, hF: 80, kF: 92, fN: -14, fF: -18 }),
  hand: pose({ lean: 180, spine: -6, head: -24, aN: 178, eN: 2, aF: 172, eF: 4, hN: -6, kN: 6, hF: 14, kF: 26, fN: -30, fF: -30 }),
  wave: pose({ spine: -2, aN: 168, eN: 20, aF: 4, eF: 16, hN: 5, kN: 4, hF: -6, kF: 5, out: 14, yaw: 50 }),
  flat: pose({ lean: -88, spine: 4, head: 10, aN: 96, eN: 10, aF: 70, eF: 20, hN: 24, kN: 30, hF: 8, kF: 12, out: 34 }),
};
const KEYS = Object.keys(BASE);
export const blend = (a, b, t, out = {}) => { for (const k of KEYS) out[k] = a[k] + (b[k] - a[k]) * t; return out; };
/** Running and walking come from one phase. amt 0 is standing still, .4 a walk, 1 a sprint. */
export function gait(phase, amt, out = {}) {
  const s = Math.sin(phase), c = Math.cos(phase), A = mix(26, 50, amt), K = mix(34, 88, amt), kn = (x) => 10 + K * Math.pow(clamp(x * .5 + .5), 2.2);
  const run = { lean: mix(3, 15, amt), spine: mix(1, 5, amt), head: mix(0, -8, amt), hN: mix(4, 16, amt) + A * s, hF: mix(4, 16, amt) - A * s, kN: kn(Math.cos(phase + .35)), kF: kn(-Math.cos(phase + .35)), aN: -4 - A * .95 * s, aF: -4 + A * .95 * s, eN: mix(18, 88, amt) + 14 * s, eF: mix(18, 88, amt) - 14 * s, fN: -18 * clamp(-s) - 6 * c, fF: -18 * clamp(s) + 6 * c, out: 7, yaw: 22 + 5 * s };
  return blend(POSES.stand, run, clamp(amt * 3), out);
}
/** Plays [[time, poseName], ...] at u. */
export function keys(list, u, out = {}) {
  let i = 0; while (i < list.length - 2 && u > list[i + 1][0]) i++;
  const [a, pa] = list[i], [b, pb] = list[i + 1]; const t = clamp((u - a) / (b - a || 1));
  return blend(typeof pa === 'string' ? POSES[pa] : pa, typeof pb === 'string' ? POSES[pb] : pb, smooth(t), out);
}

/* ---------- the figure ---------- */
const _v = new THREE.Vector3(), _q = new THREE.Quaternion(), _m = new THREE.Matrix4(), DOWN = new THREE.Vector3(0, -1, 0);
export class Figure {
  constructor({ top = '#0b0b0c', legs = '#ffffff', skin = '#7c5442', hair = 'bun', shoe = '#ffffff', line = '#ffffff', w = .018, seed = 0 } = {}) {
    const S = shapes(); this.root = new THREE.Group(); this.mats = [];
    const fix = (c, a, b) => (c.toLowerCase() === a ? b : c), T = fix(fix(top, '#0b0b0c', '#222326'), '#ffc72e', '#e8b33c'), Lg = fix(legs, '#ffffff', '#a8a7a2'), Sk = fix(skin, '#ffffff', '#7c5442');
    const m = (k, c, far = 0, side) => { const x = flesh(k, c, far, seed * 3.1, side); this.mats.push(x); return x; };
    const M = { top: m(1, T), sleeve: m(1, T, 0, THREE.DoubleSide), legs: m(1, Lg), skin: m(0, Sk), face: m(6, Sk), hair: m(2, '#1c1612'), shell: m(2, '#1c1612'), shoe: m(3, fix(shoe, '#ffffff', '#4a4d52')), sole: m(4, '#f2f1ec'), legsF: m(1, Lg, 1), skinF: m(0, Sk, 1), shoeF: m(3, fix(shoe, '#ffffff', '#4a4d52'), 1), topF: m(1, T, .6), sleeveF: m(1, T, .6, THREE.DoubleSide), soleF: m(4, '#f2f1ec', 1) }; M.shell.uniforms.uShell.value = 1; M.face.uniforms.uHair = M.shell.uniforms.uCol = M.hair.uniforms.uCol; if (hair === 'none') M.shell.uniforms.uShell.value = 0; this.hull = { uniforms: { uGhost: {}, uW: {} } }; this.M = M;
    const add = (p, g, mt, x = 0, y = 0, z = 0) => { const a = new THREE.Mesh(g, mt); a.position.set(x, y, z); p.add(a); return a; };
    const bones = [], J = (p, x, y, z) => { const g = new THREE.Bone(); g.position.set(x, y, z); p.add(g); bones.push(g); return g; };
    const pel = this.pel = J(this.root, 0, 0, 0); add(pel, S.hips, M.legs);
    const sp = this.sp = J(pel, 0, .05, 0);
    const hd = this.hd = J(sp, .01, .53, 0); add(hd, S.neck, M.skin, 0, .02); const head = J(hd, .03, .17, 0); head.scale.setScalar(.9); add(head, S.head, M.face); add(head, S.nose, M.face, .109, -.014); add(head, S.ear, M.skin, -.014, -.008, .082); add(head, S.ear, M.skinF, -.014, -.008, -.082); if (hair !== 'none') add(head, S.hair, M.shell);
    if (hair === 'bun') add(head, S.bun, M.hair, -.1, .085); if (hair === 'tail') { add(head, S.bun, M.hair, -.115, .03).scale.setScalar(.7); this.tail = add(J(head, -.125, .03, 0), S.tail, M.hair); } if (hair === 'puff') { add(head, S.bun, M.hair, -.04, .12, .07); add(head, S.bun, M.hair, -.04, .12, -.07); }
    this.L = {}; const rigged = [];
    for (const [s, z] of [['N', 1], ['F', -1]]) {
      const a = J(sp, 0, .43, z * .17), e = J(a, 0, -.275, 0), h = J(pel, 0, -.02, z * .085), k = J(h, 0, -.43, 0), f = J(k, 0, -.42, 0);
      const far = z < 0, L2 = far ? M.legsF : M.legs, Sk2 = far ? M.skinF : M.skin, T2 = far ? M.topF : M.top; add(a, S.sleeve, far ? M.sleeveF : M.sleeve); const hand = J(e, 0, -.285, 0); add(hand, S.hand, Sk2); add(hand, S.thumb, Sk2);
      rigged.push([S.leg.clone(), L2, 0, -.02, z * .085, (g) => bindTo(g, bones.indexOf(h), bones.indexOf(k), (y) => smoothstep(-.385, -.515, y), bones.indexOf(pel), (y) => smoothstep(-.09, .02, y) * .55)]);
      rigged.push([S.arm.clone(), Sk2, 0, .48, z * .17, (g) => bindTo(g, bones.indexOf(a), bones.indexOf(e), (y) => smoothstep(.245, .165, y), bones.indexOf(sp), (y) => smoothstep(.42, .52, y) * .5)]);
      add(k, S.cuff, Sk2, 0, -.385); add(f, S.shoe, far ? M.shoeF : M.shoe, 0, -.035); add(f, S.sole, far ? M.soleF : M.sole, 0, -.045);
      const tip = J(f, .19, -.075, 0), heel = J(f, -.09, -.075, 0); this.L[s] = { a, e, hand, h, k, f, tip, heel, z };
    }
    rigged.push([S.torso.clone(), M.sleeve, 0, .05, 0, (g) => bindTo(g, bones.indexOf(pel), bones.indexOf(sp), (y) => smoothstep(-.02, .16, y))]);
    this.root.updateMatrixWorld(true); const sk = new THREE.Skeleton(bones);
    for (const [g, mt, x, y, zz, bind] of rigged) { g.translate(x, y, zz); bind(g); const m = new THREE.SkinnedMesh(g, mt); m.frustumCulled = false; this.root.add(m); m.bind(sk, new THREE.Matrix4()); }
    this.crown = J(hd, 0, .32, 0); this.back = J(sp, -.12, .4, 0); this.seat = J(pel, -.08, -.12, 0);
    this.size = 1; this.face = 1; this.turn = 1; this.x = 0; this.y = 0; this.low = new THREE.Vector3();
  }
  ghost(v) { for (const m of this.mats) m.uniforms.uGhost.value = v; }
  scale(s, kid = 0) { this.size = s; this.root.scale.setScalar(s); this.hd.scale.setScalar(1 + kid * .42); this.sp.scale.set(1 + kid * .12, 1 - kid * .04, 1 + kid * .1); }
  /** Sets every joint. Returns nothing; call place() next. */
  pose(p) {
    this.root.updateMatrixWorld(true);
    const z = (o, d) => { o.rotation.set(0, 0, d * RAD); };
    this.root.rotation.set(0, (1 - this.turn) * Math.PI / 2 - p.yaw * RAD * this.turn, 0);
    z(this.pel, -p.lean); z(this.sp, -p.spine); z(this.hd, -p.head);
    if (this.tail) { const t = this.tail.parent; t.rotation.z = -.35 + (p.head + p.spine + p.lean) * RAD * .8; } for (const s of ['N', 'F']) { const L = this.L[s]; L.a.rotation.set(-L.z * p.out * RAD, 0, p['a' + s] * RAD, 'ZXY'); z(L.e, p['e' + s]); L.h.rotation.set(-L.z * p.out * .5 * RAD, 0, p['h' + s] * RAD, 'ZXY'); z(L.k, -p['k' + s]); z(L.f, p['h' + s] * 0 + p['f' + s]); }
  }
  /** Puts the figure so that its lowest point (or its hands) sits at x, y. */
  place(x, y, by = 'low', lift = 0) {
    const r = this.root; r.position.set(x, 0, 0); r.updateMatrixWorld(true); let ref = 0;
    if (by === 'low') { ref = 1e9; for (const o of this.points()) { const w = _v.setFromMatrixPosition(o.matrixWorld).y; if (w < ref) ref = w; } ref -= .0; }
    else if (by === 'hands') { const a = _v.setFromMatrixPosition(this.L.N.hand.matrixWorld); const ax = a.x, ay = a.y; const b = _v.setFromMatrixPosition(this.L.F.hand.matrixWorld); ref = (ay + b.y) / 2; r.position.x += x - (ax + b.x) / 2; }
    else if (by === 'seat') ref = _v.setFromMatrixPosition(this.seat.matrixWorld).y;
    r.position.y = y - ref + lift; r.updateMatrixWorld(true);
  }
  points() { return this._p ||= [this.L.N.tip, this.L.N.heel, this.L.F.tip, this.L.F.heel, this.L.N.hand, this.L.F.hand, this.crown, this.back, this.seat]; }
  at(o, v = new THREE.Vector3()) { return v.setFromMatrixPosition(o.matrixWorld); }
  /** Bends an arm or a leg so its end reaches a world point. */
  reach(kind, s, target, pole) {
    const L = this.L[s], A = kind === 'arm' ? L.a : L.h, B = kind === 'arm' ? L.e : L.k, l1 = (kind === 'arm' ? .27 : .42), l2 = (kind === 'arm' ? .285 : .42), par = A.parent;
    par.updateWorldMatrix(true, false); const p = target.clone().applyMatrix4(_m.copy(par.matrixWorld).invert()).sub(A.position); const pl = pole.clone().applyQuaternion(par.getWorldQuaternion(_q).invert()).normalize();
    let d = clamp(p.length(), .08, l1 + l2 - .004); const dir = p.normalize(), cosA = (l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), a = Math.acos(clamp(cosA, -1, 1));
    const side = pl.sub(dir.clone().multiplyScalar(pl.dot(dir))).normalize(); const knee = dir.clone().multiplyScalar(Math.cos(a) * l1).addScaledVector(side, Math.sin(a) * l1);
    A.quaternion.setFromUnitVectors(DOWN, knee.clone().normalize());
    const rest = dir.clone().multiplyScalar(d).sub(knee).normalize().applyQuaternion(A.quaternion.clone().invert()); B.quaternion.setFromUnitVectors(DOWN, rest); A.updateMatrixWorld(true);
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
    const u = this.unit, c = this.cam; c.left = -this.ox / u; c.right = (this.w - this.ox) / u; c.top = this.oy / u; c.bottom = -(this.h - this.oy) / u; c.updateProjectionMatrix(); this.pre?.(r, W, H, RH);
    shared.uDpr.value = this.d; r.setViewport(0, RH - H, W, H); r.setScissor(0, RH - H, W, H); r.setScissorTest(true); r.clear();
    if (passes) { for (let i = 0; passes(i) !== false; i++) { r.render(this.scene, c); r.clearDepth(); } } else r.render(this.scene, c);
    this.ctx.clearRect(0, 0, W, H); this.ctx.drawImage(r.domElement, 0, 0, W, H, 0, 0, W, H); if (this.cast) { const k = u * this.d; shade(this.ctx, k * this.cast[0], k * this.cast[1], this.cast[2]); }
  }
  /** A stage with a WebGL context of its own draws straight to its canvas: no copy into 2D, and its shadow is a CSS filter. */
  drawOwn() {
    if (!this.own) { if (!gl()) return; try { this.own = new THREE.WebGLRenderer({ canvas: this.c, alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' }); } catch { this.ownGL = false; this.ctx = this.c.getContext('2d'); return; } const r = this.own; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.setPixelRatio(1); r.setClearColor(0, 0); r.debug.checkShaderErrors = false; }
    const r = this.own, W = this.c.width, H = this.c.height; if (!this.w) return; if (!this.ready) { this.prep(r); return false; } if (r.getSize(_sz).x !== W || _sz.y !== H) { r.setSize(W, H, false); }
    const u = this.unit, c = this.cam; c.left = -this.ox / u; c.right = (this.w - this.ox) / u; c.top = this.oy / u; c.bottom = -(this.h - this.oy) / u; c.updateProjectionMatrix();
    shared.uDpr.value = this.d; r.setViewport(0, 0, W, H); r.render(this.scene, c);
    if (this.cast && this.shadowAt !== this.unit) { this.shadowAt = this.unit; const k = this.unit, [x, y, a] = this.cast; this.c.style.filter = `drop-shadow(${(k * x).toFixed(1)}px ${(k * y).toFixed(1)}px ${(8.1 / this.d).toFixed(1)}px rgba(4,34,43,${a}))`; }
  }
  /** Starts the background compile of every material in the scene, hidden objects included. */
  prep(r = this.own || gl()) {
    if (this.prepping || !r) return; this.prepping = true; const hid = []; this.scene.traverse((o) => { if (!o.visible) { hid.push(o); o.visible = true; } });
    let p; try { p = r.compileAsync(this.scene, this.cam); } catch { p = Promise.resolve(); } hid.forEach((o) => { o.visible = false; });
    p.catch(() => {}).then(() => { this.ready = true; dispatchEvent(new Event('stage-ready')); });
  }
  add(o) { this.scene.add(o); return o; }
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
