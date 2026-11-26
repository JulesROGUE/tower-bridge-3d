import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

// Collecteur de géométries : on accumule des pièces par matériau puis on fusionne
// (un seul draw call par matériau).
export class Parts {
  constructor() {
    this.map = new Map();
  }
  add(key, geometry) {
    if (!this.map.has(key)) this.map.set(key, []);
    this.map.get(key).push(geometry);
    return geometry;
  }
  build(materials, { castShadow = true, receiveShadow = true } = {}) {
    const group = new THREE.Group();
    for (const [key, list] of this.map) {
      const geo = merge(list);
      if (key === 'stone' || key === 'granite') boxUV(geo, 1 / 8);
      const mesh = new THREE.Mesh(geo, materials[key]);
      mesh.name = key;
      mesh.castShadow = castShadow;
      mesh.receiveShadow = receiveShadow;
      group.add(mesh);
    }
    return group;
  }
}

export function merge(list) {
  const clean = list.map((g) => {
    let geo = g.index ? g.toNonIndexed() : g;
    for (const name of Object.keys(geo.attributes)) {
      if (!['position', 'normal', 'uv'].includes(name)) geo.deleteAttribute(name);
    }
    if (!geo.attributes.uv) {
      const n = geo.attributes.position.count;
      geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
    }
    if (!geo.attributes.normal) geo.computeVertexNormals();
    return geo;
  });
  return mergeGeometries(clean, false);
}

// UV projetées en coordonnées monde (assises de pierre à l'échelle réelle)
export function boxUV(geo, scale) {
  const p = geo.attributes.position;
  const n = geo.attributes.normal;
  const uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    let u;
    let v;
    if (ay >= ax && ay >= az) {
      u = p.getX(i);
      v = p.getZ(i);
    } else if (ax >= az) {
      u = p.getZ(i);
      v = p.getY(i);
    } else {
      u = p.getX(i);
      v = p.getY(i);
    }
    uv.setXY(i, u * scale, v * scale);
  }
  uv.needsUpdate = true;
}

// Boîte centrée en (x, y, z)
export function box(w, h, d, x = 0, y = 0, z = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  return g;
}

// Boîte posée : de y0 à y1
export function boxY(w, d, y0, y1, x = 0, z = 0) {
  return box(w, y1 - y0, d, x, (y0 + y1) / 2, z);
}

// Poutre entre deux points (section w × h)
const _up = new THREE.Vector3(0, 0, 1);
export function beam(p1, p2, w = 0.5, h = 0.5) {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const g = new THREE.BoxGeometry(w, h, len);
  const q = new THREE.Quaternion().setFromUnitVectors(_up, dir.normalize());
  const m = new THREE.Matrix4().compose(
    new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5),
    q,
    new THREE.Vector3(1, 1, 1),
  );
  g.applyMatrix4(m);
  return g;
}

// Prisme octogonal (tourelles)
export function octo(r, y0, y1, x, z, sides = 8) {
  const g = new THREE.CylinderGeometry(r, r, y1 - y0, sides, 1);
  g.rotateY(Math.PI / sides);
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}

// Flèche (pyramide) à n pans
export function spire(r, y0, y1, x, z, sides = 8) {
  const g = new THREE.ConeGeometry(r, y1 - y0, sides, 1);
  g.rotateY(Math.PI / sides);
  g.translate(x, (y0 + y1) / 2, z);
  return g;
}

// Arc brisé : ajoute au chemin un arc de largeur w, naissance à ys, rayon r (>= w/2)
// en partant du piédroit droit (cx + w/2, ys) jusqu'au piédroit gauche.
export function pointedArc(path, cx, ys, w, r) {
  const half = w / 2;
  const a = Math.acos((r - half) / r);
  path.absarc(cx + half - r, ys, r, 0, a, false);
  path.absarc(cx - half + r, ys, r, Math.PI - a, Math.PI, false);
}

// Forme de baie en lancette (largeur w, hauteur totale h)
export function lancetShape(w, h, r = w * 0.85) {
  const half = w / 2;
  const rise = Math.sqrt(r * r - (r - half) * (r - half));
  const ys = h - rise;
  const s = new THREE.Shape();
  s.moveTo(-half, 0);
  s.lineTo(half, 0);
  s.lineTo(half, ys);
  pointedArc(s, 0, ys, w, r);
  s.lineTo(-half, 0);
  return s;
}

export function archHeight(w, r) {
  const half = w / 2;
  return Math.sqrt(r * r - (r - half) * (r - half));
}

// Mur percé d'un arc brisé, dans le plan (u, v), extrudé sur depth.
// Renvoie une géométrie dont l'épaisseur est selon +Z local.
export function archedWall(width, height, archW, archSpring, archR, depth) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(width / 2, height);
  s.lineTo(-width / 2, height);
  s.lineTo(-width / 2, 0);
  const hole = new THREE.Path();
  hole.moveTo(-archW / 2, 0);
  hole.lineTo(archW / 2, 0);
  hole.lineTo(archW / 2, archSpring);
  pointedArc(hole, 0, archSpring, archW, archR);
  hole.lineTo(-archW / 2, 0);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 });
  return g;
}

// Pseudo-aléatoire reproductible
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
