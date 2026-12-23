// How things look: one set of surface pictures (made from CC0 photographs), and the light of the sky in every material.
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
export const L = { plain: 0, brick: 1, plank: 2, tile: 3, seam: 4, concrete: 5, asphalt: 6, grass: 7, gravel: 8, snow: 9, rock: 10, wood: 11, plaster: 12, plate: 13, window: 14, wave: 15 };
const SCALE = [0.5, 0.5, 0.5, 0.3, 0.8, 0.28, 0.75, 0.5, 0.6, 0.35, 0.09, 0.9, 0.4, 0.4, 1, 0.1];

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
export async function picture(name) { const q = await fetch(new URL(`../../tex/${name}.webp`, import.meta.url)); if (!q.ok) throw new Error('picture ' + name + ' ' + q.status); return createImageBitmap(await q.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); }
const pixels = b => { const c = document.createElement('canvas'); c.width = b.width; c.height = b.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(b, 0, 0); return g.getImageData(0, 0, b.width, b.height).data; };
let ready = null;
const rest = () => new Promise(r => setTimeout(r));
// one row per surface in the pictures: colour against its own average, and height; the waves are worked out here
export function surfaces() {
  return ready ||= (async () => {
    const s = SMALL ? '-s' : '', got = Promise.all([picture('surface' + s), picture('height' + s)]), n = 256, A = noiseTile(n); await rest(); const B = noiseTile(n);
    const nd = new Uint8Array(n * n * 4); for (let i = 0; i < n * n; i++) { nd[i * 4] = A[i] * 255; nd[i * 4 + 1] = B[i] * 255; nd[i * 4 + 2] = (1 - Math.abs(A[i] * 2 - 1)) * 255; nd[i * 4 + 3] = 255; }
    const nt = new THREE.DataTexture(nd, n, n); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.magFilter = THREE.LinearFilter; nt.minFilter = THREE.LinearMipmapLinearFilter; nt.generateMipmaps = true; nt.needsUpdate = true; U.uNoi.value = nt;
    const [ci, hi] = await got, rows = ci.height / S, data = new Uint8Array(S * S * 4 * (rows + 1)); data.set(pixels(ci)); await rest(); const h = pixels(hi); for (let i = 0; i < h.length; i += 4) data[i + 3] = h[i]; await rest();
    const k = S / n, at = (x, y) => A[((y + n) % n) * n + (x + n) % n]; for (let y = 0, o = S * S * 4 * rows; y < S; y++) for (let x = 0; x < S; x++) { const X = x / k | 0, Y = y / k | 0; data[o++] = 128 + (at(X + 2, Y) - at(X - 2, Y)) * 420; data[o++] = 128 + (at(X, Y + 2) - at(X, Y - 2)) * 420; data[o++] = at(X, Y) * 255; data[o++] = 255; }
    const t = new THREE.DataArrayTexture(data, S, S, rows + 1); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = SMALL ? 2 : 8; t.needsUpdate = true; U.uLay.value = t;
  })();
}

