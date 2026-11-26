import { useCallback, useEffect, useRef, useState } from 'react';
import { createStage } from './scene/stage.js';
import { DEFAULT_VIEW, VIEWPOINTS, findView } from './viewpoints.js';
import Overlay from './ui/Overlay.jsx';
import './ui/overlay.css';

// Monte la scène plein écran et une petite surcouche HTML.
export default function App() {
  const hostRef = useRef(null);
  const stageRef = useRef(null);
  const [view, setView] = useState(DEFAULT_VIEW);
  const [night, setNight] = useState(false);
  const [open, setOpen] = useState(false);
  const [tour, setTour] = useState(false);
  const openRef = useRef(false);

  useEffect(() => {
    const stage = createStage(hostRef.current);
    stageRef.current = stage;
    const root = document.documentElement;

    const syncTheme = () => {
      const n = root.dataset.theme === 'dark';
      if (n !== stage.isNight()) stage.setNight(n);
      setNight(n);
    };
    syncTheme();
    const mo = new MutationObserver(syncTheme);
    mo.observe(root, { attributes: true, attributeFilter: ['data-theme'] });

    // #facade, #aerien… ; suffixe « /ouvert » pour afficher les bascules levées
    const applyHash = (smooth) => {
      const [id, state] = decodeURIComponent(window.location.hash.replace('#', '')).split('/');
      if (findView(id)) {
        stage.setView(id, smooth);
        setView(id);
        setTour(false);
      }
      if (state === 'ouvert') {
        stage.setBasculesInstant(true);
        openRef.current = true;
        setOpen(true);
      }
    };
    applyHash(false);
    const onHash = () => applyHash(true);
    window.addEventListener('hashchange', onHash);
    stage.onTourStop(() => setTour(false));

    return () => {
      mo.disconnect();
      window.removeEventListener('hashchange', onHash);
      stage.dispose();
      stageRef.current = null;
    };
  }, []);

  const goTo = useCallback((id) => {
    if (window.location.hash === `#${id}`) {
      stageRef.current?.setView(id, true);
      setView(id);
      setTour(false);
    } else {
      window.location.hash = id;
    }
  }, []);

  const toggleNight = useCallback(() => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  }, []);

  const toggleOpen = useCallback(() => {
    openRef.current = !openRef.current;
    stageRef.current?.setBascules(openRef.current);
    setOpen(openRef.current);
  }, []);

  const tourRef = useRef(false);
  tourRef.current = tour;
  const toggleTour = useCallback(() => {
    const next = !tourRef.current;
    if (next) stageRef.current?.startTour();
    else stageRef.current?.stopTour();
    tourRef.current = next;
    setTour(next);
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target instanceof HTMLInputElement) return;
      const n = Number(e.key);
      if (n >= 1 && n <= VIEWPOINTS.length) goTo(VIEWPOINTS[n - 1].id);
      else if (e.key === 'n' || e.key === 'N') toggleNight();
      else if (e.key === 'b' || e.key === 'B') toggleOpen();
      else if (e.key === 'v' || e.key === 'V') toggleTour();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [goTo, toggleNight, toggleOpen, toggleTour]);

  return (
    <div className="tb-root">
      <div className="tb-canvas" ref={hostRef} />
      <Overlay
        view={view}
        night={night}
        open={open}
        tour={tour}
        onView={goTo}
        onNight={toggleNight}
        onOpen={toggleOpen}
        onTour={toggleTour}
      />
    </div>
  );
}
