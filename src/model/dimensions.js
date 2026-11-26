// Dimensions de Tower Bridge (1 unité = 1 mètre).
//
// Références :
// - Élévation cotée publiée en 1894 (Wikimedia Commons, « Tower bridge schm020.png ») :
//   travée centrale 200 ft, travées latérales 270 ft chacune, piles 70 ft,
//   880 ft entre culées nord et sud, tirant d'air de 143 ft sous les passerelles
//   (bascules levées), 20 à 29,5 ft bascules baissées.
// - Wikipédia « Tower Bridge » : tours de 213 ft (65 m), bascules relevées à 86°,
//   construction 1886-1894, parement de granit de Cornouailles et de pierre de Portland.
// - towerbridge.org.uk « Top facts » : ouverture en 1894, style néogothique,
//   charpente d'acier sous le parement de pierre, 8 ans de travaux.
// - Photos de référence (Commons) pour les proportions non cotées : largeur des tours,
//   tourelles d'angle, toits, piles en forme de coque, tours de culée.
//
// Repère : axe du pont = X (nord vers +X, sud vers -X), la Tamise coule selon Z
// (aval vers +Z). y = 0 : niveau des hautes eaux.

const FT = 0.3048;

export const D = {
  ft: FT,
  // Travées (élévation 1894)
  centralSpan: 200 * FT, // 60,96 m entre les piles
  pierWidth: 70 * FT, // 21,34 m (le long de l'axe du pont)
  sideSpan: 270 * FT, // 82,30 m
  betweenAbutments: 880 * FT, // 268,2 m
  walkwayClearance: 143 * FT, // 43,6 m au-dessus des hautes eaux
  towerHeight: 213 * FT, // 64,9 m au-dessus de la chaussée (Wikipédia)
  basculeMaxAngleDeg: 86,

  // Niveaux (mesurés sur l'élévation et les photos)
  road: 10.5, // chaussée au-dessus des hautes eaux
  pierTop: 10.0,
  pierBottom: -4,
  pierLength: 54, // le long du courant, pointes comprises (vue aérienne)

  // Tours principales (photos : plan presque carré, 4 tourelles octogonales)
  towerX: 14.0, // corps, le long de l'axe
  towerZ: 17.0, // corps, en travers
  turretR: 1.95,
  bodyTop: 53.0, // corniche du corps (≈ 0,65 de la hauteur totale)
  turretTop: 57.5,
  pinnacleTop: 66.0,
  roofTop: 71.0,
  finialTop: 75.4, // road + 65 m

  // Passage de la chaussée dans la tour
  archHalfWidth: 5.6,
  archSpring: 16.5,
  archRadius: 8.4,
  lowerBlockTop: 26,

  // Passerelles hautes (deux passerelles parallèles)
  walkwayBottom: 143 * FT,
  walkwayDepth: 4.8,
  walkwayHalfWidth: 1.6,
  walkwayZ: 6.4,

  // Tablier
  deckHalfWidth: 6.9,
  chainZ: 6.9,

  // Culées
  groundY: 4.0,
  abutX: 11.0, // tour de culée, le long de l'axe
  abutZ: 15.0,
  abutTop: 27.5,
  chainAnchorY: 20.5,
};

D.towerCenterX = D.centralSpan / 2 + D.pierWidth / 2; // ±41,15
D.pierOuterX = D.centralSpan / 2 + D.pierWidth; // ±51,82
D.abutFaceX = D.pierOuterX + D.sideSpan; // ±134,1
D.abutCenterX = D.abutFaceX + D.abutX / 2;
D.walkwayTop = D.walkwayBottom + D.walkwayDepth;
D.leafLength = D.centralSpan / 2; // 30,48 m

export default D;
