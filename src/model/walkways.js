import * as THREE from 'three';
import D from './dimensions.js';
import { beam, box } from './helpers.js';

// Panneau ajouré (texture de treillis bleu et blanc) de longueur L et hauteur H,
// orienté le long de X ; la texture se répète tous les 2 × H mètres.
export function latticePanel(L, H, x, y, z, rotY = 0) {
  const g = new THREE.PlaneGeometry(L, H);
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (L / (2 * H)));
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return g;
}

// Deux passerelles hautes parallèles entre les tours (à 143 ft au-dessus des hautes eaux),
// poutres en treillis peintes en bleu et blanc, consoles courbes près des tours.
export function addWalkways(parts, latticeParts) {
  const xIn = D.towerCenterX - D.towerX / 2; // face intérieure des tours
  const L = 2 * xIn;
  const y0 = D.walkwayBottom;
  const y1 = D.walkwayTop;
  const w = D.walkwayHalfWidth;
  for (const sz of [-1, 1]) {
    const zc = sz * D.walkwayZ;
    // flancs ajourés
    for (const s of [-1, 1]) {
      latticeParts.add('lattice', latticePanel(L, y1 - y0, 0, (y0 + y1) / 2, zc + s * w));
    }
    // plancher, toiture et membrures
    parts.add('steel', box(L, 0.5, 2 * w, 0, y0 + 0.25, zc));
    parts.add('steel', box(L, 0.45, 2 * w + 0.5, 0, y1 + 0.2, zc));
    parts.add('white', box(L, 0.18, 2 * w + 0.7, 0, y1 + 0.5, zc));
    for (const s of [-1, 1]) {
      parts.add('steel', box(L, 0.7, 0.5, 0, y0 + 0.2, zc + s * (w + 0.1)));
      parts.add('steel', box(L, 0.6, 0.5, 0, y1 - 0.2, zc + s * (w + 0.1)));
    }
    // consoles courbes (arc sous la passerelle, de la tour vers le milieu)
    for (const sx of [-1, 1]) {
      const xt = sx * xIn;
      const reach = 13.5;
      const drop = 6.5;
      const pts = [];
      for (let i = 0; i <= 10; i++) {
        const t = (i / 10) * (Math.PI / 2);
        pts.push(new THREE.Vector3(xt - sx * reach * Math.sin(t), y0 - drop * Math.cos(t), 0));
      }
      for (const s of [-1, 1]) {
        const z = zc + s * (w + 0.1);
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i].clone().setZ(z);
          const b = pts[i + 1].clone().setZ(z);
          parts.add('steel', beam(a, b, 0.5, 0.6));
          if (i % 2 === 1) {
            // montants entre la console et le plancher
            parts.add('steel', beam(b, new THREE.Vector3(b.x, y0, z), 0.25, 0.25));
          }
        }
        // remplissage ajouré triangulaire près de la tour
        parts.add('steel', beam(pts[0].clone().setZ(z), new THREE.Vector3(xt - sx * reach * 0.55, y0, z), 0.3, 0.3));
      }
      // entretoise sous la console
      parts.add('steel', box(0.5, 0.5, 2 * w + 0.4, xt - sx * 0.3, y0 - drop + 0.2, zc));
    }
  }
}
