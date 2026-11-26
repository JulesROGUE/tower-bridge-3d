import * as THREE from 'three';

// Ciel en dégradé (dôme), étoiles et disque solaire/lunaire
const PALETTES = {
  day: { top: '#3f7fcf', mid: '#8fbfe8', horizon: '#e4eef3', bottom: '#c9d6dc' },
  night: { top: '#050a1c', mid: '#0f1d3d', horizon: '#2d3550', bottom: '#0b1020' },
};

export function createSky() {
  const uniforms = {
    top: { value: new THREE.Color() },
    mid: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    bottom: { value: new THREE.Color() },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top; uniform vec3 mid; uniform vec3 horizon; uniform vec3 bottom;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 c = h > 0.0
          ? mix(mix(horizon, mid, smoothstep(0.0, 0.18, h)), top, smoothstep(0.18, 0.75, h))
          : mix(horizon, bottom, smoothstep(0.0, 0.12, -h));
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2400, 32, 16), mat);
  dome.renderOrder = -10;
  dome.frustumCulled = false;

  // étoiles
  const n = 700;
  const pos = new Float32Array(n * 3);
  let seed = 3;
  const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < n; i++) {
    const th = r() * Math.PI * 2;
    const y = 0.08 + r() * 0.92;
    const rad = Math.sqrt(1 - y * y);
    pos.set([Math.cos(th) * rad * 2200, y * 2200, Math.sin(th) * rad * 2200], i * 3);
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const stars = new THREE.Points(
    sg,
    new THREE.PointsMaterial({ color: '#dfe8ff', size: 2.2, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }),
  );
  stars.frustumCulled = false;

  // disque (soleil le jour, lune la nuit)
  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(40, 32),
    new THREE.MeshBasicMaterial({ color: '#fff4d6', fog: false }),
  );

  const group = new THREE.Group();
  group.add(dome, stars, disc);

  return {
    group,
    setNight(night, dir) {
      const p = night ? PALETTES.night : PALETTES.day;
      uniforms.top.value.set(p.top);
      uniforms.mid.value.set(p.mid);
      uniforms.horizon.value.set(p.horizon);
      uniforms.bottom.value.set(p.bottom);
      stars.visible = night;
      disc.material.color.set(night ? '#e8ecf5' : '#fff1c9');
      disc.scale.setScalar(night ? 0.7 : 1);
      disc.position.copy(dir).normalize().multiplyScalar(2000);
      disc.lookAt(0, 0, 0);
    },
  };
}
