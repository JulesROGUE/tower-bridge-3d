import * as THREE from 'three';
import D from './dimensions.js';
import { Parts, archedWall, beam, box, boxY, octo, spire } from './helpers.js';
import { latticePanel } from './walkways.js';

const ROAD = D.road;
const HW = D.deckHalfWidth;

function lampPost(parts, x, z) {
  parts.add('steel', boxY(0.22, 0.22, ROAD, ROAD + 4.2, x, z));
  parts.add('lamp', box(0.55, 0.7, 0.55, x, ROAD + 4.5, z));
}

// ---------------------------------------------------------------------------
// Bascules : deux tabliers de 30,5 m qui pivotent jusqu'à 86°.
// Intrados en arc surbaissé : ~6 m de tirant d'air au droit des piles, ~9 m au centre
// (élévation 1894 : 20 à 29,5 ft).
export function createBascules(materials) {
  const pivotInset = 0.6; // l'axe de rotation est au bord de la pile
  const L = D.leafLength + pivotInset;
  const pivotY = 8.0;
  const leaves = [];
  const group = new THREE.Group();
  group.name = 'bascules';

  for (const side of [-1, 1]) {
    const parts = new Parts();
    const lat = new Parts();
    const top = ROAD - pivotY; // 2,5
    // chaussée
    parts.add('deck', box(L, 0.8, 2 * HW, L / 2, top - 0.4, 0));
    // poutres latérales à intrados courbe (profil extrudé)
    const s = new THREE.Shape();
    s.moveTo(-4, -0.8);
    s.lineTo(-4, top);
    s.lineTo(L, top);
    s.lineTo(L, top - 1.5);
    s.quadraticCurveTo(L * 0.45, top - 2.2, pivotInset, -1.9 - 0.2);
    s.lineTo(0, -0.8);
    s.lineTo(-4, -0.8);
    for (const z of [-HW, -2.3, 2.3, HW]) {
      const g = new THREE.ExtrudeGeometry(s, { depth: 0.5, bevelEnabled: false, curveSegments: 12 });
      g.translate(0, 0, z - 0.25);
      parts.add(Math.abs(z) === HW ? 'steel' : 'under', g);
    }
    // sous-face
    parts.add('under', box(L - pivotInset, 0.3, 2 * HW - 0.4, (L + pivotInset) / 2, top - 1.7, 0));
    // garde-corps ajourés + main courante
    for (const sz of [-1, 1]) {
      lat.add('lattice', latticePanel(L - pivotInset, 1.5, (L + pivotInset) / 2, top + 0.75, sz * HW));
      parts.add('steel', box(L - pivotInset, 0.2, 0.35, (L + pivotInset) / 2, top + 1.55, sz * HW));
      parts.add('white', box(L - pivotInset, 0.12, 0.4, (L + pivotInset) / 2, top + 1.7, sz * HW));
    }
    // marquage axial
    parts.add('white', box(L - pivotInset, 0.03, 0.18, (L + pivotInset) / 2, top + 0.02, 0));

    const leaf = new THREE.Group();
    leaf.add(parts.build(materials));
    leaf.add(lat.build(materials, { castShadow: false }));
    // pivot : pour le côté +X, on retourne le repère
    const pivot = new THREE.Group();
    pivot.position.set(side * (D.leafLength + pivotInset), pivotY, 0);
    pivot.rotation.y = side < 0 ? 0 : Math.PI;
    pivot.add(leaf);
    group.add(pivot);
    leaves.push(leaf);
  }

  const max = THREE.MathUtils.degToRad(D.basculeMaxAngleDeg);
  return {
    group,
    // t : 0 = fermé, 1 = ouvert (86°)
    set(t) {
      const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      for (const leaf of leaves) leaf.rotation.z = e * max;
    },
  };
}

