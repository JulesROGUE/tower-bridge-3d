<p align="center">
  <img src="docs/banner.png" alt="Tower Bridge 3D : le pont de Londres reconstruit en code" width="100%">
</p>

<p align="center">
  <a href="https://github.com/JulesROGUE/tower-bridge-3d/releases/latest"><img src="https://img.shields.io/github/v/release/JulesROGUE/tower-bridge-3d?label=version&color=6750A4" alt="Version"></a>
  <img src="https://img.shields.io/badge/Windows%20%C2%B7%20Linux-desktop-0078D6" alt="Windows et Linux">
  <img src="https://img.shields.io/badge/Three.js%20%2B%20Electron-0.187%20%C2%B7%2045-111111?logo=three.js" alt="Three.js et Electron">
  <img src="https://img.shields.io/badge/licence-MIT-2ea44f" alt="Licence MIT">
</p>

<p align="center"><b>Tower Bridge reconstruit en 3D uniquement avec du code : tours, passerelles, chaînes et bascules qui se lèvent.</b></p>

<p align="center">
  <a href="https://github.com/JulesROGUE/tower-bridge-3d/releases/latest"><b>⬇️ Télécharger (Windows / Linux)</b></a>
</p>

---

## L'idée

Le défi : reproduire **Tower Bridge** (Londres, 1886-1894) **uniquement en code**, avec l'aide de l'IA, sans aucun modèle 3D, texture ou image téléchargés. Chaque pierre, chaque tourelle et chaque poutre est une géométrie Three.js générée par le programme.

Pour rester fidèle, le modèle a été **calé sur des images de référence réelles** (photos et élévation cotée de 1894) : travées, hauteurs, nombre de tourelles, forme des toits, couleurs de la pierre et de l'acier. Les points de vue de l'application reprennent les angles de ces photos pour pouvoir comparer.

C'est une reproduction **stylisée** : les proportions principales viennent des sources, les détails sculptés sont simplifiés.

## Aperçu

<p>
  <img src="docs/screenshots/facade.png" alt="Façade depuis la Tamise" width="49%">
  <img src="docs/screenshots/bascules-levees.png" alt="Vue de trois-quarts, bascules levées" width="49%">
</p>
<p>
  <img src="docs/screenshots/aerien.png" alt="Vue aérienne" width="49%">
  <img src="docs/screenshots/nuit.png" alt="Ambiance de nuit" width="49%">
</p>
<p>
  <img src="docs/screenshots/detail.png" alt="Détail de la tour nord et des passerelles hautes" width="49%">
</p>

## Références visuelles

Images consultées sur Wikimedia Commons pour mesurer et comparer. **Elles ne sont pas redistribuées** : ni dans l'application, ni dans ce dépôt.

