import * as T from "three";
import { STOPS } from "./stops";
import { makeShape } from "./shapes";
import { reducedMotion } from "./scroller";

/* Draws one instanced mesh of small blocks. Each block knows its place in two shapes (A and B)
   and the shader moves it between them as `f` goes from 0 to 1. */
const vertexShader = `
attribute vec3 pA,pB,cA,cB;
attribute float zA,zB,qA,qB;
attribute vec4 rnd;
uniform float f,t,b,intro,v,push;
uniform vec3 m,hA,hB;
varying vec3 vN,vC,vP;
mat3 rot(vec3 a,float s){a=normalize(a);float c=cos(s),i=1.-c;s=sin(s);return mat3(i*a.x*a.x+c,i*a.x*a.y+a.z*s,i*a.z*a.x-a.y*s,i*a.x*a.y-a.z*s,i*a.y*a.y+c,i*a.y*a.z+a.x*s,i*a.z*a.x+a.y*s,i*a.y*a.z-a.x*s,i*a.z*a.z+c);}
vec3 live(vec3 p,float q,vec3 h){float a=q*t*2.;vec2 d=p.xy-h.xy;p.xy=mix(p.xy,h.xy+vec2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a)),step(.001,q));
 if(h.z>1.5)p.y+=sin(p.x*1.1+t*1.3)*.2+cos(p.z*1.4-t)*.16;else if(h.z>.5){float r=length(p.xz);p.y=p.y*(.55+.45*cos(t*1.6))+sin(r*5.-t*4.)*.09;}return p;}
void main(){
  float k=smoothstep(rnd.x*.45,rnd.x*.45+.55,f),arc=sin(k*3.14159);
  vec3 A=live(pA,qA,hA),B=live(pB,qB,hB),p=mix(A,B,k);
 vec3 dir=rnd.yzw*2.-1.;p+=dir*arc*1.35;float sw=arc*2.4;p.xz=mat2(cos(sw),-sin(sw),sin(sw),cos(sw))*p.xz;
 p+=normalize(dir+.001)*(intro*(4.+rnd.x*9.));p*=1.+b*(.5+rnd.x*1.6);p+=dir*b*.7;
 vec4 w=modelMatrix*vec4(p,1.);vec2 d=w.xy-m.xy;float e=exp(-dot(d,d)*3.2)*push;w.xy+=normalize(d+.0001)*e*.42;w.z+=e*(rnd.y*1.1);w.y+=v*(rnd.z-.5)*.9;
 float s=mix(zA,zB,k)*(1.+arc*.9+e*.7);mat3 r=rot(dir+.01,(rnd.x-.5)*.26+(k*6.283)+b*7.+intro*8.+e*3.);
 vec3 o=r*position*s;mat3 mm=mat3(modelMatrix);mm[0]=normalize(mm[0]);mm[1]=normalize(mm[1]);mm[2]=normalize(mm[2]);vN=mm*r*normal;w.xyz+=mm*o;vP=w.xyz;vC=mix(cA,cB,k);gl_Position=projectionMatrix*viewMatrix*w;}`;

const fragmentShader = `varying vec3 vN,vC,vP;
void main(){
  vec3 n=normalize(vN),l=normalize(vec3(-.5,.9,.75));
  float d=max(dot(n,l),0.),u=n.y*.5+.5;
  float s=pow(max(dot(reflect(-l,n),normalize(cameraPosition-vP)),0.),24.);
  vec3 c=vC*(.3+.25*u+.68*d)+.22*s+vec3(.05)*u;
  gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`;

const CHANNELS = [
  ["p", "P", 3],
  ["c", "C", 3],
  ["z", "Z", 1],
  ["q", "Q", 1],
];

