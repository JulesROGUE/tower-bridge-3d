// Points de vue nommés, proches des angles des photos de référence.
// Repère : nord = +X, sud = -X, aval (est) = +Z, y = hautes eaux.
export const VIEWPOINTS = [
  {
    id: 'facade',
    label: 'Façade',
    hint: 'Depuis la Tamise, côté aval',
    position: [-14, 13, 205],
    target: [0, 36, 0],
  },
  {
    id: 'troisquarts',
    label: 'Trois-quarts',
    hint: 'Depuis la rive sud, comme à Shad Thames',
    position: [-128, 9, 150],
    target: [-8, 33, 0],
  },
  {
    id: 'aerien',
    label: 'Aérien',
    hint: 'Vue plongeante depuis le sud-ouest',
    position: [-185, 175, -215],
    target: [0, 16, 0],
  },
  {
    id: 'detail',
    label: 'Détail',
    hint: 'Tour nord et passerelles hautes, à 43,6 m',
    position: [-4, 57, 74],
    target: [37, 49, 0],
  },
];

export const DEFAULT_VIEW = 'facade';

export function findView(id) {
  return VIEWPOINTS.find((v) => v.id === id) || null;
}