// ---------- shared shader parts ----------
export const PARS = `
uniform vec3 uTop,uLow,uGnd,uSun,uDir,uHaze;uniform vec2 uHz;uniform float uAmb,uWet,uGlow,uT,uMirK;uniform mat4 uMirM;uniform highp sampler2DArray uLay;uniform sampler2D uNoi,uMir;
// a surface: colour against its average, and height
vec4 surf(vec2 p,float l){vec4 t=texture(uLay,vec3(p,l));return vec4(t.rgb*t.rgb*4.,t.a);}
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
  iblIrradiance+=PI*skyAll(inverseTransformDirection(geometryNormal,viewMatrix))*aoc;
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
      .replace('void main() {', `${PARS}\nvoid main(){float occ=1.,aoc=1.;`)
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
  color: `${PICK} q*=uSc[int(ly)];vec4 tx=surf(q,ly);vec3 ma=texture2D(uNoi,vec2(vOp.x+vOp.z*.7,vOp.y+vOp.z*.3)*.06).rgb;
    diffuseColor.rgb*=tx.rgb*(.84+.32*ma.r);float dirt=${grime ? 'smoothstep(1.9,.25,vOp.y)*(.35+.65*smoothstep(.3,.7,ma.g+tx.a*.25-.1))*.62' : '0.'};
    if(ly>8.5&&ly<9.5)diffuseColor.rgb*=mix(vec3(.74,.82,.94),vec3(1.06,1.03,.99),smoothstep(.3,.7,texture2D(uNoi,q*.22).r*.7+ma.g*.3));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.085,.065),dirt);`,
  rough: `roughnessFactor=clamp(vMat.x*(1.2-.2*min(tx.g,2.)),.04,1.);metalnessFactor=vMat.y*(1.-dirt);roughnessFactor=mix(roughnessFactor,.85,dirt);
    {float up=clamp(vOn.y,0.,1.),w=uWet*(.35+.65*up);diffuseColor.rgb*=1.-.3*w*(1.-vMat.y);roughnessFactor=mix(roughnessFactor,min(roughnessFactor,.16),w*.8);}`,
  normal: `if(ly>8.5&&ly<9.5){float sw=texture2D(uNoi,q*.22).r;normal=bend(normal,0.,dFdx(sw),dFdy(sw),.5);}` + (SMALL ? `normal=bend(normal,0.,dFdx(tx.a),dFdy(tx.a),ly<.5?.004:.02);` : `{vec2 ax=dFdx(q),ay=dFdy(q);normal=bend(normal,tx.a,texture(uLay,vec3(q+ax,ly)).a,texture(uLay,vec3(q+ay,ly)).a,ly<.5?.003:.022);}`)
});
const part = (grime, o = {}) => { const m = dress(new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), everyday(grime)); m.userData.u = { uSc: V(SCALE) }; return m; };
export const paint = part(0), machine = part(1), herd = part(0); // herd: for rows of copies
// modelled parts bring their own shade; dirt gathers low down and in the corners. k: 1 for bodies, 0 for things that turn
const solid = (k, o = {}) => { const e = everyday(0), m = dress(new THREE.MeshStandardMaterial({ vertexColors: true, ...o }), { ...e, key: 'solid' + k, vpars: e.vpars + 'attribute float ao;varying float vAo;', vert: e.vert + 'vAo=ao;', pars: e.pars + 'varying float vAo;',
  color: e.color.replace('float dirt=0.;', `aoc=mix(vAo*vAo,vAo,.45);occ*=smoothstep(.1,.85,vAo);float dirt=(${k ? 'smoothstep(1.5,.3,vOp.y)*.42' : '.20'}+(1.-vAo)*.35)*smoothstep(.25,.75,ma.g+tx.a*.3-.1);`) }); m.userData.u = { uSc: V(SCALE) }; return m; };
export const body = solid(1), wheel = solid(0);
// window glass: dark, clear when you look straight in, a mirror at a flat angle
export const pane = dress(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, roughness: 0.05 }), {
  key: 'pane', vpars: 'attribute vec4 mat;varying float vCl;', vert: 'vCl=color.r;', pars: 'varying float vCl;', color: 'float clr=step(.3,vCl);diffuseColor.rgb=mix(vec3(.012,.018,.020),vec3(.03),clr);', rough: 'roughnessFactor=.05;',
  end: 'float fz=pow(1.-max(dot(normalize(cameraPosition-vWp),normalize(inverseTransformDirection(normal,viewMatrix))),0.),4.);gl_FragColor.a=clamp(mix(.50,.10,clr)+.65*fz+dot(gl_FragColor.rgb,vec3(.3))*.6,0.,1.);' });
// windows and lamps: dark glass by day, lit at night
export const glow = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.12 }), {
  key: 'glow', vpars: 'attribute vec4 mat;varying vec4 vMat;', vert: 'vMat=mat;', pars: 'varying vec4 vMat;',
  color: `vec3 lit=diffuseColor.rgb;${PICK}vec2 w=q*.9+floor(vOp.xz*.11)*.25;float pane=surf(w*.25,14.).g,room=texture2D(uNoi,vOp.xz*.37+vOp.y*.21).r;diffuseColor.rgb=vec3(.035,.045,.05);`,
  end: `gl_FragColor.rgb+=lit*pow(pane,1.3)*(.55+.8*room)*uGlow*vMat.w;`
});
glow.userData.u = {};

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
    vec4 g1=surf(q*.5,7.),g2=surf(q.yx*.083,7.);float hgt=g1.a;
    vec3 c=diffuseColor.rgb*mix(vec3(1.),g1.rgb,.9)*mix(vec3(1.),g2.rgb,.75)*(.72+.56*m1.r)*mix(vec3(1.),vec3(1.16,1.0,.66),.25+m2.g*.6)*vec3(.94,.86,.80);float ro=.95;
    if(vMx.z>.01){float rw=.5+.5*sin((q.x*.86+q.y*.5)*5.2+m2.r*1.5);c=mix(c,c*mix(vec3(.62,.60,.5),vec3(1.12),smoothstep(.25,.75,rw)),vMx.z*smoothstep(120.,30.,length(vWp-cameraPosition)));}
    if(vMx.y>.01){vec4 s=surf(q*.6,8.);float k=smoothstep(.25,.75,vMx.y+m2.r*.5-.25);c=mix(c,vec3(.43,.37,.27)*s.rgb,k);hgt=mix(hgt,s.a,k);}
    float slope=1.-wn.y,rk=0.;if(vMx.w>.01){rk=smoothstep(.20,.42,slope+(m2.r-.5)*.22+(m1.g-.5)*.2)*vMx.w;vec2 rq=vec2(vWp.x+vWp.z*.6,vWp.y*1.1);vec3 m5=texture2D(uNoi,vec2(rq.x*.018,rq.y*.034+rq.x*.006)).rgb;vec4 r1=surf(rq*.045,10.),r2=surf(rq*.21,10.);
      float crk=smoothstep(.07,.0,abs(m5.r-.5))+smoothstep(.05,.0,abs(m5.g-.47))*.7;vec3 rc=mix(vec3(.125,.13,.145),vec3(.21,.19,.17),smoothstep(.35,.65,m5.b))*(.35+r1.rgb*.75)*(.45+r2.rgb*.58)*(1.-.5*crk)*(.6+.8*m5.r);c=mix(c,rc,rk);hgt=mix(hgt,r2.a*.6+r1.a,rk);}
    float sn=0.;if(vMx.x>.005){vec4 s=surf(q*.16,9.);sn=smoothstep(.32,.62,vMx.x+(m2.r-.5)*.55+(hgt-.5)*.2)*(1.-rk*smoothstep(.40,.56,slope+(m2.g-.5)*.35+(texture2D(uNoi,vec2(vWp.x+vWp.z*.6,vWp.y*2.2)*.05).r-.5)*.75));c=mix(c,vec3(.64,.69,.76)*(.86+.14*s.g)*(.93+.12*m1.r),sn);hgt=mix(hgt,s.a*.7,sn);ro=mix(ro,.62,sn);}
    diffuseColor.rgb=c*(1.-.28*uWet*(1.-sn));`,
  rough: 'roughnessFactor=mix(ro,.5,uWet*(1.-sn)*.6);occ=.35;',
  normal: SMALL ? 'normal=bend(normal,0.,dFdx(hgt),dFdy(hgt),.05);' : 'normal=bend(normal,0.,dFdx(hgt),dFdy(hgt),mix(.05,.09,sn)+rk*.5);'
});