| Image (Wikimedia Commons) | Ce qu'on en a tiré |
| --- | --- |
| [Tower bridge schm020.png](https://commons.wikimedia.org/wiki/File:Tower_bridge_schm020.png) (élévation cotée, 1894) | Travées 270 / 200 / 270 ft, piles de 70 ft, 880 ft entre culées, 143 ft sous les passerelles, 20 à 29,5 ft sous les bascules baissées ; rapport hauteur des tours / largeur |
| [Tower Bridge London Feb 2006.jpg](https://commons.wikimedia.org/wiki/File:Tower_Bridge_London_Feb_2006.jpg) | Élévation côté fleuve : position des passerelles sous la corniche, forme des chaînes, éclairage de nuit (pierre dorée, acier bleu) |
| [Tower Bridge from Shad Thames.jpg](https://commons.wikimedia.org/wiki/File:Tower_Bridge_from_Shad_Thames.jpg) | Vue de trois-quarts : 4 tourelles octogonales et clochetons, toit pyramidal à lucarnes, piles massives, bleu clair et blanc de l'acier |
| [Tower Bridge (aerial view).jpg](https://commons.wikimedia.org/wiki/File:Tower_Bridge_(aerial_view).jpg) | Piles en forme de coque à avant-becs, deux passerelles parallèles, tours de culée, quais et largeur de la Tamise |
| [Tower Bridge Lift (35013604526).jpg](https://commons.wikimedia.org/wiki/File:Tower_Bridge_Lift_(35013604526).jpg) | Bascule levée : épaisseur du tablier, garde-corps ajourés bleu et blanc |
| [London-TowerBridge-1900-Open.jpg](https://commons.wikimedia.org/wiki/File:London-TowerBridge-1900-Open.jpg) | Lucarnes à gâble, cordons de pierre, fenêtres en lancette, intrados courbe des bascules |
| [London, Tower Bridge -- 2016 -- 4772.jpg](https://commons.wikimedia.org/wiki/File:London,_Tower_Bridge_--_2016_--_4772.jpg) | Tour de culée : grand arc brisé, tourelles crénelées, toit d'ardoise en croupe |

## Ce qui est modélisé

| Élément | Construction | Dimensions retenues |
| --- | --- | --- |
| Piles | `ExtrudeGeometry` d'une forme de coque à avant-becs, trois assises de granit | 21,3 m (70 ft) le long du pont, ~54 m le long du courant |
| Tours principales | Corps en `BoxGeometry`, murs extrudés percés d'un arc brisé (`Shape` + `Path`) pour la chaussée, cordons, créneaux | 65 m (213 ft) au-dessus de la chaussée |
| Tourelles et clochetons | 4 prismes octogonaux par tour (`CylinderGeometry` à 8 pans), flèches en `ConeGeometry`, épis dorés | clochetons jusqu'à ~66 m |
| Toits | Pyramide d'ardoise (`ConeGeometry` à 4 pans mis à l'échelle), 4 lucarnes à gâble extrudées, lanterne et flèche dorée | faîte à ~71 m, épi à 75,4 m au-dessus de l'eau |
| Fenêtres | Lancette extrudée en 2 `InstancedMesh` (vitre + encadrement), allumées la nuit | ~130 baies |
| Passerelles hautes | 2 passerelles parallèles : planchers et membrures en `BoxGeometry`, flancs en treillis bleu et blanc (`CanvasTexture` + `alphaTest`), consoles courbes | dessous à 43,6 m (143 ft), 4,8 m de haut |
| Bascules | 2 tabliers pivotants : profil extrudé à intrados courbe, garde-corps ajourés, animation à la demande | 2 × 30,5 m, ouverture à 86° |
| Travées suspendues | Chaînes en treillis (membrures, montants, diagonales) et suspentes, poutres orientées fusionnées avec `mergeGeometries` | 2 × 82,3 m (270 ft) |
| Tours de culée | Murs percés d'arc, tourelles crénelées, toit en croupe | ~11 × 15 m |
| Contexte | Tamise, quais, pelouses, arbres et immeubles génériques en `InstancedMesh`, deux bateaux, reflets de nuit | 268 m entre culées (880 ft) |

Toutes les dimensions et leurs sources sont regroupées dans [`src/model/dimensions.js`](src/model/dimensions.js) (1 unité = 1 m). Les géométries sont fusionnées par matériau : une image complète demande moins de 60 draw calls, ombres comprises.

## Commandes

| Action | Souris / clavier |
| --- | --- |
| Tourner autour du pont | glisser avec le clic gauche |
| Zoomer | molette |
| Se déplacer | glisser avec le clic droit |
| Points de vue Façade, Trois-quarts, Aérien, Détail | boutons en bas ou touches `1` à `4` |
| Jour / nuit | bouton « Nuit » / « Jour » ou touche `N` |
| Lever / baisser les bascules | bouton ou touche `B` |
| Visite (rotation lente) | bouton « Visite » ou touche `V` |

Les vues s'ouvrent aussi par l'adresse : `#facade`, `#troisquarts`, `#aerien`, `#detail` (et `#troisquarts/ouvert` pour afficher les bascules levées).

## Installation

Téléchargez la dernière version sur la page [Releases](https://github.com/JulesROGUE/tower-bridge-3d/releases/latest).

**Windows** : téléchargez l'exécutable portable `Tower.Bridge.3D-1.0.0-portable.exe` et lancez-le, sans installation.

> L'exécutable n'est pas signé : Windows SmartScreen peut afficher « Windows a protégé votre ordinateur ». Cliquez sur **Informations complémentaires** puis **Exécuter quand même**.

**Linux** :

- AppImage : `chmod +x Tower.Bridge.3D-1.0.0-linux-x86_64.AppImage` puis lancez le fichier ;
- Debian / Ubuntu : `sudo apt install ./Tower.Bridge.3D-1.0.0-linux-amd64.deb`.

## Développement

```bash
npm install
npm start        # lance l'application en développement
npm run dist     # construit les paquets Windows / Linux
```

| Brique | Rôle |
| --- | --- |
| [Three.js](https://threejs.org) 0.187.0 | Rendu WebGL, géométries, ombres, `OrbitControls`, `BufferGeometryUtils` |
| Electron | Application de bureau |
| Vite + React | Construction et surcouche HTML |
| electron-builder + GitHub Actions | Exécutable portable Windows, AppImage et .deb |

Organisation du code :

```
src/
  App.jsx            montage de la scène et de la surcouche
  viewpoints.js      points de vue nommés
  scene/             renderer, rendu à la demande, ciel, lumières, Tamise et quais
  model/             dimensions, matériaux, tours, piles, passerelles, bascules, travées
  ui/                carte d'informations et barre de commandes
```

La scène est rendue **à la demande** (au chargement, quand la caméra bouge, pendant les courtes animations) : pas de boucle permanente, l'application reste légère au repos.

## Sources

- [Tower Bridge — Wikipédia (en)](https://en.wikipedia.org/wiki/Tower_Bridge) : hauteur des tours (213 ft), angle d'ouverture des bascules (86°), dates, matériaux
- [Top facts of Tower Bridge — towerbridge.org.uk](https://www.towerbridge.org.uk/stories/top-facts-of-tower-bridge) : ouverture en 1894, 8 ans de travaux, style néogothique, charpente d'acier, couleurs successives
- [Élévation cotée de 1894 — Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Tower_bridge_schm020.png) : travées, piles, tirants d'air

## Licence

Code sous licence **MIT** © Jules ROGUE. Police Roboto sous licence SIL Open Font License (OFL).

Il s'agit d'une reproduction **stylisée et non officielle**, réalisée à des fins de démonstration, sans lien avec le monument ni avec ses gestionnaires.
