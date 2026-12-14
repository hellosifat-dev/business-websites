// The round table: a turning board with twelve plates on a patterned cloth, drawn with three.js.
// Every surface has its own small shader, so there are no lights and no shadow maps to pay for.
import * as THREE from '../vendor/three.min.js';
import { DISHES } from './data.js';

const N = DISHES.length, STEP = Math.PI * 2 / N, TAU = Math.PI * 2;
const ORBIT = 4.02, BOARD = 5.25, PLATE = 0.96, SERVE_Z = 5.75, SERVE_S = 2.12;
const PATTERNS = { gingham: 0, stripe: 1, pane: 2, dot: 3, check: 4 };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const wrap = (a) => { a = (a + Math.PI) % TAU; if (a < 0) a += TAU; return a - Math.PI; };
const rgb = (h) => { const n = parseInt(h.slice(1), 16); return new THREE.Vector3((n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };

const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;
const NIGHT = `
uniform float uNight;uniform float uFlick;
vec3 night(vec3 c,vec2 p){float d=length(p-vec2(0.,4.4));float g=exp(-d*d*.034)*uFlick;vec3 n=c*(vec3(.10,.09,.17)+vec3(1.25,.82,.46)*g);return mix(c,n,uNight);}`;
const VWORLD = `varying vec3 vW;varying vec2 vL;varying vec2 vUv;void main(){vUv=uv;vL=position.xz;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;

export function createTable(canvas, opts = {}) {
  let renderer;
  const small = matchMedia('(max-width: 760px)').matches;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: !small || devicePixelRatio < 2, powerPreference: 'high-performance' }); } catch { return null; }
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace; // shaders below write final colours
  const maxDpr = small ? 1.5 : 1.75; let dpr = Math.min(devicePixelRatio || 1, maxDpr);
  renderer.setPixelRatio(dpr);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1.6, 1, 120);
  const shared = { uNight: { value: 0 }, uFlick: { value: 1 }, uTime: { value: 0 } };

  /* cloth */
  const shadowPos = Array.from({ length: N }, () => new THREE.Vector4());
  const cloth = new THREE.Mesh(new THREE.PlaneGeometry(90, 90).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...shared, a1: { value: rgb(DISHES[0].cloth[0]) }, b1: { value: rgb(DISHES[0].cloth[1]) }, p1: { value: 0 }, a2: { value: rgb(DISHES[0].cloth[0]) }, b2: { value: rgb(DISHES[0].cloth[1]) }, p2: { value: 0 }, uSpill: { value: 99 }, uServe: { value: new THREE.Vector4(0, SERVE_Z, 0, 0) }, uEdge: { value: 60 }, uBoard: { value: 1 } },
    vertexShader: VWORLD,
    fragmentShader: `precision highp float;varying vec3 vW;uniform vec3 a1,b1,a2,b2;uniform float p1,p2,uSpill,uEdge,uBoard,uTime;uniform vec4 uServe;${NOISE}${NIGHT}
float sq(float x){float w=fwidth(x)*1.2;return clamp((abs(fract(x)-.5)-.25)/w+.5,0.,1.);}
float ln(float x){float w=fwidth(x)*1.2;return 1.-clamp((abs(fract(x)-.5)-.085)/w+.5,0.,1.);}
float pat(vec2 q,float t){
 if(t<.5)return (sq(q.x)+sq(q.y))*.5;
 if(t<1.5)return sq(q.x*.8);
 if(t<2.5)return max(ln(q.x*.62),ln(q.y*.62));
 if(t<3.5){vec2 c=q*.95;c.x+=.5*mod(floor(c.y),2.);float d=length(fract(c)-.5);float w=fwidth(c.y)*1.4;return 1.-smoothstep(.24-w,.24+w,d);}
 vec2 r=mat2(.7071,-.7071,.7071,.7071)*q*.8;return abs(sq(r.x)-sq(r.y));}
void main(){vec2 p=vW.xz;vec2 q=p*.72;
 float wob=(vn(p*.9+3.)-.5)*1.6;float ed=length(p-vec2(0.,${SERVE_Z.toFixed(2)}))+wob;
 float m1=pat(q,p1),m2=pat(q,p2);float k=smoothstep(uSpill-.05,uSpill+.05,ed);
 vec3 c=mix(mix(a2,b2,m2),mix(a1,b1,m1),k);
 float rim=1.-smoothstep(0.,.55,abs(ed-uSpill));c*=1.+.10*rim*(1.-step(40.,uSpill));
 // weave, ironed creases and soft waves
 float w=(sin(p.x*62.)*sin(p.y*62.))*.018;c*=1.+w;
 vec2 cr=abs(fract(p/6.4+.5)-.5)*6.4;c*=1.+.07*exp(-cr.x*cr.x*60.)+.07*exp(-cr.y*cr.y*60.)-.05*exp(-pow(cr.x-.16,2.)*50.)-.05*exp(-pow(cr.y-.16,2.)*50.);
 c*=.955+.09*fbm(p*.33+9.);
 // board and served plate shadows
 float bs=length(p-vec2(.32,.5));float sh=1.-smoothstep(${(BOARD - .55).toFixed(2)},${(BOARD + 1.1).toFixed(2)},bs);c*=1.-.48*sh*uBoard;
 vec2 sp=p-uServe.xy-vec2(.22,.34)*(1.+uServe.w);float ss=1.-smoothstep(uServe.z*.72,uServe.z*(1.14+uServe.w*.2),length(sp));c*=1.-.46*ss*step(.01,uServe.z);
 // round tablecloth edge and the floor
 float an=atan(p.y,p.x);float fold=sin(an*46.)*.5+sin(an*29.+1.)*.5;float er=uEdge+fold*.07;float d=length(p);
 if(uEdge<40.){float drop=smoothstep(er-.55,er,d);c*=1.-drop*(.22+.14*fold);
  vec2 t=mat2(.7071,-.7071,.7071,.7071)*p*.42;float ck=abs(sq(t.x)-sq(t.y));vec3 fl=mix(vec3(.86,.83,.78),vec3(.74,.70,.66),ck)*(.95+.07*vn(p*2.));
  float fs=1.-smoothstep(uEdge-.2,uEdge+1.5,length(p-vec2(.4,.6)));fl*=1.-.5*fs;float aa=fwidth(d);c=mix(c,fl,smoothstep(er-aa,er+aa,d));}
 gl_FragColor=vec4(night(c,p),1.);}`
  }));
  scene.add(cloth);

  /* board */
  const board = new THREE.Group(); scene.add(board);
  const wood = new THREE.Mesh(new THREE.CircleGeometry(BOARD, 128).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    uniforms: { ...shared, sp: { value: shadowPos } }, vertexShader: VWORLD,
    fragmentShader: `precision highp float;varying vec3 vW;varying vec2 vL;uniform vec4 sp[${N}];${NOISE}${NIGHT}
void main(){vec2 p=vL;float r=length(p);float id=floor(p.x/1.18+.5);float o=h21(vec2(id,3.7));vec2 g=vec2(p.x*2.1+o*40.,p.y*.17+o*13.);
 float warp=fbm(g*1.3)*2.2;float gr=fbm(vec2(g.x*3.4+warp,g.y*2.));float line=.5+.5*sin((g.x*5.+warp*5.)*2.4);
 vec3 c=mix(vec3(.33,.185,.105),vec3(.60,.375,.215),gr*.75+o*.22);c*=.86+.16*line;c*=.95+.1*vn(vec2(p.x*90.,p.y*2.5));
 float seam=abs(fract(p.x/1.18+.5)-.5)*1.18;seam=.59-seam;c*=1.-.5*exp(-seam*seam*2600.);
 float gv=abs(r-${(BOARD - .42).toFixed(2)});c*=1.-.45*exp(-gv*gv*900.);c*=1.+.22*exp(-pow(r-${(BOARD - .37).toFixed(2)},2.)*700.);
 float sh=0.;for(int i=0;i<${N};i++){vec4 s=sp[i];if(s.z>.01){float d=length(vW.xz-s.xy-vec2(.16,.24)*(1.+s.w*1.6));sh=max(sh,1.-smoothstep(s.z*.8,s.z*(1.16+s.w*.3),d));}}
 c*=1.-.55*sh;
 vec2 w=vW.xz;float sheen=exp(-pow(dot(w-vec2(-2.4,-3.2),vec2(.78,.62))*.36,2.));c+=vec3(1.,.93,.82)*sheen*.085*(1.-sh*.8);
 c*=1.-.25*smoothstep(${(BOARD - .2).toFixed(2)},${BOARD.toFixed(2)},r);
 gl_FragColor=vec4(night(c,vW.xz),1.);}`
  }));
  wood.position.y = 0.42; board.add(wood);
  const solid = (hex) => new THREE.ShaderMaterial({ uniforms: { ...shared, c: { value: rgb(hex) }, k: { value: 1 } }, vertexShader: `varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;varying vec3 vN;varying vec3 vW;uniform vec3 c;${NIGHT}void main(){vec3 n=normalize(vN);float l=.62+.42*max(0.,dot(n,normalize(vec3(-.4,.85,-.35))));float s=pow(max(0.,dot(n,normalize(vec3(-.25,.95,.1)))),40.);gl_FragColor=vec4(night(c*l+s*.12,vW.xz),1.);}` });
  const side = new THREE.Mesh(new THREE.CylinderGeometry(BOARD, BOARD - 0.16, 0.4, 128, 1, true), solid('#5b3520')); side.position.y = 0.22; board.add(side);

  /* plates */
  const topGeo = (() => { // a shallow dish whose picture is mapped straight down
    const rs = [0, .3, .55, .74, .88, .96, 1], hs = [.1, .1, .105, .12, .17, .215, .205], seg = 72, pos = [], uv = [], idx = [];
    rs.forEach((r, i) => { for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, x = Math.cos(a) * r, z = Math.sin(a) * r; pos.push(x, hs[i], z); uv.push(.5 + x * .497, .5 - z * .497); } });
    for (let i = 0; i < rs.length - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g;
  })();
  const sideGeo = new THREE.LatheGeometry([[1, .205], [.992, .17], [.93, .1], [.72, .015], [.6, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 72);
  const loader = new THREE.TextureLoader();
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const plates = DISHES.map((d, i) => {
    const g = new THREE.Group();
    const m = new THREE.ShaderMaterial({ uniforms: { ...shared, map: { value: null }, on: { value: 0 }, rim: { value: rgb(d.rim) }, sauce: { value: rgb(d.sauce) }, eaten: { value: 0 }, slice: { value: 0 }, bite: { value: 0 }, seed: { value: i * 7.3 } }, vertexShader: VWORLD,
      fragmentShader: `precision highp float;varying vec3 vW;varying vec2 vL;varying vec2 vUv;uniform sampler2D map;uniform float on,eaten,slice,bite,seed;uniform vec3 rim,sauce;${NOISE}${NIGHT}
void main(){vec2 p=vL;float r=length(p);vec3 c=mix(rim,texture2D(map,vUv).rgb,on);
 if(eaten>.001){vec3 cr=vec3(.955,.94,.91)*(1.-.10*smoothstep(.70,.74,r)*(1.-smoothstep(.74,.82,r)));cr*=.97+.03*vn(p*9.);
  cr=mix(cr,mix(rim,vec3(.9),.55),smoothstep(.93,.95,r));
  vec2 u=p/max(r,.05);float s=fbm(vec2(r*7.+seed,seed)+u*1.5)*1.25;float swipe=smoothstep(.62,.80,s)*smoothstep(.72,.5,r);float puddle=smoothstep(.60,.74,fbm(p*3.+seed))*smoothstep(.74,.45,r);
  vec2 cg=p*13.+seed;vec2 ci=floor(cg);float ch=h21(ci);float crumb=step(.80,ch)*(1.-smoothstep(.10+.12*fract(ch*7.),.14+.12*fract(ch*7.),length(fract(cg)-.3-.4*vec2(fract(ch*31.),fract(ch*57.)))))*smoothstep(.8,.3,r);
  cr=mix(cr,sauce,clamp(swipe*.62+puddle*.8,0.,.9));cr=mix(cr,sauce*.55,crumb*.8);
  float keep=0.;if(slice>.001){float q=abs(atan(p.x,p.y));float e=min((slice-q)*r,1.);keep=smoothstep(0.,.012,e);for(int k=0;k<3;k++){float f=float(k);if(bite>f){vec2 b=vec2((f-1.)*.2+.04,.86-f*.28);float w=.30;keep*=smoothstep(w-.012,w+.01,length(p-b)+.018*sin(atan(p.y-b.y,p.x-b.x)*16.));}}keep*=step(bite,3.5);
   float sh=smoothstep(.10,0.,abs(min(e,0.)))*(1.-keep);cr*=1.-.28*sh*step(q,slice+.5);}
  c=mix(c,mix(cr,c,keep),eaten);}
 c*=1.04-.10*smoothstep(-1.,1.,(p.x*0.)+ (vW.z-vW.x)*.0);
 float ring=smoothstep(.965,.985,r);c=mix(c,c*1.12+.03,ring*.6);
 gl_FragColor=vec4(night(c,vW.xz),1.);}` });
    g.add(new THREE.Mesh(topGeo, m), new THREE.Mesh(sideGeo, solid(d.rim)));
    scene.add(g);
    return { g, m, d, i, serve: 0, lift: 1, show: 1, want: 1, drop: 1, tex: false };
  });
  let loaded = 0;
  const loadPlate = (p) => { if (p.tex) return; p.tex = true; loader.load(`img/${p.d.id}.webp`, (t) => { t.colorSpace = THREE.NoColorSpace; t.anisotropy = aniso; p.m.uniforms.map.value = t; p.m.uniforms.on.value = 1; loaded++; wake(); if (loaded === N) opts.onReady?.(); }); };
  // the plates you can see first, then the rest
  [0, 1, 11, 2, 10, 3, 9, 4, 8, 5, 7, 6].forEach((i, k) => setTimeout(() => loadPlate(plates[i]), k < 5 ? 0 : 120));

  /* steam */
  const steam = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { ...shared, k: { value: 0 } },
    vertexShader: `varying vec2 vUv;void main(){vUv=uv;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);c.xy+=position.xy*vec2(4.6,6.2)+vec2(0.,1.15);gl_Position=projectionMatrix*c;}`,
    fragmentShader: `precision highp float;varying vec2 vUv;uniform float uTime,k;${NOISE}void main(){vec2 p=vUv;float t=uTime*.16;vec2 q=vec2((p.x-.5)*3.2,p.y*2.2-t*1.8);q.x+=(fbm(vec2(p.y*2.-t,t*.5))-.5)*1.5*p.y;float n=fbm(q*1.5+fbm(q*2.+t)*.9);
 float s=smoothstep(.46,.78,n);float m=smoothstep(.02,.28,p.y)*smoothstep(1.,.45,p.y)*smoothstep(.5,.12,abs(p.x-.5));gl_FragColor=vec4(vec3(1.,.985,.96),s*m*k*.62);}` }));
  steam.renderOrder = 10; scene.add(steam);

  /* people, seen from above */
  const people = [];
  const SKIN = ['#8d5a3b', '#e2b08c', '#c98d62', '#5d3a28', '#f0c7a6', '#a86f48'], HAIR = ['#1f1513', '#6b3d1e', '#2a2a33', '#c9c4bd', '#b5682c', '#15100f'], TOP = ['#E2503C', '#2A4EC2', '#FFC83A', '#1C6B4B', '#C41F58', '#F3EEE4', '#FF9248', '#5A4AA8'];
  const capsule = new THREE.CapsuleGeometry(.23, 1.0, 6, 16), ball = new THREE.SphereGeometry(1, 28, 20), disc = new THREE.CylinderGeometry(.8, .62, .1, 48), inner = new THREE.CircleGeometry(.58, 40).rotateX(-Math.PI / 2), nap = new THREE.BoxGeometry(.62, .05, 1.02), shade = new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2);
  const shadeMat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, vertexShader: 'varying vec2 v;void main(){v=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'precision mediump float;varying vec2 v;void main(){gl_FragColor=vec4(.06,.03,.08,.42*smoothstep(1.,.45,length(v)));}' });
  const utensil = (kind) => { const s = new THREE.Shape(); if (kind === 'knife') { s.moveTo(-.05, 0); s.lineTo(-.055, .62); s.lineTo(-.075, .66); s.quadraticCurveTo(-.08, 1.3, .03, 1.36); s.lineTo(.045, .62); s.lineTo(.05, 0); s.closePath(); } else { s.moveTo(-.045, 0); s.lineTo(-.03, .72); s.quadraticCurveTo(-.14, .78, -.13, .98); s.lineTo(-.13, 1.34); s.lineTo(-.08, 1.34); s.lineTo(-.075, 1.02); s.lineTo(-.025, 1.02); s.lineTo(-.025, 1.34); s.lineTo(.025, 1.34); s.lineTo(.025, 1.02); s.lineTo(.075, 1.02); s.lineTo(.08, 1.34); s.lineTo(.13, 1.34); s.lineTo(.13, .98); s.quadraticCurveTo(.14, .78, .03, .72); s.lineTo(.045, 0); s.closePath(); } return new THREE.ExtrudeGeometry(s, { depth: .04, bevelEnabled: false }).rotateX(-Math.PI / 2); };
  const fork = utensil('fork'), knife = utensil('knife'), metal = solid('#c9ccd2');
  const makePerson = (k) => {
    const g = new THREE.Group(), top = solid(TOP[k % TOP.length]), skin = solid(SKIN[k % SKIN.length]), hair = solid(HAIR[(k * 5 + 2) % HAIR.length]);
    const add = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); g.add(m); return m; };
    const sh = add(shade, shadeMat, .25, .05, 2.55, 1.75, 1, 1.15); sh.renderOrder = 1;
    add(disc, solid('#f7f3ea'), 0, .1, 0); add(inner, solid('#ebe5d8'), 0, .155, 0);
    add(nap, solid(TOP[(k + 3) % TOP.length]), -1.18, .07, .02); add(fork, metal, -1.18, .1, .62); add(knife, metal, 1.0, .06, .62);
    const body = new THREE.Group(); body.position.z = 2.5; g.add(body);
    const badd = (geo, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); body.add(m); return m; };
    badd(ball, top, 0, .5, .15, 1.28, .5, .62); const head = badd(ball, hair, 0, 1.25, .12, .58, .58, .62); badd(ball, skin, 0, 1.12, -.12, .5, .48, .52);
    if (k % 3 === 1) badd(ball, hair, 0, 1.4, .62, .3, .3, .3);
    const arms = [-1, 1].map((s) => { const a = new THREE.Group(); a.position.set(s * 1.12, .42, -.05); const f = new THREE.Mesh(capsule, top); f.rotation.x = Math.PI / 2; f.position.z = -.62; const h = new THREE.Mesh(ball, skin); h.scale.set(.25, .17, .31); h.position.z = -1.42; const th = new THREE.Mesh(ball, skin); th.scale.set(.09, .09, .17); th.position.set(-s * .22, .02, -1.36); a.add(f, h, th); a.rotation.y = s * .42; body.add(a); return a; });
    g.visible = false; scene.add(g);
    return { g, body, arms, head, k, s: 0, want: 0, a: 0, reach: 0 };
  };

  /* state */
  const S = { theta: 0, omega: 0, target: null, idx: 0, served: -1, serveWanted: true, grabbing: false, px: 0, py: 0, mode: 'hero', intro: 0, spill: 99, nextCloth: null, scrollTurn: 0, night: 0, edge: 60, guests: 0, bites: 0, endMix: 0 };
  const C = { x: 0, z: 2.4, half: 8.6, tilt: .36 }, T = { ...C };
  let W = 1, H = 1, aspect = 1.6, raf = 0, last = 0, awake = true, visible = true, idle = 0;
  const reduced = opts.reduced;

  const VIEWS = {
    hero: () => aspect > 1.05 ? { x: 0, z: 2.3, half: Math.max(9, 5.95 * aspect), tilt: .40 } : { x: 0, z: 4.0, half: Math.max(4.1, 8.8 * aspect), tilt: .30 },
    lay: () => aspect > 1.05 ? { x: -5.9, z: .1, half: Math.max(16.6, 10.4 * aspect), tilt: .02 } : { x: 0, z: 10.4, half: Math.max(10.6, 20.4 * aspect), tilt: .02 },
    end: () => aspect > 1.05 ? { x: -4.0, z: 4.3, half: Math.max(8.4, 5.25 * aspect), tilt: .44 } : { x: 0, z: 2.9, half: Math.max(4.6, 9.4 * aspect), tilt: .34 },
  };
  function setMode(m) { if (S.mode === m && T.set) return; S.mode = m; Object.assign(T, VIEWS[m]()); T.set = true; wake(); }
  function resize() {
    const r = canvas.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); aspect = W / H; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    cam.aspect = aspect; cam.updateProjectionMatrix(); Object.assign(T, VIEWS[S.mode]()); wake();
  }
  function placeCam() {
    const hh = C.half / aspect, d = hh / Math.tan(cam.fov * Math.PI / 360);
    const ox = S.mode === 'lay' ? 0 : S.px * .9, oy = S.mode === 'lay' ? 0 : S.py * .7;
    cam.position.set(C.x + ox, Math.cos(C.tilt) * d, C.z + Math.sin(C.tilt) * d + oy); cam.up.set(0, 0, -1); cam.lookAt(C.x, 0, C.z);
  }
  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -.5), hit = new THREE.Vector3();
  const toWorld = (cx, cy) => { const r = canvas.getBoundingClientRect(); v2.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); ray.setFromCamera(v2, cam); return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, z: hit.z } : null; };
  const toScreen = (x, y, z) => { const v = new THREE.Vector3(x, y, z).project(cam); return { x: (v.x + 1) / 2 * W, y: (1 - v.y) / 2 * H }; };

  const slotAngle = (i) => i * STEP + S.theta; // 0 is straight in front of you
  const nearest = () => ((Math.round(-S.theta / STEP) % N) + N) % N;
  function setCloth(i, quick) {
    const d = DISHES[i], u = cloth.material.uniforms;
    if (S.clothIdx === i) return; S.clothIdx = i;
    if (S.spill < 40) { u.a1.value.copy(u.a2.value); u.b1.value.copy(u.b2.value); u.p1.value = u.p2.value; }
    u.a2.value.copy(rgb(d.cloth[0])); u.b2.value.copy(rgb(d.cloth[1])); u.p2.value = PATTERNS[d.pattern];
    if (quick || reduced) { u.a1.value.copy(u.a2.value); u.b1.value.copy(u.b2.value); u.p1.value = u.p2.value; S.spill = 99; } else S.spill = .2;
  }
  function serve(i) { if (S.served === i) return; S.served = i; setCloth(i); opts.onServe?.(i); wake(); }
  function goTo(i, turns = 0) {
    const want = -i * STEP; let d = wrap(want - S.theta); d += turns * TAU * (d >= 0 ? 1 : -1);
    S.target = S.theta + d; S.from = S.theta; S.t0 = performance.now(); S.dur = reduced ? 1 : 520 + Math.min(1400, Math.abs(d) * 420); S.omega = 0; if (S.served !== i) S.served = -1; wake();
  }
  const step = (k) => goTo((((S.target !== null ? Math.round(-S.target / STEP) : nearest()) + k) % N + N) % N);

  /* dragging: the board turns with the finger */
  function bind(el) {
    let a0 = 0, id = null, moved = 0, lt = 0, sx = 0, sy = 0, w0 = null;
    const ang = (e) => { const w = toWorld(e.clientX, e.clientY); return w ? Math.atan2(w.x, w.z) : a0; };
    el.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('a,button,input,label,select,textarea,form,[data-nodrag]')) return;
      w0 = toWorld(e.clientX, e.clientY); if (!w0 || Math.hypot(w0.x, w0.z) > 8.4) { w0 = null; return; }
      id = e.pointerId; a0 = ang(e); moved = 0; lt = performance.now(); sx = e.clientX; sy = e.clientY; S.omega = 0; S.target = null; wake();
    });
    addEventListener('pointermove', (e) => {
      if (id !== e.pointerId) return;
      if (!S.grabbing) { if (Math.hypot(e.clientX - sx, e.clientY - sy) < 6) return; S.grabbing = true; el.classList.add('is-grabbing'); S.served = -1; try { el.setPointerCapture(id); } catch { /* gone */ } a0 = ang(e); lt = performance.now(); return; }
      const a = ang(e), now = performance.now(), d = clamp(wrap(a - a0), -.5, .5), dt = Math.max(8, now - lt) / 1000; a0 = a; lt = now; moved += Math.abs(d); S.theta += d; S.omega = mix(S.omega, d / dt, .45); wake();
    });
    const up = (e) => {
      if (id !== e.pointerId) return; id = null; el.classList.remove('is-grabbing');
      if (S.grabbing) { S.grabbing = false; if (performance.now() - lt > 90) S.omega = 0; S.omega = clamp(S.omega, -9, 9); if (reduced) S.omega = 0; opts.onSpin?.(); wake(); } else if (e.type === 'pointerup' && w0) {
        const r = Math.hypot(w0.x, w0.z); if (S.served >= 0 && Math.hypot(w0.x, w0.z - SERVE_Z) < PLATE * SERVE_S) { opts.onPick?.(S.served); return; }
        if (r > 2.7 && r < 5.2) { const i = ((Math.round((Math.atan2(w0.x, w0.z) - S.theta) / STEP) % N) + N) % N; goTo(i); opts.onSpin?.(); }
      }
    };
    addEventListener('pointerup', up); addEventListener('pointercancel', up);
  }
  addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; S.tx = e.clientX / innerWidth * 2 - 1; S.ty = e.clientY / innerHeight * 2 - 1; wake(); }, { passive: true });

  /* guests */
  function setGuests(n, items) {
    while (people.length < n) people.push(makePerson(people.length));
    people.forEach((p, i) => { p.want = i < n ? 1 : 0; p.goal = i / n * TAU; if (i < n && p.s < .02) p.a = p.goal; });
    S.guests = n; const on = new Set(items?.map((x) => x.id)); plates.forEach((p) => { p.lay = on.size ? (on.has(p.d.id) ? 1 : 0) : 1; }); wake();
  }

  /* loop */
  const ease = (t) => 1 - Math.pow(1 - t, 3), back = (t) => { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
  let slow = 0, frames = 0, acc = 0;
  function frame(now) {
    raf = 0; if (!visible) return;
    const dt = Math.min(.05, (now - last) / 1000 || .016); last = now; const t = now / 1000; shared.uTime.value = t;
    // quality follows the machine
    acc += dt; frames++; if (acc > 1.2) { const f = frames / acc; if (f < 42 && dpr > .8) { if (++slow > 1) { dpr = Math.max(.8, dpr * .82); slow = 0; renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); } } else slow = 0; acc = 0; frames = 0; }
    let busy = false;
    S.intro = Math.min(1.6, S.intro + dt);
    // turn
    if (S.grabbing) busy = true;
    else if (S.target !== null) { const k = clamp((now - S.t0) / S.dur), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; S.theta = mix(S.from, S.target, e); if (k >= 1) { S.target = null; S.theta = -nearest() * STEP + Math.round((S.theta + nearest() * STEP) / TAU) * TAU; if (S.mode !== 'lay') serve(nearest()); } busy = true; }
    else if (Math.abs(S.omega) > .42) { S.theta += S.omega * dt; S.omega *= Math.exp(-dt * 1.15); busy = true; }
    else { const i = nearest(), off = wrap(-i * STEP - S.theta); S.omega = 0; if (Math.abs(off) > .002) { S.theta += off * (1 - Math.exp(-dt * 7)); busy = true; if (Math.abs(off) < .05 && S.served < 0 && S.mode !== 'lay') serve(i); } else if (S.served < 0 && S.mode !== 'lay' && S.intro > .5) serve(i); }
    if (S.mode === 'lay' && !reduced && !S.grabbing && S.target === null && Math.abs(S.omega) < .45) { S.theta += dt * .09; S.served = -1; busy = true; }
    // camera
    const ck = 1 - Math.exp(-dt * 4.2); for (const k of ['x', 'z', 'half', 'tilt']) { const d = T[k] - C[k]; if (Math.abs(d) > .002) { C[k] += reduced ? d : d * ck; busy = true; } }
    if (!reduced) { const a = (S.tx || 0) - S.px, b = (S.ty || 0) - S.py; if (Math.abs(a) + Math.abs(b) > .003) { S.px += a * (1 - Math.exp(-dt * 3)); S.py += b * (1 - Math.exp(-dt * 3)); busy = true; } }
    placeCam();
    // cloth, light, edge
    const u = cloth.material.uniforms; if (S.spill < 40) { S.spill += dt * (9 + S.spill * 1.8); busy = true; if (S.spill >= 40) { u.a1.value.copy(u.a2.value); u.b1.value.copy(u.b2.value); u.p1.value = u.p2.value; S.spill = 99; } } u.uSpill.value = S.spill;
    const nw = S.mode === 'end' ? 1 : 0; S.night += (nw - S.night) * (1 - Math.exp(-dt * 5)); if (Math.abs(nw - S.night) > .004) busy = true; shared.uNight.value = S.night; shared.uFlick.value = reduced ? 1 : .94 + .05 * Math.sin(t * 7.1) + .04 * Math.sin(t * 11.7 + 1.3);
    const ew = S.mode === 'lay' ? 8.05 : 60; S.edge = S.mode === 'lay' ? (S.edge > 30 ? 14 : S.edge + (ew - S.edge) * ck) : (S.edge < 40 ? S.edge + dt * 60 : 60); u.uEdge.value = S.edge;
    // plates
    board.rotation.y = S.theta; let sv = null;
    plates.forEach((p, i) => {
      const want = S.served === i && S.mode !== 'lay' ? 1 : 0; const sp = reduced ? 99 : (want ? 3.1 : 4.4); p.serve = want ? Math.min(1, p.serve + dt * sp) : Math.max(0, p.serve - dt * sp); if (p.serve !== want) busy = true;
      const lay = S.mode === 'lay' ? (p.lay ?? 1) : 1; const dl = lay - p.show; if (Math.abs(dl) > .002) { p.show += reduced ? dl : Math.sign(dl) * Math.min(Math.abs(dl), dt * 2.6); busy = true; }
      const drop = reduced ? 1 : clamp((S.intro - .05 - i * .05) / .42); if (drop < 1) busy = true;
      const e = ease(p.serve), a = slotAngle(i), x = Math.sin(a) * ORBIT, z = Math.cos(a) * ORBIT, hump = Math.sin(p.serve * Math.PI) * 1.1;
      const fall = (1 - back(drop)) * 3.2 + (1 - ease(p.show)) * 3.4, sc = PLATE * mix(1, SERVE_S, e) * (drop < .02 ? 0 : 1) * mix(.0001, 1, ease(clamp(p.show * 1.6)));
      p.g.position.set(mix(x, 0, e), mix(.43, .47, e) + hump + Math.max(0, fall), mix(z, SERVE_Z, e)); p.g.scale.setScalar(Math.max(.0001, sc)); p.g.rotation.y = a * 1 + (S.served === i || p.serve > 0 ? 0 : 0); p.g.visible = sc > .001;
      const h = p.g.position.y - .43; shadowPos[i].set(p.g.position.x, p.g.position.z, sc > .01 ? sc : 0, clamp(h, 0, 3)); if (p.serve > .02 && (!sv || p.serve > sv.serve)) sv = p;
      const ea = S.mode === 'end' || S.night > .5 ? 1 : 0; p.m.uniforms.eaten.value = ea; p.m.uniforms.slice.value = ea && p.d.id === 'apple-tart' && S.bites < 4 ? .42 : 0; p.m.uniforms.bite.value = S.bites;
    });
    if (sv) u.uServe.value.set(sv.g.position.x, sv.g.position.z, PLATE * mix(1, SERVE_S, ease(sv.serve)) * smooth(sv.serve), clamp(sv.g.position.y - .2, 0, 2)); else u.uServe.value.z = 0;
    const st = sv && sv.d.hot && S.mode === 'hero' && !reduced ? clamp((sv.serve - .7) / .3) : 0, su = steam.material.uniforms.k; su.value += (st - su.value) * (1 - Math.exp(-dt * (st ? 1.6 : 8))); steam.visible = su.value > .01; if (steam.visible) { steam.position.set(0, 1.2, SERVE_Z); busy = true; }
    // people lean in as plates go by
    people.forEach((p) => {
      const w = S.mode === 'lay' ? p.want : 0; const d = w - p.s; if (Math.abs(d) > .003) { p.s += reduced ? d : d * (1 - Math.exp(-dt * (w ? 6 : 12))); busy = true; } p.g.visible = p.s > .02; if (!p.g.visible) return;
      const da = wrap(p.goal - p.a); p.a += reduced ? da : da * (1 - Math.exp(-dt * 6)); const o = 6.35 + (1 - p.s) * 5; p.g.position.set(Math.sin(p.a) * o, .02, Math.cos(p.a) * o); p.g.rotation.y = p.a; const tight = S.guests > 10 ? .8 : .9; p.g.scale.setScalar(tight);
      const near = plates.some((q) => q.show > .6 && Math.abs(wrap(slotAngle(q.i) - p.a)) < .1) ? 1 : 0; p.reach += (near - p.reach) * (1 - Math.exp(-dt * 4)); p.arms[p.k % 2].position.z = -.05 - p.reach * .55; p.body.position.z = 2.5 - p.reach * .22 + Math.sin(t * 1.3 + p.k * 2) * .03; p.head.parent.rotation.y = Math.sin(t * .6 + p.k) * .05;
    });
    if (S.mode === 'end' && !reduced) busy = true;
    renderer.render(scene, cam); opts.onFrame?.(api);
    idle = busy ? 0 : idle + 1; if (idle < 8) raf = requestAnimationFrame(frame);
  }
  const smooth = (x) => x * x * (3 - 2 * x);
  function wake() { idle = 0; if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }
  function setVisible(v) { if (v === visible) return; visible = v; if (v) wake(); else if (raf) { cancelAnimationFrame(raf); raf = 0; } }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (raf) { cancelAnimationFrame(raf); raf = 0; } } else wake(); });
  addEventListener('resize', resize);
  canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.documentElement.classList.add('no-gl'); });
  // build the shaders for the guests while nobody is looking, so the first scroll stays smooth
  setTimeout(() => { if (!people.length) people.push(makePerson(0)); people.forEach((p) => { p.g.visible = true; }); renderer.compileAsync(scene, cam).catch(() => 0); people.forEach((p) => { p.g.visible = p.s > .02; }); }, 1900);
  const api = { S, goTo, step, bind, setMode, setGuests, setVisible, resize, wake, toScreen, nearest, bite(n) { S.bites = n; wake(); }, start(i = 0, spin = 0) { S.theta = -i * STEP - spin; setCloth(i, true); resize(); Object.assign(C, T); if (spin) goTo(i); else S.intro = 1.6; wake(); }, SERVE: { z: SERVE_Z, r: PLATE * SERVE_S }, get fps() { return frames / acc; } };
  return api;
}
