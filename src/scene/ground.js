import * as THREE from 'three';
import D from '../model/dimensions.js';
import { Parts, box, boxY, rng } from '../model/helpers.js';

// Contexte au sol (vue aérienne de référence) : la Tamise, quais de pierre,
// promenades arborées, immeubles génériques bas en retrait des berges, deux bateaux.

function facadeTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#3a4450';
  for (let y = 10; y < 128; y += 21) {
    for (let x = 8; x < 128; x += 20) g.fillRect(x, y, 10, 12);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

function facadeLights() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#000000';
  g.fillRect(0, 0, 128, 128);
  let s = 11;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 10; y < 128; y += 21) {
    for (let x = 8; x < 128; x += 20) {
      if (r() < 0.45) {
        g.fillStyle = r() < 0.5 ? '#ffd08a' : '#ffe6b8';
        g.fillRect(x, y, 10, 12);
      }
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createGround() {
  const group = new THREE.Group();
  const mats = {
    water: new THREE.MeshStandardMaterial({ color: '#5f7572', roughness: 0.32, metalness: 0.1 }),
    quay: new THREE.MeshStandardMaterial({ color: '#8d8677', roughness: 0.95 }),
    paving: new THREE.MeshStandardMaterial({ color: '#b9b2a2', roughness: 0.95 }),
    grass: new THREE.MeshStandardMaterial({ color: '#6f8f4e', roughness: 1 }),
    road: new THREE.MeshStandardMaterial({ color: '#5a5e62', roughness: 0.95 }),
    hull: new THREE.MeshStandardMaterial({ color: '#f1f1ee', roughness: 0.6 }),
    cabin: new THREE.MeshStandardMaterial({ color: '#28507a', roughness: 0.5 }),
  };

  // La Tamise
  const water = new THREE.Mesh(new THREE.PlaneGeometry(5000, 5000), mats.water);
  water.rotation.x = -Math.PI / 2;
  water.receiveShadow = true;
  group.add(water);

  const parts = new Parts();
  const gy = D.groundY;
  const edge = D.abutFaceX + 2;
  for (const sx of [-1, 1]) {
    // berge (mur de quai + terre-plein)
    const w = 1600;
    parts.add('quay', boxY(w, 3000, -3, gy - 0.2, sx * (edge + w / 2), 0));
    parts.add('paving', boxY(w, 3000, gy - 0.2, gy, sx * (edge + w / 2), 0));
    // promenade + pelouses
    for (const sz of [-1, 1]) {
      parts.add('grass', boxY(26, 140, gy, gy + 0.15, sx * (edge + 22), sz * 95));
      parts.add('grass', boxY(60, 70, gy, gy + 0.15, sx * (edge + 90), sz * 70));
    }
    // rues
    parts.add('road', boxY(800, 14, gy, gy + 0.06, sx * 665, 0));
    parts.add('road', boxY(16, 1400, gy, gy + 0.06, sx * 272, 0));
  }
  group.add(parts.build(mats, { castShadow: false }));

  // Immeubles génériques (pas de bâtiment réel identifiable)
  const facade = facadeTexture();
  const lights = facadeLights();
  const bMat = new THREE.MeshStandardMaterial({ map: facade, roughness: 0.9, emissiveMap: lights, emissive: '#000000' });
  const r = rng(42);
  const blocks = [];
  const palette = ['#b3876b', '#9b6a52', '#cdbb9c', '#d6cfc2', '#a7a39b', '#8c5a45', '#c4b08e'];
  for (const sx of [-1, 1]) {
    for (let gx = 0; gx < 9; gx++) {
      for (let gz = -9; gz <= 9; gz++) {
        const x = sx * (edge + 48 + gx * 44 + r() * 8);
        const z = gz * 46 + r() * 8;
        if (Math.abs(z) < 26) continue; // rampe d'accès
        if (Math.abs(Math.abs(x) - 272) < 26) continue; // rue le long des quais
        if (Math.abs(x) < edge + 120 && Math.abs(z) < 120 && r() < 0.6) continue; // espaces verts
        const h = 12 + r() * 22 + (gx > 4 ? r() * 14 : 0);
        blocks.push({ x, z, w: 26 + r() * 12, d: 26 + r() * 12, h, c: palette[Math.floor(r() * palette.length)] });
      }
    }
  }
  const bGeo = new THREE.BoxGeometry(1, 1, 1);
  bGeo.translate(0, 0.5, 0);
  const inst = new THREE.InstancedMesh(bGeo, bMat, blocks.length);
  const m = new THREE.Matrix4();
  const col = new THREE.Color();
  blocks.forEach((b, i) => {
    m.compose(new THREE.Vector3(b.x, gy, b.z), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d));
    inst.setMatrixAt(i, m);
    inst.setColorAt(i, col.set(b.c));
  });
  inst.castShadow = true;
  inst.receiveShadow = true;
  group.add(inst);

  // Arbres le long des quais
  const trees = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      for (let i = 0; i < 12; i++) trees.push([sx * (edge + 8), sz * (30 + i * 11)]);
      for (let i = 0; i < 9; i++) trees.push([sx * (edge + 36 + r() * 14), sz * (36 + i * 14 + r() * 4)]);
    }
  }
  const trunkGeo = new THREE.CylinderGeometry(0.35, 0.5, 4, 6);
  trunkGeo.translate(0, 2, 0);
  const crownGeo = new THREE.IcosahedronGeometry(3.6, 1);
  crownGeo.translate(0, 6.6, 0);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: '#5a4636' }), trees.length);
  const crowns = new THREE.InstancedMesh(
    crownGeo,
    new THREE.MeshStandardMaterial({ color: '#58783e', roughness: 1, flatShading: true }),
    trees.length,
  );
  trees.forEach(([x, z], i) => {
    const s = 0.85 + r() * 0.4;
    m.compose(new THREE.Vector3(x, gy, z), new THREE.Quaternion(), new THREE.Vector3(s, s, s));
    trunks.setMatrixAt(i, m);
    crowns.setMatrixAt(i, m);
  });
  crowns.castShadow = true;
  group.add(trunks, crowns);

  // Deux bateaux-promenade
  const boats = new Parts();
  for (const [x, z, a] of [[62, 48, 0.08], [-70, -120, -0.1]]) {
    const hull = box(30, 2.2, 7, 0, 0.6, 0);
    const cab = box(20, 2.4, 6, -1, 2.9, 0);
    const deck = box(22, 0.3, 6.4, -1, 4.25, 0);
    for (const g of [hull, cab, deck]) {
      g.rotateY(Math.PI / 2 + a);
      g.translate(x, 0, z);
    }
    boats.add('hull', hull);
    boats.add('cabin', cab);
    boats.add('hull', deck);
  }
  group.add(boats.build(mats));

  // Reflets des projecteurs sur l'eau (visibles la nuit seulement)
  const c = document.createElement('canvas');
  c.width = 32;
  c.height = 256;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, 'rgba(255,200,120,0.85)');
  grad.addColorStop(0.5, 'rgba(255,190,110,0.35)');
  grad.addColorStop(1, 'rgba(255,180,100,0)');
  g.fillStyle = grad;
  g.fillRect(0, 0, 32, 256);
  const side = g.createLinearGradient(0, 0, 32, 0);
  g.globalCompositeOperation = 'destination-in';
  side.addColorStop(0, 'rgba(0,0,0,0)');
  side.addColorStop(0.5, 'rgba(0,0,0,1)');
  side.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = side;
  g.fillRect(0, 0, 32, 256);
  const glowTex = new THREE.CanvasTexture(c);
  glowTex.colorSpace = THREE.SRGBColorSpace;
  const glowMat = new THREE.MeshBasicMaterial({
    map: glowTex,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });
  const glows = new THREE.Group();
  for (const [x, w, l] of [[-D.towerCenterX, 16, 120], [D.towerCenterX, 16, 120]]) {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(w, l), glowMat);
    p.rotation.x = -Math.PI / 2;
    p.position.set(x, 0.05, 27 + l / 2);
    glows.add(p);
  }
  glows.visible = false;
  group.add(glows);

  return {
    group,
    setNight(night) {
      mats.water.color.set(night ? '#1d3150' : '#5f7572');
      mats.water.emissive.set(night ? '#0c1a30' : '#000000');
      glows.visible = night;
      bMat.emissive.set(night ? '#ffffff' : '#000000');
      bMat.emissiveIntensity = night ? 0.9 : 0;
    },
  };
}