export const road = dress(new THREE.MeshStandardMaterial({ roughness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), {
  key: 'road', vpars: 'attribute vec2 rs;varying vec2 vRs;', vert: 'vRs=rs;', pars: 'varying vec2 vRs;',
  color: `vec2 q=vWp.xz;float z=vWp.z-.1,az=abs(z),dst=length(vWp-cameraPosition);vec3 m1=texture2D(uNoi,q*.021).rgb,m2=texture2D(uNoi,q*.13).rgb,m3=texture2D(uNoi,q*.6).rgb;
    vec4 a1=surf(q*.75,6.),a2=surf(q.yx*.27,6.);float hgt=a1.a;
    vec3 c=vec3(.085,.087,.092)*(.35+a1.rgb*.68)*(.62+a2.rgb*.4)*(.72+.56*m1.r);float ro=.92;
    // two worn tracks in each lane, oil between them, a mended strip now and then
    float ln=abs(az-1.75),tr=exp(-pow((ln-.95)/.30,2.));c*=mix(1.,.70+.15*m2.r,tr);ro-=tr*.14;c*=1.-.28*exp(-pow(ln/.28,2.))*m2.g;
    float pt=step(.80,texture2D(uNoi,vec2(floor(q.x/11.)*.173,floor(z*.28)*.31)).r);c*=1.-.28*pt;
    float ck=smoothstep(.035,.0,abs(m1.b-.93+(m3.r-.5)*.05))*step(.45,m1.g);c*=1.-.6*ck*smoothstep(60.,15.,dst);hgt-=ck*.5;
    // painted lines, chipped
    float dash=step(fract(q.x/9.),.40),l=smoothstep(.085,.07,az)*dash+smoothstep(.085,.07,abs(az-3.45));float wear=smoothstep(.24,.50,a1.a*.45+m3.r*.5+.16-tr*.1);l*=mix(wear,.75,smoothstep(20.,70.,dst));
    c=mix(c,vec3(.66,.65,.60)*(.75+.35*m2.r),l*.92);ro=mix(ro,.6,l);
    // broken edge, gravel, earth
    vec4 gv=surf(q*.7,8.);float ed=smoothstep(3.72,3.95,az+(m3.r-.5)*.3+(m2.r-.5)*.4);c=mix(c,vec3(.23,.205,.165)*gv.rgb*.95*(.7+.5*m2.g),ed);hgt=mix(hgt,gv.a*1.6,ed);ro=mix(ro,.98,ed);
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
    color: `vec2 q=vWp.xz;float dst=length(vWp-cameraPosition);vec3 w1=texture(uLay,vec3(q*.045+vec2(uT*.010,uT*.006),15.)).rgb,w2=texture(uLay,vec3(q.yx*.13+vec2(-uT*.020,uT*.013),15.)).rgb,w3=texture(uLay,vec3(q*.41+vec2(uT*.05,-uT*.03),15.)).rgb;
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
