/* The 3D objects, each built from simple solids and then sampled into thousands of small blocks.
   Geometry helpers take (geometry, position, rotation, colour index, spin, density). */
import * as T from "three";
import LAND from "./landDots.json";
import LOGO from "./logoDots.json";
import { SOCIETIES } from "../data/societies";

const rgb = (hex) => {
  const c = new T.Color(hex);
  return [c.r, c.g, c.b];
};
const V = (...a) => new T.Vector3(...a),
  box = (...a) => new T.BoxGeometry(...a),
  cyl = (a, b, h, o) => new T.CylinderGeometry(a, b, h, 28, 1, !!o),
  sph = (r, ...a) => new T.SphereGeometry(r, 24, 16, ...a),
  tor = (R, r, a = 6.2832) => new T.TorusGeometry(R, r, 10, 60, a);
const H = Math.PI / 2;
const rod = (a, b, r, c) => {
  const g = cyl(r, r, a.distanceTo(b)),
    q = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize());
  g.applyQuaternion(q);
  g.translate(...a.clone().add(b).multiplyScalar(0.5).toArray());
  return { g, c };
};
const at = (g, p = [0, 0, 0], r = [0, 0, 0], c = 0, sp = 0, w = 1) => {
  g.rotateX(r[0]);
  g.rotateY(r[1]);
  g.rotateZ(r[2]);
  g.translate(...p);
  return { g, c, sp, w };
};
const ext = (pts, d, hole) => {
  const s = new T.Shape(pts.map((p) => new T.Vector2(...p)));
  if (hole) {
    const h = new T.Path();
    h.absarc(0, 0, hole, 0, 6.2832, true);
    s.holes.push(h);
  }
  const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: false });
  g.translate(0, 0, -d / 2);
  return g;
};
function sample(parts, N, pal, o = {}) {
  const tri = [];
  let sum = 0;
  for (const p of parts) {
    const g = p.g.index ? p.g.toNonIndexed() : p.g,
      a = g.attributes.position;
    for (let i = 0; i < a.count; i += 3) {
      const t = [0, 1, 2].map((k) => V().fromBufferAttribute(a, i + k));
      const ar = (t[1].clone().sub(t[0]).cross(t[2].clone().sub(t[0])).length() / 2) * (p.w || 1);
      if (ar > 1e-7) {
        sum += ar;
        tri.push([sum, t, p]);
      }
    }
  }
  const P = new Float32Array(N * 3),
    C = new Float32Array(N * 3),
    Z = new Float32Array(N),
    Q = new Float32Array(N);
  /* Blocks just large enough to touch their neighbours, however many there are. */
  const scale = o.s || 1;
  const size = Math.min(0.075, Math.max(o.z || 0.044, Math.sqrt(sum / N) * scale * 1.12));
  let k = 0;
  for (let i = 0; i < N; i++) {
    const u = ((i + 0.5) / N) * sum;
    while (tri[k][0] < u && k < tri.length - 1) k++;
    const [, t, p] = tri[k];
    /* The R2 sequence spreads points evenly; plain random numbers leave clumps and holes. */
    let a = (0.5 + i * 0.7548776662) % 1,
      b = (0.5 + i * 0.569840291) % 1;
    if (a + b > 1) {
      a = 1 - a;
      b = 1 - b;
    }
    const [t0, t1, t2] = t;
    const c = 1 - a - b;
    P[i * 3] = (t0.x * c + t1.x * a + t2.x * b) * scale + (o.x || 0);
    P[i * 3 + 1] = (t0.y * c + t1.y * a + t2.y * b) * scale + (o.y || 0);
    P[i * 3 + 2] = (t0.z * c + t1.z * a + t2.z * b) * scale;
    C.set(pal[p.c || 0], i * 3);
    Z[i] = size * (0.88 + Math.random() * 0.24);
    Q[i] = p.sp || 0;
  }
  return shuffle({ P, C, Z, Q, hub: o.hub || [0, 0], wave: 0, tilt: o.tilt || [0.15, -0.45] });
}
/* Blocks before `keep` stay at the front, so they are drawn even at the lowest detail. */
function shuffle(s, keep = 0) {
  const n = s.Z.length;
  const order = new Uint32Array(n).map((_, i) => i);
  for (let i = n - 1; i > keep; i--) {
    const j = keep + Math.floor(Math.random() * (i + 1 - keep));
    const x = order[i];
    order[i] = order[j];
    order[j] = x;
  }
  const arrange = (from, width) => {
    const to = new Float32Array(from.length);
    for (let i = 0; i < n; i++)
      for (let k = 0; k < width; k++) to[i * width + k] = from[order[i] * width + k];
    return to;
  };
  return { ...s, P: arrange(s.P, 3), C: arrange(s.C, 3), Z: arrange(s.Z, 1), Q: arrange(s.Q, 1) };
}
const free = (N, f, o) => {
  const s = {
    P: new Float32Array(N * 3),
    C: new Float32Array(N * 3),
    Z: new Float32Array(N),
    Q: new Float32Array(N),
    hub: [0, 0],
    wave: 0,
    tilt: [0.15, -0.45],
    ...o,
  };
  for (let i = 0; i < N; i++) {
    const [p, c, z, q] = f(i);
    s.P.set(p, i * 3);
    s.C.set(c, i * 3);
    s.Z[i] = z;
    s.Q[i] = q || 0;
  }
  return shuffle(s, s.keep);
};
const M = {
  AESS: () => [
    at(box(0.72, 1, 0.72)),
    at(box(0.8, 0.12, 0.8), [0, 0.2, 0], [0, 0, 0], 1),
    ...[-1, 1].flatMap((s) =>
      [0, 1, 2]
        .map((i) => at(box(0.52, 0.86, 0.05), [s * (0.86 + i * 0.57), 0, 0], [0, 0, 0], 1))
        .concat(rod(V(s * 0.3, 0, 0), V(s * 2.2, 0, 0), 0.035, 0))
    ),
    at(
      new T.LatheGeometry(
        [0, 0.12, 0.24, 0.36, 0.48, 0.56].map((r) => new T.Vector2(r + 0.001, r * r * 0.9)),
        36
      ),
      [0, -1, 0],
      [Math.PI, 0, 0],
      0,
      0,
      1.5
    ),
    rod(V(0, -0.5, 0), V(0, -1.35, 0), 0.04, 1),
    rod(V(0, 0.5, 0), V(0, 1.05, 0), 0.03, 0),
    at(sph(0.09), [0, 1.1, 0], [0, 0, 0], 1, 0, 3),
  ],
  ComSoc: () => {
    const o = [];
    for (const [a, b] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      o.push(rod(V(a * 0.62, -1.6, b * 0.62), V(a * 0.09, 0.75, b * 0.09), 0.045, 0));
    for (let k = 0; k < 5; k++) {
      const y = -1.6 + k * 0.5,
        r = 0.62 - 0.113 * k * 1,
        r2 = 0.62 - 0.113 * (k + 1);
      for (const [a, b, c, d] of [
        [1, 1, 1, -1],
        [1, -1, -1, -1],
        [-1, -1, -1, 1],
        [-1, 1, 1, 1],
      ]) {
        o.push(rod(V(a * r, y, b * r), V(c * r2, y + 0.5, d * r2), 0.028, 0));
        o.push(rod(V(a * r, y, b * r), V(c * r, y, d * r), 0.028, 0));
      }
    }
    o.push(at(sph(0.16), [0, 0.95, 0], [0, 0, 0], 1, 0, 2));
    for (const r of [0.5, 0.9, 1.3])
      for (const s of [0, Math.PI])
        o.push(at(tor(r, 0.05, 1.5), [0, 0.95, 0], [0, 0, s - 0.75], 1));
    return o;
  },
  NANO: () => {
    const f = (1 + Math.sqrt(5)) / 2,
      v = [];
    for (const a of [-1, 1]) for (const b of [-f, f]) v.push(V(0, a, b), V(a, b, 0), V(b, 0, a));
    const w = [];
    v.forEach((p, i) =>
      v.forEach((q, j) => {
        if (i !== j && p.distanceTo(q) < 2.1)
          w.push(
            p
              .clone()
              .lerp(q, 1 / 3)
              .multiplyScalar(0.92)
          );
      })
    );
    const o = w.map((p) => at(sph(0.13), p.toArray(), [0, 0, 0], 1));
    w.forEach((p, i) =>
      w.forEach((q, j) => {
        if (j > i && p.distanceTo(q) < 0.66) o.push(rod(p, q, 0.045, 0));
      })
    );
    return o;
  },
  CAS: () => {
    const o = [at(box(2, 0.24, 2)), at(box(1.1, 0.1, 1.1), [0, 0.18, 0], [0, 0, 0], 1)];
    for (let i = 0; i < 9; i++)
      for (const s of [-1, 1]) {
        const k = -0.84 + i * 0.21;
        o.push(
          at(box(0.42, 0.06, 0.09), [s * 1.2, -0.02, k], [0, 0, 0], 1),
          at(box(0.07, 0.24, 0.09), [s * 1.4, -0.14, k], [0, 0, 0], 1),
          at(box(0.09, 0.06, 0.42), [k, -0.02, s * 1.2], [0, 0, 0], 1),
          at(box(0.09, 0.24, 0.07), [k, -0.14, s * 1.4], [0, 0, 0], 1)
        );
      }
    return o;
  },
  CS: () => {
    const o = [
      at(box(2.5, 1.55, 0.08), [0, 0.55, -0.55], [-0.18, 0, 0]),
      at(box(2.6, 0.1, 1.5), [0, -0.35, 0.3]),
    ];
    [
      [0.5, 0],
      [1, 0.25],
      [0.75, 0.5],
      [1.2, 0.5],
      [0.6, 0.25],
      [0.4, 0],
    ].forEach(([w, x], i) =>
      o.push(
        at(
          box(w, 0.085, 0.07),
          [-0.95 + x + w / 2, 0.55 + 0.5 - i * 0.2, -0.45 - (0.5 - i * 0.2) * 0.18],
          [0, 0, 0],
          1,
          0,
          2
        )
      )
    );
    for (let r = 0; r < 4; r++)
      for (let c = 0; c < 11; c++)
        o.push(
          at(box(0.15, 0.05, 0.13), [-0.98 + c * 0.196, -0.27, -0.2 + r * 0.19], [0, 0, 0], 1)
        );
    return o;
  },
  ES: () => [
    at(box(2.1, 0.09, 2.1), [0, 0.45, 0], [0, Math.PI / 4, 0]),
    at(cyl(0.72, 0.8, 0.62, 1), [0, 0.08, 0], [0, 0, 0], 0),
    at(cyl(0.09, 0.09, 0.08), [0, 0.54, 0], [0, 0, 0], 1, 0, 3),
    rod(V(0, 0.54, 0), V(1.15, 0.52, 0.55), 0.03, 1),
    rod(V(1.15, 0.52, 0.55), V(1.15, -0.45, 0.55), 0.03, 1),
    at(cyl(0.05, 0.15, 0.42), [1.15, -0.62, 0.55], [0, 0, 0], 1, 0, 2),
  ],
  PES: () => {
    const o = [
      at(cyl(0.06, 0.15, 2.5), [0, -0.75, -0.12]),
      at(box(0.24, 0.24, 0.56), [0, 0.55, -0.12]),
      at(sph(0.17), [0, 0.55, 0.2], [0, 0, 0], 1, 1),
    ];
    for (let i = 0; i < 3; i++) {
      const g = ext(
        [
          [0, -0.05],
          [0.25, -0.15],
          [1.35, -0.02],
          [1.35, 0.02],
          [0.2, 0.08],
          [0, 0.05],
        ],
        0.05
      );
      g.rotateZ(i * 2.0944 + 0.5);
      g.translate(0, 0.55, 0.2);
      o.push({ g, c: 1, sp: 1, w: 1.4 });
    }
    o.push(at(cyl(0.8, 0.95, 0.1), [0, -2, -0.12]));
    return o;
  },
  RAS: () => [
    at(cyl(0.62, 0.72, 0.24), [-0.5, -1.5, 0]),
    at(cyl(0.36, 0.46, 0.4), [-0.5, -1.2, 0], [0, 0, 0], 1),
    at(cyl(0.27, 0.27, 0.56), [-0.5, -0.85, 0], [H, 0, 0], 0),
    at(box(0.32, 1.45, 0.3), [-0.72, -0.13, 0], [0, 0, 0.3]),
    at(cyl(0.25, 0.25, 0.5), [-0.94, 0.62, 0], [H, 0, 0], 1),
    at(box(1.5, 0.26, 0.26), [-0.24, 0.86, 0], [0, 0, 0.33]),
    at(cyl(0.19, 0.19, 0.42), [0.5, 1.1, 0], [H, 0, 0], 1),
    at(box(0.2, 0.52, 0.2), [0.6, 0.8, 0], [0, 0, 0.2]),
    at(box(0.6, 0.1, 0.24), [0.66, 0.5, 0], [0, 0, 0], 1),
    at(box(0.1, 0.42, 0.2), [0.4, 0.28, 0], [0, 0, -0.12], 1),
    at(box(0.1, 0.42, 0.2), [0.92, 0.28, 0], [0, 0, 0.12], 1),
  ],
  WIE: () => {
    const n = 16,
      p = [];
    for (let i = 0; i < n; i++)
      [
        [-0.3, 0.92],
        [-0.17, 1.1],
        [0.17, 1.1],
        [0.3, 0.92],
      ].forEach(([o, r]) => {
        const a = ((i + o) * 6.2832) / n;
        p.push([r * Math.cos(a), r * Math.sin(a)]);
      });
    const g = ext(p, 0.34, 0.62);
    g.translate(0, 0.55, 0);
    return [
      { g, c: 0, sp: 0.35 },
      at(tor(0.75, 0.05), [0, 0.55, 0.2], [0, 0, 0], 1),
      at(box(0.26, 1.35, 0.26), [0, -1.02, 0], [0, 0, 0], 1),
      at(box(1, 0.26, 0.26), [0, -1.08, 0], [0, 0, 0], 1),
    ];
  },
  VTS: () => {
    const o = [
      at(
        ext(
          [
            [-1.5, -0.3],
            [1.5, -0.3],
            [1.55, 0.02],
            [1.35, 0.14],
            [0.75, 0.2],
            [0.3, 0.6],
            [-0.75, 0.6],
            [-1.2, 0.22],
            [-1.5, 0.14],
          ],
          1.15
        )
      ),
      at(
        ext(
          [
            [0.58, 0.22],
            [0.24, 0.54],
            [-0.2, 0.54],
            [-0.2, 0.22],
          ],
          1.2
        ),
        [0, 0, 0],
        [0, 0, 0],
        1
      ),
      at(
        ext(
          [
            [-0.3, 0.22],
            [-0.3, 0.54],
            [-0.7, 0.54],
            [-1.02, 0.22],
          ],
          1.2
        ),
        [0, 0, 0],
        [0, 0, 0],
        1
      ),
    ];
    for (const x of [-0.92, 0.92])
      for (const z of [-0.55, 0.55])
        o.push(
          at(cyl(0.32, 0.32, 0.24), [x, -0.34, z], [H, 0, 0], 0),
          at(cyl(0.17, 0.17, 0.28), [x, -0.34, z], [H, 0, 0], 1, 0, 2)
        );
    for (const r of [0.35, 0.62, 0.9]) o.push(at(tor(r, 0.04, 1.4), [0, 0.7, 0], [0, 0, 0.87], 1));
    return o;
  },
  trophy: () => [
    at(
      new T.LatheGeometry(
        [
          [0.001, -0.35],
          [0.18, -0.3],
          [0.55, 0.05],
          [0.72, 0.55],
          [0.76, 1.15],
          [0.7, 1.15],
          [0.62, 0.55],
        ].map((p) => new T.Vector2(...p)),
        40
      )
    ),
    at(cyl(0.09, 0.13, 0.5), [0, -0.55, 0], [0, 0, 0], 1),
    at(cyl(0.4, 0.5, 0.16), [0, -0.86, 0]),
    at(box(1.15, 0.42, 1.15), [0, -1.15, 0], [0, 0, 0], 1),
    at(tor(0.4, 0.06, 3.4), [0.74, 0.62, 0], [0, 0, -1.7], 1),
    at(tor(0.4, 0.06, 3.4), [-0.74, 0.62, 0], [0, 0, 1.44], 1),
  ],
  lock: () => [
    at(box(1.7, 1.35, 0.6), [0, -0.45, 0]),
    at(tor(0.56, 0.14, Math.PI), [0, 0.22, 0], [0, 0, 0], 1),
    at(cyl(0.14, 0.14, 0.3), [-0.56, 0.2, 0], [0, 0, 0], 1),
    at(cyl(0.14, 0.14, 0.3), [0.56, 0.2, 0], [0, 0, 0], 1),
    at(cyl(0.17, 0.17, 0.1), [0, -0.32, 0.31], [H, 0, 0], 1, 0, 3),
    at(box(0.12, 0.4, 0.08), [0, -0.55, 0.31], [0, 0, 0], 1, 0, 3),
  ],
  calendar: () => {
    const o = [
      at(box(2.3, 1.75, 0.16), [0, -0.25, 0]),
      at(box(2.3, 0.42, 0.2), [0, 0.84, 0], [0, 0, 0], 1),
    ];
    for (const x of [-0.65, 0.65]) o.push(at(cyl(0.07, 0.07, 0.4), [x, 1.1, 0]));
    for (let r = 0; r < 3; r++)
      for (let c = 0; c < 5; c++)
        o.push(
          at(box(0.26, 0.26, 0.08), [-0.8 + c * 0.4, 0.3 - r * 0.46, 0.11], [0, 0, 0], 1, 0, 1.6)
        );
    return o;
  },
  camera: () => [
    at(box(2.3, 1.35, 0.7), [0, -0.1, 0]),
    at(box(0.8, 0.3, 0.5), [0, 0.7, 0]),
    at(cyl(0.56, 0.56, 0.36), [0, -0.1, 0.45], [H, 0, 0], 1),
    at(cyl(0.36, 0.36, 0.2), [0, -0.1, 0.66], [H, 0, 0], 0),
    at(box(0.3, 0.12, 0.3), [-0.8, 0.63, 0], [0, 0, 0], 1, 0, 2),
    at(box(0.26, 0.16, 0.06), [0.8, 0.36, 0.36], [0, 0, 0], 1, 0, 2),
  ],
  404: () => {
    const o = [];
    for (const [x, r] of [
      [-1.75, -0.1],
      [1.75, 0.14],
    ]) {
      const p = [
        at(box(0.3, 1.75, 0.34), [0.38, 0, 0]),
        at(box(1.15, 0.3, 0.34), [0, -0.28, 0]),
        at(box(0.28, 1.05, 0.34), [-0.42, 0.3, 0], [0, 0, -0.12]),
      ];
      p.forEach((q) => {
        q.g.rotateZ(r);
        q.g.translate(x, 0, 0);
        o.push(q);
      });
    }
    const z = at(tor(0.62, 0.18), [0, 0, 0], [0, 0, 0], 1);
    z.g.scale(1, 1.28, 1);
    o.push(z);
    return o;
  },
  plane: () => {
    const t = (a, b, c, k) => {
      const g = new T.BufferGeometry();
      g.setAttribute("position", new T.Float32BufferAttribute([...a, ...b, ...c], 3));
      return { g, c: k };
    };
    const n = [1.7, 0.25, 0],
      b = [-1.35, -0.05, 0],
      k = [-1.1, -0.75, 0];
    return [t(n, b, [-1.5, 0.45, 1.25], 0), t(n, b, [-1.5, 0.45, -1.25], 0), t(n, b, k, 1)];
  },
};
export function makeShape(key, N, colours) {
  const pal = colours.map(rgb);
  const o = {
    404: { s: 0.78, tilt: [0.05, -0.12] },
    lock: { tilt: [0.12, -0.5] },
    calendar: { tilt: [0.12, -0.45] },
    camera: { tilt: [0.2, -0.5] },
    AESS: { s: 0.72, tilt: [0.35, -0.6] },
    ComSoc: { y: 0.1 },
    NANO: { s: 0.98 },
    CAS: { s: 1.05, tilt: [0.75, -0.6], z: 0.05 },
    CS: { tilt: [0.22, -0.5], s: 1.02 },
    ES: { s: 1.12, tilt: [0.42, -0.4] },
    PES: { s: 0.92, y: 0.35, hub: [0, 0.55 * 0.92 + 0.35], tilt: [0.05, -0.55] },
    RAS: { s: 1.02, y: 0.15, tilt: [0.12, -0.45] },
    WIE: { s: 0.98, y: 0.3, hub: [0, 0.55 * 0.98 + 0.3], tilt: [0.05, -0.5] },
    VTS: { s: 1.1, y: -0.15, tilt: [0.25, -0.65] },
    trophy: { s: 1.05 },
    plane: { tilt: [0.45, -0.7], z: 0.05 },
  }[key];
  if (M[key]) return sample(M[key](), N, pal, o);
  if (key === "SPS") {
    const n = Math.floor(Math.sqrt(N));
    return free(
      N,
      (i) => {
        const a = ((i % n) / n - 0.5) * 3.6,
          b = (Math.floor(i / n) / n - 0.5) * 3.6,
          r = Math.hypot(a, b) * 4.2 + 0.001,
          y = (Math.sin(r) / r) * 1.35;
        const k = Math.max(0, Math.min(1, y * 1.3 + 0.25));
        return [[a, y - 0.1, b], pal[0].map((c, j) => c * k + pal[1][j] * (1 - k)), 0.036, 0];
      },
      { wave: 1, tilt: [0.5, -0.6] }
    );
  }
  if (key === "globe") {
    const L = LAND,
      ring = SOCIETIES.map((q) => rgb(q.ring));
    return free(
      N,
      (i) => {
        if (i < N * 0.66) {
          const p = L[i % L.length],
            j = () => (Math.random() - 0.5) * 0.055,
            v = V(p[0] + j(), -p[1] + j(), p[2] + j())
              .normalize()
              .multiplyScalar(1.5 + Math.random() * 0.07);
          return [v.toArray(), pal[0], 0.034 + Math.random() * 0.018];
        }
        if (i < N * 0.8) {
          const y = 1 - 2 * Math.random(),
            r = Math.sqrt(1 - y * y),
            a = Math.random() * 6.2832;
          return [[1.44 * r * Math.cos(a), 1.44 * y, 1.44 * r * Math.sin(a)], pal[1], 0.022];
        }
        const k = i % 11,
          a = Math.random() * 6.2832,
          R = 1.72 + k * 0.036,
          q = V(R * Math.cos(a), (Math.random() - 0.5) * 0.02, R * Math.sin(a)).applyEuler(
            new T.Euler(0.35, 0, 0.42)
          );
        return [q.toArray(), ring[k], 0.024];
      },
      { tilt: [0.3, -1.3] }
    );
  }
  if (key === "logo") {
    const colours = LOGO.colours.map(rgb);
    const jitter = (size) => (Math.random() - 0.5) * size;
    /* The lettering has its own small blocks in a thin layer, always drawn and never enlarged
       (a negative size tells the shader so), which keeps it readable at every level of detail. */
    const letters = LOGO.letters.length * (N < 10000 ? 1 : 2);
    return free(
      N,
      (i) => {
        if (i < letters) {
          const [x, y] = LOGO.letters[i % LOGO.letters.length];
          return [[x, y, jitter(0.07)], colours[1], -0.021];
        }
        const [x, y, c] =
          LOGO.emblem[Math.floor(((i - letters) * LOGO.emblem.length) / (N - letters))];
        return [
          [x + jitter(0.008), y + jitter(0.008), jitter(0.1)],
          colours[c],
          (N < 10000 ? 0.023 : 0.0205) + Math.random() * 0.004,
        ];
      },
      { tilt: [0.03, -0.22], keep: letters }
    );
  }
  if (key === "field")
    return free(
      N,
      () => {
        const a = (Math.random() - 0.5) * 15,
          b = (Math.random() - 0.5) * 9;
        return [
          [a, -1.7 + Math.sin(a * 0.9) * 0.22 + Math.cos(b * 1.3) * 0.22, b],
          Math.random() < 0.12 ? pal[1] : pal[0],
          0.03 + Math.random() * 0.06,
        ];
      },
      { wave: 2, tilt: [0.12, 0] }
    );
}
