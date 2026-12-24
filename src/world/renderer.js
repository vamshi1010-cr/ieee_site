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
uniform float f,t,b,intro,v,push,grow;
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
 float s=mix(max(zA*grow,-zA),max(zB*grow,-zB),k)*(1.+arc*.9+e*.7);mat3 r=rot(dir+.01,(rnd.x-.5)*.26+(k*6.283)+b*7.+intro*8.+e*3.);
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

/* How sharp the picture is, and what share of the blocks is drawn. Every device starts at the top
   and moves down only if it cannot keep up. Fewer blocks are drawn larger, so shapes stay solid. */
const LEVELS = [
  { pixels: 1.5, share: 1 },
  { pixels: 1.25, share: 0.8 },
  { pixels: 1, share: 0.6 },
  { pixels: 0.8, share: 0.45 },
  { pixels: 0.55, share: 0.45 },
];

const CHANNELS = [
  ["p", "P", 3],
  ["c", "C", 3],
  ["z", "Z", 1],
  ["q", "Q", 1],
];

export function createRenderer(canvas) {
  const small = window.innerWidth < 861;
  const count = small ? 6000 : 12000;
  const renderer = new T.WebGLRenderer({
    canvas,
    alpha: true,
    stencil: false,
    antialias: true,
    powerPreference: "high-performance",
  });
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(38, 1, 0.1, 60);
  camera.position.z = 7;
  const halfView = 7 * Math.tan((19 * Math.PI) / 180);

  /* Each shape goes to the graphics card once. Changing shape then only switches between them. */
  const cache = {};
  const shape = (i) => {
    if (!cache[i]) {
      const s = makeShape(STOPS[i].key, count, STOPS[i].blocks);
      const buffers = {};
      CHANNELS.forEach(([name, source, size]) => {
        buffers[name] = new T.InstancedBufferAttribute(s[source], size);
      });
      cache[i] = { tilt: s.tilt, hub: s.hub, wave: s.wave, buffers };
    }
    return cache[i];
  };

  const cube = new T.BoxGeometry(1, 1, 1);
  const geometry = new T.InstancedBufferGeometry();
  geometry.index = cube.index;
  geometry.setAttribute("position", cube.attributes.position);
  geometry.setAttribute("normal", cube.attributes.normal);
  geometry.setAttribute(
    "rnd",
    new T.InstancedBufferAttribute(new Float32Array(count * 4).map(Math.random), 4)
  );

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
    grow: { value: 1 },
  };
  const material = new T.ShaderMaterial({ uniforms, vertexShader, fragmentShader });
  const mesh = new T.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const pivot = new T.Group();
  pivot.add(mesh);
  scene.add(pivot);

  let level = 0;
  let frames = 0;
  let spent = 0;

  let loaded = "";
  const load = (a, b) => {
    if (loaded === `${a}-${b}`) return;
    loaded = `${a}-${b}`;
    for (const [side, i] of [
      ["A", a],
      ["B", b],
    ]) {
      const { buffers, hub, wave } = shape(i);
      CHANNELS.forEach(([name]) => geometry.setAttribute(name + side, buffers[name]));
      uniforms["h" + side].value.set(hub[0], hub[1], wave);
    }
  };

  const api = {
    uniforms,
    prepare: shape,
    resize() {
      const { pixels, share } = LEVELS[level];
      const drawn = small ? Math.max(0.65, share) : share;
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixels));
      geometry.instanceCount = Math.round(count * drawn);
      uniforms.grow.value = 1 / Math.sqrt(drawn);
      renderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    },
    /* Called with the length of every frame. Steps down a level when they are too long. */
    pace(dt) {
      frames++;
      spent += dt;
      if (frames < 40) return;
      const average = spent / frames;
      frames = 0;
      spent = 0;
      if (average < 0.021 || level === LEVELS.length - 1) return;
      level = Math.min(LEVELS.length - 1, level + (average > 0.032 ? 2 : 1));
      api.resize();
    },
    render({ a, b, f, ease, place, spin, mouse, velocity, dt }) {
      load(a, b);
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
