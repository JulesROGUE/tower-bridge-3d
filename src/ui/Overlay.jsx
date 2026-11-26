import { VIEWPOINTS } from '../viewpoints.js';

// Chiffres clés : élévation cotée de 1894 et Wikipédia (voir src/model/dimensions.js)
const FACTS = [
  ['61 m', 'travée centrale, 2 bascules'],
  ['2 × 82 m', 'travées suspendues'],
  ['65 m', 'hauteur des tours'],
  ['43,6 m', 'sous les passerelles hautes'],
];

const Sun = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <circle cx="12" cy="12" r="4.5" />
    {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
      <rect key={a} x="11" y="1.5" width="2" height="4" rx="1" transform={`rotate(${a} 12 12)`} />
    ))}
  </svg>
);
const Moon = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M14.5 2.5a9.5 9.5 0 1 0 7 15.9A8 8 0 0 1 14.5 2.5z" />
  </svg>
);
const Lift = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M2 20h20v2H2zM3 18l7.5-9 1.5 1.3L4.6 19.3zM21 18l-7.5-9-1.5 1.3 7.4 9z" />
  </svg>
);
const Orbit = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true">
    <path d="M12 5a7 7 0 1 0 6.9 8.1h-2.1A5 5 0 1 1 12 7v3l4-4-4-4z" />
  </svg>
);

export default function Overlay({ view, night, open, tour, onView, onNight, onOpen, onTour }) {
  return (
    <div className={`tb-overlay ${night ? 'is-night' : ''}`}>
      <section className="tb-card">
        <h1>Tower Bridge</h1>
        <p className="tb-sub">Londres · 1886–1894 · reproduction stylisée</p>
        <ul>
          {FACTS.map(([v, l]) => (
            <li key={l}>
              <strong>{v}</strong>
              <span>{l}</span>
            </li>
          ))}
        </ul>
      </section>

      <p className="tb-help">Glisser : tourner · Molette : zoomer · Clic droit : déplacer</p>

      <nav className="tb-bar" aria-label="Commandes">
        <div className="tb-group">
          {VIEWPOINTS.map((v, i) => (
            <button
              key={v.id}
              type="button"
              className={view === v.id ? 'active' : ''}
              title={`${v.hint} (touche ${i + 1})`}
              onClick={() => onView(v.id)}
            >
              <kbd>{i + 1}</kbd>
              {v.label}
            </button>
          ))}
        </div>
        <div className="tb-sep" />
        <div className="tb-group">
          <button type="button" onClick={onNight} title="Jour / nuit (touche N)">
            {night ? <Sun /> : <Moon />}
            {night ? 'Jour' : 'Nuit'}
          </button>
          <button type="button" className={open ? 'active' : ''} onClick={onOpen} title="Lever ou baisser les bascules (touche B)">
            <Lift />
            {open ? 'Baisser' : 'Lever les bascules'}
          </button>
          <button type="button" className={tour ? 'active' : ''} onClick={onTour} title="Rotation lente autour du pont (touche V)">
            <Orbit />
            {tour ? 'Arrêter' : 'Visite'}
          </button>
        </div>
      </nav>
    </div>
  );
}
