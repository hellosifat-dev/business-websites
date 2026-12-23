// Trees, bushes and grass: pictures of real models that turn towards the eye, lit by the same sky and sun as everything else.
import * as THREE from '../../vendor/three.min.js';
import { SMALL, U, dress, picture } from './look.js';

export const PLANTS = { size: [2048, 1760], firA0: [0,0,254,546,16.16], firA2: [260,0,254,546,16.16], firB1: [520,0,295,546,11.99], snow0: [821,0,254,546,16.15], snow1: [1081,0,254,546,16.15], snow2: [1341,0,295,546,11.97], snow3: [1642,0,396,546,11.97], lime0: [0,552,500,640,12.8], lime1: [506,552,520,640,12.69], poplar0: [1032,552,200,640,15.97], poplar1: [1238,552,180,640,16.04], birch0: [1424,552,250,640,11.75], birch1: [1680,552,250,640,11.34], bush0: [0,1198,442,272,2.45], bush1: [448,1198,442,272,2.49], bush2: [896,1198,298,272,2.8], tuft0: [0,1476,525,274,0.69], tuft1: [531,1476,445,274,0.78], tuft2: [982,1476,502,274,0.68], tuft3: [1490,1476,548,274,0.64] };

let mat = null, dep = null, loading = null; const V = v => ({ value: v }), u = { uCol: V(null), uOut: V(null), uFace: V(null) };
export function loadPlants() {
  return loading ||= (async () => {
    const s = SMALL ? '-s' : '', [c, a, n] = await Promise.all([picture('plants' + s), picture('plants-a' + s), picture('plants-n')]);
    const tex = (b, srgb) => { const t = new THREE.Texture(b); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; t.needsUpdate = true; return t; };
    u.uCol.value = tex(c, true); u.uOut.value = tex(a); u.uFace.value = tex(n);
  })();
}
// a card stands on its foot and turns round it; dir: towards the eye, or towards the sun when the shadow is drawn
const TURN = dir => `vec3 foot=(modelMatrix*vec4(instanceMatrix[3].xyz,1.)).xyz,to=${dir};to.y=0.;to=normalize(to+vec3(0.,0.,1e-4));vec3 side=vec3(to.z,0.,-to.x);
  float bow=sin(uT*1.2+foot.x*.35+foot.z*.2)*.012+sin(uT*2.9+foot.x)*.004;
  transformed=side*(position.x*spr.w+bow*position.y*position.y)+vec3(0.,position.y,0.);`;
const HEAD = 'attribute vec4 cut;attribute vec4 spr;varying vec2 vCut;varying vec3 vSide;varying vec4 vUp;', UV = 'vCut=vec2(cut.x+(position.x*spr.x+.5)*cut.z,cut.y+(1.-position.y)*cut.w);vUp=vec4(position.x*2.,position.y,spr.x,spr.y);';
function materials() {
  if (mat) return;
  const [W, H] = PLANTS.size, d = SMALL ? 2 : 1;
  mat = dress(new THREE.MeshStandardMaterial({ roughness: 0.85, alphaTest: 0.42, alphaToCoverage: true, shadowSide: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.ZeroFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor }), {
    key: 'plant', vpars: HEAD, vert: TURN('cameraPosition-foot') + UV + 'vSide=side;', pars: 'varying vec2 vCut;varying vec3 vSide;varying vec4 vUp;uniform sampler2D uCol,uOut,uFace;',
    color: `{vec2 dx=dFdx(vCut)*vec2(${W / d}.,${H / d}.),dy=dFdy(vCut)*vec2(${W / d}.,${H / d}.);float far=max(0.,.5*log2(max(dot(dx,dx),dot(dy,dy))));diffuseColor.rgb*=texture2D(uCol,vCut).rgb;diffuseColor.a=min(1.,texture2D(uOut,vCut).r*(1.+far*.32));diffuseColor.rgb*=mix(.72,1.,max(smoothstep(0.,.12,vUp.y),vUp.w*.6))*(1.-.22*uWet);}`,
    rough: 'roughnessFactor=mix(.88,.5,uWet);occ=.35;',
    normal: 'vec3 fa=texture2D(uFace,vCut).rgb*2.-1.,wn=normalize(vSide*(fa.x*vUp.z*1.3+vUp.x*.9)+vec3(0.,fa.y*1.3+.25+vUp.y*.5,0.)+cross(vSide,vec3(0.,1.,0.))*max(fa.z,.15));wn=normalize(mix(wn,vec3(0.,1.,0.),vUp.w*.72));normal=normalize((viewMatrix*vec4(wn,0.)).xyz);',
    light: 'outgoingLight+=diffuseColor.rgb*uSun*.16*pow(max(dot(normalize(vWp-cameraPosition),uDir),0.),3.);'
  });
  mat.userData.u = u;
  dep = new THREE.MeshDepthMaterial({ side: THREE.DoubleSide }); dep.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u, { uT: U.uT }); sh.vertexShader = 'uniform float uT;' + HEAD + '\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n${TURN('vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2])')}${UV}`);
    sh.fragmentShader = 'varying vec2 vCut;uniform sampler2D uOut;\n' + sh.fragmentShader.replace('#include <alphatest_fragment>', 'if(texture2D(uOut,vCut).r<.4)discard;');
  };
}
const cards = [];
// list: [x, y, z, size, height]; kinds: pictures to choose from; h: height in metres at size 1
export function plants(list, kinds, h, { shadow = true, wide = 1, tint = null, vary = 0.3, low = false } = {}) {
  materials(); const card = cards[+low] ||= (() => { const g = new THREE.PlaneGeometry(1, 1, 1, low ? 1 : 3); g.translate(0, 0.5, 0); g.deleteAttribute('uv'); return g; })();
  const g = card.clone(), n = list.length, cut = new Float32Array(n * 4), spr = new Float32Array(n * 4), m = new THREE.InstancedMesh(g, mat, n), M = new THREE.Matrix4(), c = new THREE.Color(), [W, H] = PLANTS.size, e = 1.5;
  list.forEach(([x, y, z, s = 1, sy = s], i) => {
    const q = Math.abs(Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1, r = Math.abs(Math.sin(x * 39.3 + z * 11.1) * 9631.7) % 1, p = PLANTS[kinds[Math.floor(q * kinds.length)]], t = h * sy, a = p[2] / p[3] * s / sy * wide;
    M.makeScale(t, t, t).setPosition(x, y, z); m.setMatrixAt(i, M); cut.set([(p[0] + e) / W, (p[1] + e) / H, (p[2] - e * 2) / W, (p[3] - e * 2) / H], i * 4); spr.set([r > 0.5 ? 1 : -1, +low, 0, a], i * 4);
    const v = 1 - vary / 2 + r * vary; c.setRGB(v * (0.94 + q * 0.16), v, v * (0.9 + r * 0.12)); if (tint) c.multiply(tint); m.setColorAt(i, c);
  });
  g.setAttribute('cut', new THREE.InstancedBufferAttribute(cut, 4)); g.setAttribute('spr', new THREE.InstancedBufferAttribute(spr, 4)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.5, 0), 0.5 + wide * 0.6);
  m.customDepthMaterial = dep; m.castShadow = shadow; m.receiveShadow = false; m.computeBoundingSphere(); return m;
}
// long rows are split so that only the part in view is drawn
export function rows(list, kinds, h, o = {}, step = 90) {
  const g = new THREE.Group(), by = {}; for (const p of list) (by[Math.floor(p[0] / step)] ||= []).push(p); for (const b of Object.values(by)) g.add(plants(b, kinds, h, o)); return g;
}