// ---------------------------------------------------------------------------
// Travées suspendues, chaînes, tours de culée, rampes d'accès
export function addSpans(parts, latticeParts) {
  for (const sx of [-1, 1]) {
    const xPier = sx * D.leafLength; // face intérieure de la pile
    const xOut = sx * D.pierOuterX;
    const xAb = sx * D.abutFaceX;

    // tablier fixe sur la pile et dans la tour
    parts.add('deck', box(D.pierWidth, 0.9, 2 * HW, sx * D.towerCenterX, ROAD - 0.45, 0));

    // tablier des travées latérales
    const len = D.sideSpan;
    const xm = (xOut + xAb) / 2;
    parts.add('deck', box(len, 0.9, 2 * HW, xm, ROAD - 0.45, 0));
    parts.add('white', box(len, 0.03, 0.18, xm, ROAD + 0.02, 0));
    for (const sz of [-1, 1]) {
      // poutre de rive (caisson bleu)
      parts.add('steel', box(len, 1.8, 0.45, xm, ROAD - 1.2, sz * (HW + 0.1)));
      parts.add('white', box(len, 0.15, 0.5, xm, ROAD - 2.1, sz * (HW + 0.1)));
      latticeParts.add('lattice', latticePanel(len, 1.7, xm, ROAD + 0.85, sz * HW));
      parts.add('steel', box(len, 0.22, 0.4, xm, ROAD + 1.8, sz * HW));
      for (let i = 1; i < 8; i++) lampPost(parts, xOut + (xAb - xOut) * (i / 8), sz * (HW - 0.5));
    }
    for (let i = 0; i < 6; i++) {
      // entretoises sous tablier
      parts.add('under', box(0.6, 1.4, 2 * HW, xOut + (xAb - xOut) * ((i + 0.5) / 6), ROAD - 1.6, 0));
    }
    // lampadaires au bord de la pile
    for (const sz of [-1, 1]) lampPost(parts, xPier + sx * 1.0, sz * (HW - 0.5));

    // --- chaînes de suspension (poutres en treillis) ---
    const xT = sx * (D.towerCenterX + D.towerX / 2 + 0.4); // face extérieure de la tour
    const yT = D.walkwayBottom - 0.4;
    const yA = D.chainAnchorY;
    const N = 14;
    for (const sz of [-1, 1]) {
      const z = sz * D.chainZ;
      const lower = [];
      const upper = [];
      for (let i = 0; i <= N; i++) {
        const t = i / N; // 0 = culée, 1 = tour
        const x = xAb + (xT - xAb) * t;
        const yl = yA + (yT - yA) * t * t;
        const yu = yl + 0.9 + 4.6 * Math.pow(t, 1.4);
        lower.push(new THREE.Vector3(x, yl, z));
        upper.push(new THREE.Vector3(x, yu, z));
      }
      for (let i = 0; i < N; i++) {
        parts.add('steel', beam(lower[i], lower[i + 1], 1.0, 0.8));
        parts.add('steel', beam(upper[i], upper[i + 1], 1.0, 0.8));
        parts.add('steel', beam(i % 2 ? lower[i] : upper[i], i % 2 ? upper[i + 1] : lower[i + 1], 0.35, 0.35));
        parts.add('steel', beam(lower[i + 1], upper[i + 1], 0.35, 0.35));
        // suspentes verticales vers le tablier
        if (i > 0 && lower[i].y - (ROAD + 1.9) > 1.0) {
          parts.add('steel', beam(lower[i], new THREE.Vector3(lower[i].x, ROAD + 1.9, z), 0.22, 0.22));
        }
      }
    }

    // --- tour de culée ---
    addAbutmentTower(parts, sx);

    // --- rampe d'accès ---
    const x0 = sx * (D.abutFaceX + D.abutX);
    const x1 = sx * 205;
    parts.add('stone', boxY(Math.abs(x1 - x0), 2 * HW + 2, D.groundY, ROAD, (x0 + x1) / 2, 0));
    parts.add('deck', box(Math.abs(x1 - x0), 0.1, 2 * HW, (x0 + x1) / 2, ROAD + 0.05, 0));
    for (const sz of [-1, 1]) {
      parts.add('trim', box(Math.abs(x1 - x0), 1.1, 0.5, (x0 + x1) / 2, ROAD + 0.55, sz * (HW + 0.75)));
    }
    const ramp = new THREE.BoxGeometry(60, 0.6, 2 * HW);
    ramp.rotateZ(-sx * Math.atan2(ROAD - D.groundY, 60));
    ramp.translate(sx * 235, (ROAD + D.groundY) / 2 - 0.2, 0);
    parts.add('deck', ramp);
  }
}

function addAbutmentTower(parts, sx) {
  const cx = sx * D.abutCenterX;
  const hx = D.abutX / 2;
  const hz = D.abutZ / 2;
  // soubassement (dans la berge)
  parts.add('granite', boxY(D.abutX + 2, D.abutZ + 2, -2, ROAD, cx, 0));
  // faces percées de l'arc
  const archW = 2 * 5.4;
  for (const s of [-1, 1]) {
    const wall = archedWall(D.abutZ, D.abutTop - ROAD, archW, 5.2, 8.0, 1.2);
    wall.rotateY(Math.PI / 2);
    wall.translate(s > 0 ? cx + hx - 1.2 : cx - hx, ROAD, 0);
    parts.add('stone', wall);
  }
  for (const sz of [-1, 1]) {
    parts.add('stone', boxY(D.abutX - 2, hz - 5.4, ROAD, D.abutTop, cx, sz * (5.4 + (hz - 5.4) / 2)));
  }
  parts.add('stone', boxY(D.abutX - 2, archW, ROAD + 12.9, D.abutTop, cx, 0));
  parts.add('trim', box(D.abutX + 0.6, 0.8, D.abutZ + 0.6, cx, D.abutTop, 0));
  // créneaux
  for (const sz of [-1, 1]) {
    for (let i = -2; i <= 2; i++) parts.add('stone', box(1.0, 1.0, 0.5, cx + i * 2.0, D.abutTop + 0.9, sz * (hz + 0.1)));
  }
  // tourelles d'angle crénelées
  for (const ax of [-1, 1]) {
    for (const az of [-1, 1]) {
      const x = cx + ax * hx;
      const z = az * hz;
      parts.add('stone', octo(1.5, ROAD, D.abutTop + 2.2, x, z));
      parts.add('trim', octo(1.85, D.abutTop + 1.4, D.abutTop + 2.6, x, z));
      parts.add('slate', spire(1.6, D.abutTop + 2.6, D.abutTop + 5.6, x, z));
    }
  }
  // toit en croupe d'ardoise
  const roof = new THREE.ConeGeometry(4.2 * Math.SQRT2, 6.5, 4, 1);
  roof.rotateY(Math.PI / 4);
  roof.scale(1, 1, 5.8 / 4.2);
  roof.translate(cx, D.abutTop + 0.4 + 3.25, 0);
  parts.add('slate', roof);
  parts.add('gold', spire(0.25, D.abutTop + 6.4, D.abutTop + 8.4, cx, 0, 6));
}
