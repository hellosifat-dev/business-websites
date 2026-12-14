// What the place is made of: pictures of tiles, boxes and holds, and the foam. The runner stays a drawing; everything she touches is real.
import { THREE } from './rig.js';

/** An image that calls back once, when it can be drawn. */
const kept = {};
export function pic(name, done) { const i = kept[name] ||= Object.assign(new Image(), { src: `img/${name}.webp`, decoding: 'async' }); if (done && !(i.complete && i.naturalWidth)) i.addEventListener('load', done, { once: true }); return i; }
const ok = (i) => i.complete && i.naturalWidth;

/** A plywood box of any size: both edges keep their width, the middle is cropped. x, y is the top left corner, u is pixels in a metre. */
export function boxArt(c, name, x, y, w, h, u) {
  const i = pic(name); if (!ok(i)) return; const W = i.naturalWidth, k = W / u, e = .07 * W, sh = Math.min(i.naturalHeight, h * k), m = Math.min(W - 2 * e, Math.max(2, w * k - 2 * e)), p = e / k;
  c.drawImage(i, 0, 0, e, sh, x, y, p + .6, h); c.drawImage(i, W - e, 0, e, sh, x + w - p - .6, y, p + .6, h); c.drawImage(i, e, 0, m, sh, x + p, y, w - 2 * p, h);
}
/** Fills a strip with tiles of one size. The scaled wall is made once; after that it only slides. */
export function tiles(c, name, size, dx, y, w, h, dy = 0) {
  const i = pic(name); if (!ok(i)) return false; const P = Math.max(12, Math.round(size * 12)), H = Math.ceil(h); let k = i['s' + P];
  if (!k || k.height < H) { k = i['s' + P] = document.createElement('canvas'); k.width = P; k.height = H; const q = k.getContext('2d'); q.imageSmoothingQuality = 'high'; for (let t = dy % P - (dy > 0 ? P : 0); t < H; t += P) q.drawImage(i, 0, t, P, P); }
  for (let x = ((dx % P) + P) % P - P; x < w; x += P) { const a = Math.max(x, 0), b = Math.min(x + P, w); if (b > a) c.drawImage(k, a - x, 0, b - a, h, a, y, b - a, h); } return true;
}
/** The soft shadow that whatever is on the canvas now throws on the wall behind it. */
const low = document.createElement('canvas'), lc = low.getContext('2d');
export function shade(c, dx, dy, a = .4) {
  const W = c.canvas.width, H = c.canvas.height, w = Math.ceil(W / 14), h = Math.ceil(H / 14); if (low.width < w || low.height < h) { low.width = Math.max(low.width, w); low.height = Math.max(low.height, h); }
  lc.globalCompositeOperation = 'copy'; lc.imageSmoothingQuality = 'high'; lc.drawImage(c.canvas, 0, 0, w, h); lc.globalCompositeOperation = 'source-in'; lc.fillStyle = '#04222b'; lc.fillRect(0, 0, w, h);
  const o = c.globalCompositeOperation; c.globalCompositeOperation = 'destination-over'; c.globalAlpha = a; c.imageSmoothingEnabled = true; c.drawImage(low, 0, 0, w, h, dx, dy, W, H); c.globalAlpha = 1; c.globalCompositeOperation = o;
}
/** Fine speckle for concrete and closed cell foam, made once. */
export function speckle(size, n, dark, light, big = 0) {
  const k = document.createElement('canvas'); k.width = k.height = size; const c = k.getContext('2d'); let s = 7; const r = () => (s = s * 16807 % 2147483647) / 2147483647;
  for (let i = 0; i < n; i++) { const x = r() * size, y = r() * size, q = big && r() > .985 ? big * (.5 + r()) : .5 + r() * .9; c.fillStyle = r() > .5 ? dark : light; for (const a of [0, -size]) for (const b of [0, -size]) { c.beginPath(); c.ellipse(x + a, y + b, q * (1 + r() * 0), q * .8, s, 0, 7); c.fill(); } }
  return k.toDataURL();
}

