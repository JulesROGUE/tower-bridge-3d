import * as THREE from 'three';
import D from './dimensions.js';
import { archedWall, box, boxY, lancetShape, octo, spire } from './helpers.js';

// Deux tours principales néogothiques : corps presque carré, quatre tourelles
// octogonales d'angle coiffées de clochetons, toit pyramidal d'ardoise à lucarnes,
// flèche dorée. La chaussée traverse chaque tour sous un grand arc brisé.

const HX = D.towerX / 2;
const HZ = D.towerZ / 2;

// Fenêtres : collecte des transformations, puis InstancedMesh (2 draw calls)
export class WindowSet {
  constructor() {
    this.items = [];
  }
  // face : '+x' | '-x' | '+z' | '-z' ; (px, pz) point de la face ; u décalage latéral
  add(face, px, pz, u, y0, w, h) {
    this.items.push({ face, px, pz, u, y0, w, h });
  }
  build(materials) {
    const shape = lancetShape(1, 1, 0.85);
    const pane = new THREE.ExtrudeGeometry(shape, { depth: 0.3, bevelEnabled: false, curveSegments: 6 });
    const frame = new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false, curveSegments: 6 });
    const n = this.items.length;
    const paneMesh = new THREE.InstancedMesh(pane, materials.glass, n);
    const frameMesh = new THREE.InstancedMesh(frame, materials.trim, n);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const e = new THREE.Euler();
    const pos = new THREE.Vector3();
    const sc = new THREE.Vector3();
    const rot = { '+z': 0, '-z': Math.PI, '+x': Math.PI / 2, '-x': -Math.PI / 2 };
    this.items.forEach((it, i) => {
      const ry = rot[it.face];
      e.set(0, ry, 0);
      q.setFromEuler(e);
      // direction latérale (x local) dans le monde
      const lx = Math.cos(ry);
      const lz = -Math.sin(ry);
      const nx = Math.sin(ry);
      const nz = Math.cos(ry);
      // vitre
      pos.set(it.px + lx * it.u - nx * 0.12, it.y0, it.pz + lz * it.u - nz * 0.12);
      sc.set(it.w, it.h, 1);
      m.compose(pos, q, sc);
      paneMesh.setMatrixAt(i, m);
      // encadrement
      pos.set(it.px + lx * it.u - nx * 0.08, it.y0 - 0.25, it.pz + lz * it.u - nz * 0.08);
      sc.set(it.w + 0.7, it.h + 0.6, 1);
      m.compose(pos, q, sc);
      frameMesh.setMatrixAt(i, m);
    });
    const g = new THREE.Group();
    paneMesh.receiveShadow = true;
    frameMesh.receiveShadow = true;
    frameMesh.castShadow = true;
    g.add(frameMesh, paneMesh);
    return g;
  }
}

