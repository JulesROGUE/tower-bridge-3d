import * as THREE from 'three';
import D from './dimensions.js';
import { Parts } from './helpers.js';
import { createMaterials, setMaterialsNight } from './materials.js';
import { WindowSet, addMainTower, addPier } from './towers.js';
import { addWalkways } from './walkways.js';
import { addSpans, createBascules } from './spans.js';

// Assemble Tower Bridge : piles, tours, passerelles, bascules, travées suspendues.
export function createBridge() {
  const materials = createMaterials();
  const parts = new Parts();
  const lattice = new Parts();
  const windows = new WindowSet();

  for (const sx of [-1, 1]) {
    addPier(parts, sx * D.towerCenterX);
    addMainTower(parts, windows, sx * D.towerCenterX);
  }
  addWalkways(parts, lattice);
  addSpans(parts, lattice);

  const group = new THREE.Group();
  group.name = 'tower-bridge';
  group.add(parts.build(materials));
  group.add(lattice.build(materials, { castShadow: false }));
  group.add(windows.build(materials));

  const bascules = createBascules(materials);
  group.add(bascules.group);

  return {
    group,
    materials,
    bascules,
    setNight(night) {
      setMaterialsNight(materials, night);
    },
  };
}
