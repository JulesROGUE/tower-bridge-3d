import * as THREE from 'three';

// Couleurs relevées sur les photos de référence :
// pierre de Portland / granit clair (gris crème), granit plus sombre des piles,
// ardoise gris foncé des toits, acier peint bleu ciel et blanc, faîtes dorés.

function latticeTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const g = c.getContext('2d');
  g.clearRect(0, 0, 256, 128);
  const blue = '#4fa6d4';
  // membrures haute et basse
  g.fillStyle = blue;
  g.fillRect(0, 0, 256, 18);
  g.fillRect(0, 110, 256, 18);
  // montants
  for (let x = 0; x <= 256; x += 64) g.fillRect(x - 6, 0, 12, 128);
  // treillis blanc en quadrilobes
  g.strokeStyle = '#f2f5f7';
  g.lineWidth = 6;
  for (let x = 32; x < 256; x += 64) {
    g.beginPath();
    g.moveTo(x - 26, 22);
    g.lineTo(x + 26, 106);
    g.moveTo(x + 26, 22);
    g.lineTo(x - 26, 106);
    g.stroke();
    g.beginPath();
    g.arc(x, 64, 17, 0, Math.PI * 2);
    g.stroke();
    for (const [dx, dy] of [[0, -20], [0, 20], [-20, 0], [20, 0]]) {
      g.beginPath();
      g.arc(x + dx, 64 + dy, 8, 0, Math.PI * 2);
      g.stroke();
    }
  }
  // liseré blanc
  g.fillStyle = '#f2f5f7';
  g.fillRect(0, 16, 256, 4);
  g.fillRect(0, 108, 256, 4);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = THREE.RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

function stoneTexture() {
  // assises de pierre discrètes
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 128, 128);
  let seed = 7;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 128; y += 16) {
    for (let x = (y / 16) % 2 ? -16 : 0; x < 128; x += 32) {
      const v = 236 + Math.floor(r() * 18);
      g.fillStyle = `rgb(${v},${v - 2},${v - 6})`;
      g.fillRect(x + 1, y + 1, 30, 14);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function createMaterials() {
  const lattice = latticeTexture();
  const stoneMap = stoneTexture();
  const m = {
    stone: new THREE.MeshStandardMaterial({ color: '#d9d1bf', roughness: 0.9, map: stoneMap }),
    trim: new THREE.MeshStandardMaterial({ color: '#c7bda7', roughness: 0.85 }),
    granite: new THREE.MeshStandardMaterial({ color: '#a69d8b', roughness: 0.95, map: stoneMap }),
    slate: new THREE.MeshStandardMaterial({ color: '#545b63', roughness: 0.7, metalness: 0.1, flatShading: true }),
    gold: new THREE.MeshStandardMaterial({ color: '#d8a93a', roughness: 0.35, metalness: 0.8 }),
    steel: new THREE.MeshStandardMaterial({ color: '#4fa6d4', roughness: 0.55, metalness: 0.25 }),
    white: new THREE.MeshStandardMaterial({ color: '#eef2f4', roughness: 0.6 }),
    deck: new THREE.MeshStandardMaterial({ color: '#5c6166', roughness: 0.9 }),
    under: new THREE.MeshStandardMaterial({ color: '#8f969c', roughness: 0.8 }),
    glass: new THREE.MeshStandardMaterial({ color: '#3b4652', roughness: 0.3, metalness: 0.2 }),
    lattice: new THREE.MeshStandardMaterial({
      map: lattice,
      alphaTest: 0.5,
      side: THREE.DoubleSide,
      roughness: 0.55,
      metalness: 0.2,
    }),
    lamp: new THREE.MeshStandardMaterial({ color: '#30363c', roughness: 0.6 }),
  };
  m.latticeTexture = lattice;
  return m;
}

// Ambiance de nuit : pierre légèrement éclairée par les projecteurs, fenêtres allumées
export function setMaterialsNight(m, night) {
  const warm = new THREE.Color('#ffcf8f');
  m.stone.emissive.copy(night ? warm : new THREE.Color(0));
  m.stone.emissiveIntensity = night ? 0.1 : 0;
  m.trim.emissive.copy(night ? warm : new THREE.Color(0));
  m.trim.emissiveIntensity = night ? 0.08 : 0;
  m.glass.emissive.set(night ? '#ffc66e' : '#000000');
  m.glass.emissiveIntensity = night ? 1.4 : 0;
  m.lamp.emissive.set(night ? '#ffd38a' : '#000000');
  m.lamp.emissiveIntensity = night ? 2.2 : 0;
  m.lattice.emissive.set(night ? '#2a6f9a' : '#000000');
  m.lattice.emissiveIntensity = night ? 0.6 : 0;
  m.steel.emissive.set(night ? '#1d5576' : '#000000');
  m.steel.emissiveIntensity = night ? 0.35 : 0;
}
