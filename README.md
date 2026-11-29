# Pip: Endless Bloom

Roguelike / bullet hell inspiré de The Binding of Isaac et Risk of Rain, en HTML5 Canvas et JavaScript (aucune dépendance).

## Contrôles
- **WASD / ZQSD** : bouger
- **Flèches** : tirer (8 directions)
- **F** : ouvrir un coffre, activer l'autel du boss, entrer dans le portail
- **E** : objet actif
- **P / Échap** : pause — **M** : son

## Le jeu
- 10 grandes cartes, chacune avec ses propres monstres
- De l'or à chaque ennemi tué, des coffres par rareté dont le prix monte à chaque round
- Un autel à activer quand tu veux : la carte se corrompt et un boss aléatoire apparaît (10 boss, 25 % de chance de lâcher un objet unique)
- Une boutique après chaque round, et une clé cachée sur chaque carte qui ouvre une boutique secrète d'objets maudits
- Des rounds spéciaux tous les 3 ou 4 rounds
- Pip évolue visuellement avec chaque objet ; prendre le même objet plusieurs fois le rend plus fort

## Structure
- `index.html`, `css/style.css`
- `js/util.js` (outils, audio), `js/data.js` (objets, monstres, cartes, boss), `js/art.js` (dessins), `js/world.js` (génération des cartes), `js/game.js` (logique), `js/ui.js` (affichage, menus), `js/main.js` (contrôles, boucle)

Jouable sur GitHub Pages : *Settings → Pages → Deploy from a branch → main / (root)*.