// Ajoute une tour principale centrée en cx
export function addMainTower(parts, windows, cx) {
  const base = D.pierTop;
  const lowTop = D.lowerBlockTop;
  const archW = D.archHalfWidth * 2;
  const archSpring = D.archSpring - base;

  // --- Bloc inférieur percé du passage de la chaussée (faces ±x) ---
  for (const sx of [-1, 1]) {
    const wall = archedWall(D.towerZ, lowTop - base, archW, archSpring, D.archRadius, 1.4);
    wall.rotateY(Math.PI / 2);
    wall.translate(sx > 0 ? cx + HX - 1.4 : cx - HX, base, 0);
    parts.add('stone', wall);
    // voussure en retrait (encadrement de l'arc)
    const rim = archedWall(archW + 2.2, lowTop - base - 0.6, archW, archSpring, D.archRadius, 0.5);
    rim.rotateY(Math.PI / 2);
    rim.translate(sx > 0 ? cx + HX - 0.1 : cx - HX - 0.4, base, 0);
    parts.add('trim', rim);
  }
  for (const sz of [-1, 1]) {
    parts.add('stone', boxY(D.towerX - 2.6, HZ - D.archHalfWidth, base, lowTop, cx, sz * (D.archHalfWidth + (HZ - D.archHalfWidth) / 2)));
    // socle
    parts.add('granite', box(D.towerX + 1.2, 1.4, 3.4, cx, base + 0.7, sz * (HZ - 1.2)));
  }
  parts.add('stone', boxY(D.towerX - 2.6, archW, D.archSpring + 8.0, lowTop, cx, 0));

  // --- Corps ---
  parts.add('stone', boxY(D.towerX, D.towerZ, lowTop, D.bodyTop, cx, 0));
  // bandeaux (cordons)
  for (const y of [lowTop, 34.2, 42.8, 49.8]) {
    parts.add('trim', box(D.towerX + 0.5, 0.55, D.towerZ + 0.5, cx, y, 0));
  }
  // corniche et parapet ajouré (créneaux)
  parts.add('trim', box(D.towerX + 1.0, 0.9, D.towerZ + 1.0, cx, D.bodyTop + 0.2, 0));
  for (const sz of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      parts.add('stone', box(1.1, 1.2, 0.5, cx + i * 2.0, D.bodyTop + 1.2, sz * (HZ + 0.2)));
    }
  }
  for (const sx of [-1, 1]) {
    for (let i = -3; i <= 3; i++) {
      parts.add('stone', box(0.5, 1.2, 1.1, cx + sx * (HX + 0.2), D.bodyTop + 1.2, i * 2.3));
    }
  }

  // --- Tourelles d'angle octogonales ---
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const x = cx + sx * HX;
      const z = sz * HZ;
      parts.add('stone', octo(D.turretR, base, D.turretTop, x, z));
      for (const y of [lowTop, 34.2, 42.8, 49.8]) parts.add('trim', octo(D.turretR + 0.25, y - 0.3, y + 0.3, x, z));
      // couronnement
      parts.add('trim', octo(D.turretR + 0.45, D.turretTop - 0.6, D.turretTop + 0.5, x, z));
      // clocheton : petit étage octogonal ajouré puis flèche élancée
      parts.add('stone', octo(D.turretR - 0.45, D.turretTop + 0.5, D.turretTop + 2.6, x, z));
      parts.add('trim', octo(D.turretR - 0.2, D.turretTop + 2.6, D.turretTop + 3.0, x, z));
      parts.add('stone', spire(D.turretR - 0.25, D.turretTop + 3.0, D.pinnacleTop, x, z));
      parts.add('gold', spire(0.28, D.pinnacleTop - 0.2, D.pinnacleTop + 1.5, x, z, 6));
      // fines meurtrières sur les tourelles
      const ang = Math.atan2(sz, sx);
      windows.add(sz > 0 ? '+z' : '-z', x + Math.cos(ang) * 0.2, z + sz * (D.turretR * 0.95), 0, 45, 0.55, 2.6);
    }
  }

  // --- Toit pyramidal d'ardoise ---
  const roofHalf = 6.2;
  const roof = new THREE.ConeGeometry(roofHalf * Math.SQRT2, D.roofTop - (D.bodyTop + 0.6), 4, 1);
  roof.rotateY(Math.PI / 4);
  roof.scale(1, 1, (HZ - 1.3) / roofHalf);
  roof.translate(cx, (D.roofTop + D.bodyTop + 0.6) / 2, 0);
  parts.add('slate', roof);

  // Lucarnes à gâble sur les quatre pans
  const gable = new THREE.Shape();
  gable.moveTo(-2.4, 0);
  gable.lineTo(2.4, 0);
  gable.lineTo(0, 3.6);
  gable.lineTo(-2.4, 0);
  const addDormer = (face) => {
    const isX = face.includes('x');
    const sgn = face[0] === '+' ? 1 : -1;
    const y0 = D.bodyTop + 0.6;
    const y1 = y0 + 5.4;
    const outer = isX ? HX - 0.2 : HZ - 0.2;
    const depth = 3.4;
    const c = outer - depth / 2;
    if (isX) parts.add('stone', boxY(depth, 4.8, y0, y1, cx + sgn * c, 0));
    else parts.add('stone', boxY(4.8, depth, y0, y1, cx, sgn * c));
    const g = new THREE.ExtrudeGeometry(gable, { depth, bevelEnabled: false });
    g.translate(0, 0, -depth / 2);
    if (isX) g.rotateY(Math.PI / 2);
    g.translate(isX ? cx + sgn * c : cx, y1, isX ? 0 : sgn * c);
    parts.add('stone', g);
    // pinacles de part et d'autre du gâble
    for (const s of [-1, 1]) {
      const px = isX ? cx + sgn * outer : cx + s * 2.6;
      const pz = isX ? s * 2.6 : sgn * outer;
      parts.add('stone', octo(0.35, y0, y1 + 0.8, px, pz, 6));
      parts.add('stone', spire(0.45, y1 + 0.8, y1 + 3.2, px, pz, 6));
    }
    parts.add('gold', spire(0.25, y1 + 3.4, y1 + 5.0, isX ? cx + sgn * outer : cx, isX ? 0 : sgn * outer, 6));
    windows.add(face, isX ? cx + sgn * outer : cx, isX ? 0 : sgn * outer, 0, y0 + 0.9, 1.6, 3.6);
  };
  for (const face of ['+x', '-x', '+z', '-z']) addDormer(face);

  // Lanterne et flèche dorée
  parts.add('slate', octo(1.0, D.roofTop - 2.0, D.roofTop + 0.6, cx, 0));
  parts.add('gold', octo(1.2, D.roofTop + 0.6, D.roofTop + 0.9, cx, 0));
  parts.add('slate', spire(1.1, D.roofTop + 0.9, D.roofTop + 3.0, cx, 0));
  parts.add('gold', spire(0.28, D.roofTop + 2.8, D.finialTop, cx, 0, 6));
  const ball = new THREE.SphereGeometry(0.5, 10, 8);
  ball.translate(cx, D.roofTop + 3.2, 0);
  parts.add('gold', ball);

  // --- Fenêtres ---
  // faces côté fleuve (±z) : trois travées, baies géminées au centre
  for (const sz of [-1, 1]) {
    const face = sz > 0 ? '+z' : '-z';
    const pz = sz * HZ;
    // grande baie basse
    windows.add(face, cx, pz, -0.9, 13.0, 1.3, 6.5);
    windows.add(face, cx, pz, 0.9, 13.0, 1.3, 6.5);
    for (const [y0, h] of [[27.6, 5.0], [36.0, 5.0], [44.4, 4.2], [50.6, 1.9]]) {
      windows.add(face, cx, pz, -0.95, y0, 1.25, h);
      windows.add(face, cx, pz, 0.95, y0, 1.25, h);
      windows.add(face, cx, pz, -4.3, y0 + 0.6, 1.1, h - 1.0);
      windows.add(face, cx, pz, 4.3, y0 + 0.6, 1.1, h - 1.0);
    }
  }
  // faces dans l'axe du pont (±x) : au-dessus de l'arc
  for (const sx of [-1, 1]) {
    const face = sx > 0 ? '+x' : '-x';
    const px = cx + sx * HX;
    for (const [y0, h] of [[27.6, 5.0], [36.0, 5.0], [50.6, 1.9]]) {
      windows.add(face, px, 0, -0.95, y0, 1.25, h);
      windows.add(face, px, 0, 0.95, y0, 1.25, h);
      windows.add(face, px, 0, -3.6, y0 + 0.6, 1.0, h - 1.0);
      windows.add(face, px, 0, 3.6, y0 + 0.6, 1.0, h - 1.0);
    }
    windows.add(face, px, 0, 0, 44.6, 1.4, 3.6);
  }
}

// Pile en forme de coque, avant-becs pointus amont et aval
export function addPier(parts, cx) {
  const a = D.pierWidth / 2;
  const straight = D.pierLength / 2 - 8;
  const tip = D.pierLength / 2;
  const make = (k, y0, y1, key) => {
    const s = new THREE.Shape();
    s.moveTo(-a * k, -straight * k);
    s.lineTo(0, -tip * k);
    s.lineTo(a * k, -straight * k);
    s.lineTo(a * k, straight * k);
    s.lineTo(0, tip * k);
    s.lineTo(-a * k, straight * k);
    s.lineTo(-a * k, -straight * k);
    const g = new THREE.ExtrudeGeometry(s, { depth: y1 - y0, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    g.translate(cx, y0, 0);
    parts.add(key, g);
  };
  make(1.05, D.pierBottom, 1.5, 'granite');
  make(1.0, 1.5, D.pierTop - 0.6, 'granite');
  make(1.02, D.pierTop - 0.6, D.pierTop, 'trim');
}
