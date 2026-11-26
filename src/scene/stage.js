import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createBridge } from '../model/bridge.js';
import { createSky } from './sky.js';
import { createLights } from './lights.js';
import { createGround } from './ground.js';
import { DEFAULT_VIEW, findView } from '../viewpoints.js';

// Scène Three.js rendue À LA DEMANDE : pas de boucle permanente.
// render() au chargement, sur 'change' des contrôles, au redimensionnement et pendant
// de courtes animations (transition de caméra ≤ 1,2 s, bascules ~3 s, visite sur demande).
export function createStage(container) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(container.clientWidth || 1, container.clientHeight || 1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog('#d9e6ee', 450, 1700);

  const camera = new THREE.PerspectiveCamera(45, 1, 1, 6000);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.minDistance = 25;
  controls.maxDistance = 750;
  controls.maxPolarAngle = Math.PI * 0.53;
  controls.enableDamping = false;
  controls.screenSpacePanning = true;

  const sky = createSky();
  const lights = createLights();
  const ground = createGround();
  const bridge = createBridge();
  scene.add(sky.group, lights.group, ground.group, bridge.group);

  let night = false;
  let raf = 0;
  const anims = new Set(); // fonctions (now) => boolean (true = continuer)

  function render() {
    renderer.render(scene, camera);
  }

  function clampCamera() {
    // jamais sous l'eau ni sous la berge
    if (camera.position.y < 2.5) camera.position.y = 2.5;
    if (controls.target.y < 0) controls.target.y = 0;
  }

  let ticking = false;
  function tick(now) {
    raf = 0;
    ticking = true;
    for (const fn of [...anims]) {
      if (!fn(now)) anims.delete(fn);
    }
    controls.update();
    clampCamera();
    render();
    ticking = false;
    if (anims.size) raf = requestAnimationFrame(tick);
  }

  function animate(fn) {
    anims.add(fn);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  controls.addEventListener('change', () => {
    clampCamera();
    if (!raf && !ticking) render();
  });

  function resize() {
    const w = container.clientWidth || 1;
    const h = container.clientHeight || 1;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    render();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);

  // --- points de vue ---
  function setView(id, smooth = true) {
    const v = findView(id) || findView(DEFAULT_VIEW);
    const toPos = new THREE.Vector3(...v.position);
    const toTgt = new THREE.Vector3(...v.target);
    stopTour();
    if (!smooth) {
      camera.position.copy(toPos);
      controls.target.copy(toTgt);
      controls.update();
      render();
      return v.id;
    }
    const fromPos = camera.position.clone();
    const fromTgt = controls.target.clone();
    const start = performance.now();
    const dur = 1200;
    animate((now) => {
      const k = Math.min(1, (now - start) / dur);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      camera.position.lerpVectors(fromPos, toPos, e);
      controls.target.lerpVectors(fromTgt, toTgt, e);
      return k < 1;
    });
    return v.id;
  }

  // --- jour / nuit ---
  function setNight(value) {
    night = !!value;
    const dir = lights.setNight(night);
    sky.setNight(night, dir);
    bridge.setNight(night);
    ground.setNight(night);
    scene.fog.color.set(night ? '#141c30' : '#d9e6ee');
    renderer.toneMappingExposure = night ? 1.15 : 1.0;
    render();
  }

  // --- bascules ---
  let open = 0;
  let openTarget = 0;
  function setBascules(wantOpen) {
    openTarget = wantOpen ? 1 : 0;
    let last = performance.now();
    animate((now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const step = dt / 3.0;
      open = openTarget > open ? Math.min(openTarget, open + step) : Math.max(openTarget, open - step);
      bridge.bascules.set(open);
      return open !== openTarget;
    });
  }

  function setBasculesInstant(wantOpen) {
    open = openTarget = wantOpen ? 1 : 0;
    bridge.bascules.set(open);
    render();
  }

  // --- visite (rotation lente, désactivée par défaut) ---
  let touring = false;
  let tourFn = null;
  function startTour() {
    if (touring) return;
    touring = true;
    let last = performance.now();
    tourFn = (now) => {
      if (!touring) return false;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const off = camera.position.clone().sub(controls.target);
      off.applyAxisAngle(new THREE.Vector3(0, 1, 0), dt * 0.12);
      camera.position.copy(controls.target).add(off);
      return true;
    };
    animate(tourFn);
  }
  function stopTour() {
    touring = false;
    if (tourFn) anims.delete(tourFn);
    tourFn = null;
  }
  renderer.domElement.addEventListener('pointerdown', () => {
    if (touring) {
      stopTour();
      onTourStop?.();
    }
  });
  let onTourStop = null;

  // première image complète dès le chargement
  setNight(false);
  bridge.bascules.set(0);
  setView(DEFAULT_VIEW, false);
  resize();

  return {
    setView,
    setNight,
    isNight: () => night,
    setBascules,
    setBasculesInstant,
    startTour,
    stopTour,
    onTourStop(fn) {
      onTourStop = fn;
    },
    render,
    dispose() {
      cancelAnimationFrame(raf);
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