export function createRenderer(canvas) {
  const small = window.innerWidth < 861;
  const count = small ? 7000 : 16000;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.z = 7;
  const halfView = 7 * Math.tan((19 * Math.PI) / 180);

  const cache = {};
  const shape = (i) => (cache[i] ??= makeShape(STOPS[i].key, count, STOPS[i].blocks));

  const cube = new T.BoxGeometry(1, 1, 1);
  const geometry = new T.InstancedBufferGeometry();
  geometry.index = cube.index;
  geometry.setAttribute("position", cube.attributes.position);
  geometry.setAttribute("normal", cube.attributes.normal);
  geometry.instanceCount = count;
  const attribute = (name, size) =>
    geometry.setAttribute(
      name,
      new T.InstancedBufferAttribute(new Float32Array(count * size), size)
    );
  for (const side of ["A", "B"]) CHANNELS.forEach(([n, , size]) => attribute(n + side, size));
  attribute("rnd", 4);
  geometry.attributes.rnd.array.forEach((_, i, all) => (all[i] = Math.random()));

  const uniforms = {
    f: { value: 0 },
    t: { value: 0 },
    m: { value: new T.Vector3(99, 99, 0) },
    b: { value: 0 },
    hA: { value: new T.Vector3() },
    hB: { value: new T.Vector3() },
    intro: { value: reducedMotion() ? 0 : 1 },
    v: { value: 0 },
    push: { value: 0 },
  };
  const material = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const pivot = new T.Group();
  pivot.add(mesh);
  scene.add(pivot);

  /* On slower machines, trade sharpness for smooth movement. */
  let quality = 1;
  let slow = 0;

  let loaded = "";
  const load = (a, b) => {
    if (loaded === `${a}-${b}`) return;
    loaded = `${a}-${b}`;
    for (const [side, i] of [
      ["A", a],
      ["B", b],
    ]) {
      const s = shape(i);
      CHANNELS.forEach(([n, source]) => {
        const target = geometry.attributes[n + side];
        target.array.set(s[source]);
        target.needsUpdate = true;
      });
      uniforms["h" + side].value.set(s.hub[0], s.hub[1], s.wave);
    }
  };

  const api = {
    uniforms,
    prepare: shape,
    resize() {
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 1.75) * quality);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    },
    render({ a, b, f, ease, place, spin, mouse, velocity, dt }) {
      load(a, b);
      slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 2);
      if (slow > 45 && quality > 0.55) {
        quality -= 0.15;
        slow = 0;
        api.resize();
      }
      uniforms.f.value = f;
      uniforms.t.value += dt;
      uniforms.v.value = velocity;
      const [tiltA, tiltB] = [shape(a).tilt, shape(b).tilt];
      const mix = (i) => tiltA[i] + (tiltB[i] - tiltA[i]) * ease;
      const time = uniforms.t.value;
      const fieldness =
        (STOPS[a].key === "field" ? 1 - ease : 0) + (STOPS[b].key === "field" ? ease : 0);
      const still = 1 - Math.min(1, a === b ? fieldness / 2 : fieldness);
      const onGlobe = STOPS[a].key === "globe" && f < 0.5;
      const sway = onGlobe ? time * 0.13 : Math.sin(time * 0.55) * 0.38;
      pivot.position.set(place[0], place[1], 0);
      pivot.scale.setScalar(place[2]);
      pivot.rotation.set(
        mix(0) + spin.x - mouse.y * 0.16,
        mix(1) + (sway + spin.y + mouse.x * 0.28) * still,
        0
      );
      /* The push trails the cursor and fades in and out, so blocks part instead of snapping. */
      const { m, push } = uniforms;
      const follow = 1 - Math.exp(-dt * 11);
      const [mx, my] = [mouse.x * halfView * camera.aspect, mouse.y * halfView];
      if (push.value < 0.01) m.value.set(mx, my, 0);
      m.value.x += (mx - m.value.x) * follow;
      m.value.y += (my - m.value.y) * follow;
      push.value += ((mouse.active ? 1 : 0) - push.value) * (1 - Math.exp(-dt * 5));
      camera.position.x += (mouse.x * 0.18 - camera.position.x) * 0.05;
      camera.lookAt(0, 0, 0);
      renderer.render(scene, camera);
    },
    dispose() {
      geometry.dispose();
      material.dispose();
      renderer.dispose();
    },
  };
  return api;
}