/* ---------- foam: open cells, soft corners, and the cubes shade each other ---------- */
export function foam(stage, small) {
  const size = { value: new THREE.Vector4(1, 1, 0, 0) }, depth = { value: null }, unit = { value: 100 };
  const mat = new THREE.ShaderMaterial({ uniforms: { uS: size, uD: depth, uU: unit }, vertexShader: `attribute vec3 tint;varying vec3 vC,vL,vN,vA,vB,vW;void main(){mat3 r=mat3(instanceMatrix);float s=length(r[0]);vC=tint;vL=position;vN=r*normal/s;vA=normal;vB=vec3(instanceMatrix[3].x*3.7,instanceMatrix[3].y,0.);vec4 w=instanceMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `precision highp float;varying vec3 vC,vL,vN,vA,vB,vW;uniform vec4 uS;uniform sampler2D uD;uniform float uU;
float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float zAt(vec2 m){vec2 q=(gl_FragCoord.xy-uS.zw+m*uU)/uS.xy;return 9.9-texture2D(uD,q).r*29.9;}
void main(){vec3 a=abs(vL),e=smoothstep(.40,.5,a);vec3 b=e*sign(vL)*(1.-abs(vA));vec3 n=normalize(vN+mat3(1.)*(vN*0.));
 vec3 dx=dFdx(vL),dy=dFdy(vL);vec3 wx=dFdx(vW),wy=dFdy(vW); // turn the bevel from the cube into the room
 float det=dot(vA,cross(dx,dy));vec3 T=vec3(0);for(int i=0;i<3;i++){vec3 ax=vec3(i==0,i==1,i==2);if(abs(dot(ax,vA))>.5)continue;float u=dot(cross(ax,dy),vA)/det,v=dot(cross(dx,ax),vA)/det;T+=dot(b,ax)*normalize(wx*u+wy*v);}
 vec3 s=vL*.36+vB;float c1=n3(s*150.),c2=n3(s*62.),c3=n3(s*9.);n=normalize(n+T*.75+(vec3(c1,c2,n3(s*150.+5.))-.5)*.26);
 float z=vW.z,ao=0.,sh=1.;vec3 L=normalize(vec3(-.5,.72,.62));float j=h(vec3(gl_FragCoord.xy,1.));
 for(int i=0;i<TAPS;i++){float f=(float(i)+j)/float(TAPS),t=f*21.+j*6.28;float r=.03+.30*f;float d=zAt(vec2(cos(t),sin(t))*r)-z;ao+=smoothstep(.0,.10,d-.02)*(1.-.7*f);}
 ao/=float(TAPS)*.65;for(int i=1;i<=STEPS;i++){float t=(float(i)-j*.8)*.42/float(STEPS);float d=zAt(L.xy*t)-(z+L.z*t);sh=min(sh,1.-smoothstep(.0,.03,d-.012)*(1.-smoothstep(.5,.9,d))*(1.-.45*t/.42));}
 float k=max(dot(n,L),0.)*sh;float up=n.y*.5+.5;float occ=1.-clamp(ao*1.15,0.,.93);vec3 C=pow(vC,vec3(2.2))*(.80+.30*c3)*(.84+.24*smoothstep(.25,.7,c2)*smoothstep(.15,.6,c1));
 vec3 o=C*(k*vec3(1.65,1.58,1.46)+(mix(vec3(.12,.17,.19),vec3(.50,.56,.58),up))*occ);o+=C*C*.16*occ*(e.x+e.y+e.z-1.); // light gets a little way in at the corners
 o*=mix(.35,1.,smoothstep(.1,1.2,vW.y));o=o*(2.51*o+.03)/(o*(2.43*o+.59)+.14)*1.06;gl_FragColor=vec4(pow(clamp(o,0.,1.),vec3(1./2.2)),1.);}`, defines: { TAPS: small ? 6 : 14, STEPS: small ? 4 : 8 } });
  const flat = new THREE.MeshBasicMaterial({ colorWrite: false }); let rt = null;
  stage.moved = true; stage.pre = (r, W, H, RH) => { size.value.set(W, H, 0, RH - H); unit.value = stage.unit * stage.d; if (!stage.moved && rt?.width === Math.max(2, W >> 1) && rt.height === Math.max(2, H >> 1)) return; stage.moved = false; const w = Math.max(2, W >> 1), h = Math.max(2, H >> 1); if (!rt || rt.width !== w || rt.height !== h) { rt?.dispose(); rt = new THREE.WebGLRenderTarget(w, h, { depthTexture: new THREE.DepthTexture(w, h) }); depth.value = rt.depthTexture; }
    const S = stage.scene, hid = S.children.filter((o) => o.visible && !o.isInstancedMesh); hid.forEach((o) => { o.visible = false; }); depth.value = null; S.overrideMaterial = flat; r.setRenderTarget(rt); r.setScissorTest(false); r.clear(); r.render(S, stage.cam); r.setRenderTarget(null); S.overrideMaterial = null; hid.forEach((o) => { o.visible = true; }); depth.value = rt.depthTexture; };
  return mat;
}
