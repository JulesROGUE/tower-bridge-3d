import * as THREE from 'three';

// Lumière de jour : soleil (ombres) + lumière d'hémisphère.
// Nuit : lune froide + trois « projecteurs » chauds dirigés vers le haut, sans ombres.
export function createLights() {
  const group = new THREE.Group();
  const hemi = new THREE.HemisphereLight('#cfe4ff', '#6d6553', 1.15);
  group.add(hemi);

  const sun = new THREE.DirectionalLight('#fff2dc', 2.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const c = sun.shadow.camera;
  c.left = -190;
  c.right = 190;
  c.top = 190;
  c.bottom = -190;
  c.near = 10;
  c.far = 900;
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.4;
  group.add(sun, sun.target);

  const floodA = new THREE.DirectionalLight('#ffd49c', 0);
  floodA.position.set(40, -30, 160);
  const floodB = new THREE.DirectionalLight('#ffd49c', 0);
  floodB.position.set(-40, -30, -160);
  const floodC = new THREE.DirectionalLight('#ffd9a6', 0);
  floodC.position.set(-160, -10, 30);
  group.add(floodA, floodB, floodC);

  const dayDir = new THREE.Vector3(-160, 190, 130);
  const nightDir = new THREE.Vector3(120, 160, -200);

  return {
    group,
    sun,
    setNight(night) {
      const dir = night ? nightDir : dayDir;
      sun.position.copy(dir).normalize().multiplyScalar(450);
      sun.color.set(night ? '#9fb3ff' : '#fff2dc');
      sun.intensity = night ? 0.35 : 2.8;
      hemi.color.set(night ? '#2a3a66' : '#cfe4ff');
      hemi.groundColor.set(night ? '#1a1712' : '#6d6553');
      hemi.intensity = night ? 0.5 : 1.15;
      floodA.intensity = night ? 1.5 : 0;
      floodB.intensity = night ? 1.2 : 0;
      floodC.intensity = night ? 0.9 : 0;
      return dir;
    },
  };
}
