'use strict';
/* ================= ITEMS ================= */
const RAR = ['Commun', 'Peu commun', 'Rare', 'Épique', 'Légendaire', 'Maudit'];
const RCOL = ['#cfd8dc', '#69db7c', '#4dabf7', '#b197fc', '#ffa94d', '#f03e3e'];
const RW = [55, 27, 12, 4.8, 1.2];
const I = (id, name, r, icon, col, desc, look, apply, extra) => Object.assign({ id, name, r, icon, col, desc, look, apply }, extra || {});
const lifeDown = p => { p.maxLives = Math.max(1, p.maxLives - 1); p.lives = Math.min(p.lives, p.maxLives); };

const ITEMS = [
  // ---------- COMMUN ----------
  I('sugar', 'Cube de sucre', 0, 'cube', '#ffffff', '+0.5 dégâts', ['cheeks'], s => { s.dmg += 0.5 }),
  I('coffee', 'Grain de café', 0, 'drop', '#8a5a3c', '+12% cadence de tir', ['eyesWide'], s => { s.fireRate *= 1.12 }),
  I('sneakers', 'Baskets', 0, 'boot', '#ff6b6b', '+10% vitesse', ['boots'], s => { s.speed *= 1.10 }),
  I('sling', 'Élastique', 0, 'ring', '#ffd43b', '+15% vitesse des tirs, +10% portée', ['headband'], s => { s.shotSpeed *= 1.15; s.range *= 1.1 }),
  I('binoc', 'Jumelles', 0, 'eye', '#74c0fc', '+25% portée', ['glasses'], s => { s.range *= 1.25 }),
  I('penny', 'Sou chanceux', 0, 'coin', '#ffd43b', '+1 chance (meilleures raretés)', ['freckles'], s => { s.luck += 1 }),
  I('bandaid', 'Pansement', 0, 'cross', '#ffa8a8', '+1 vie max et soigne 1', ['bandaid'], (s, p) => { p.maxLives++; p.lives++ }),
  I('thickskin', 'Peau épaisse', 0, 'shield', '#adb5bd', '+1 bouclier (se recharge chaque round)', ['armor'], (s, p) => { p.shieldMax++; p.shield++ }),
  I('pebble', 'Caillou lourd', 0, 'orb', '#868e96', '+30% taille des tirs, +50% recul, +0.3 dégâts', ['big'], s => { s.bsize *= 1.3; s.knock *= 1.5; s.dmg += 0.3 }),
  I('rubber', 'Balle rebondissante', 0, 'orb', '#ff8787', 'Les tirs rebondissent (+1)', ['antenna'], s => { s.bounce += 1 }),
  I('magnet', 'Aimant à frigo', 0, 'magnet', '#e03131', 'Attire pièces et cœurs de plus loin', ['magnet'], s => { s.magnet += 120 }),
  I('hotsauce', 'Sauce piquante', 0, 'flame', '#ff6b35', '+15% chance de brûler', ['tint_red'], s => { s.burn += 0.15 }),
  I('frostmint', 'Menthe givrée', 0, 'snow', '#a5d8ff', '+12% chance de geler (ralentit)', ['tint_blue'], s => { s.slow += 0.12 }),
  I('goo', 'Gelée verte', 0, 'drop', '#8ce99a', '+15% chance d\'empoisonner', ['tint_green'], s => { s.poison += 0.15 }),
  I('piggy', 'Tirelire', 0, 'pig', '#ffa8c5', '+10% d\'intérêts sur ton or à la fin du round', ['cheeks'], s => { s.interest += 0.10 }),
  I('gloves', 'Gants avides', 0, 'glove', '#fab005', '+20% d\'or par ennemi tué', ['arms'], s => { s.goldMult *= 1.2 }),
  I('dowsing', 'Baguette de sourcier', 0, 'rod', '#a9e34b', 'Une flèche montre la clé secrète quand tu es proche', ['antenna'], s => { s.dowsing += 1 }),
  // ---------- PEU COMMUN ----------
  I('twin', 'Double tuyau', 1, 'gun', '#ced4da', '+1 tir par salve', ['extraEye'], s => { s.shots += 1 }),
  I('rear', 'Canon arrière', 1, 'gun', '#ffa94d', 'Tire aussi vers l\'arrière', ['tail'], s => { s.rear += 1 }),
  I('needle', 'Aiguille', 1, 'spike', '#dee2e6', 'Les tirs transpercent +1 ennemi', ['spikes'], s => { s.pierce += 1 }),
  I('homing', 'Spore chercheuse', 1, 'orb', '#da77f2', 'Les tirs suivent les ennemis', ['antenna'], s => { s.homing += 1 }),
  I('splitter', 'Graine fendue', 1, 'leaf', '#69db7c', 'Les tirs se divisent en 2 éclats à l\'impact', ['leaf2'], s => { s.split += 1 }),
  I('rabbit', 'Patte de lapin', 1, 'boot', '#f8f9fa', '+2 chance, +5% esquive', ['ears'], s => { s.luck += 2; s.dodge += 0.05 }),
  I('fang', 'Croc de vampire', 1, 'fang', '#c92a2a', '5% de chance qu\'un ennemi tué te soigne', ['fangs'], s => { s.lifesteal += 0.05 }),
  I('static', 'Chaussettes statiques', 1, 'bolt', '#ffe066', '+15% chance d\'éclair en chaîne', ['aura_elec'], s => { s.chain += 0.15 }),
  I('cactus', 'Cactus de poche', 1, 'spike', '#51cf66', 'Touché: lance 12 épines. +0.3 dégâts', ['spikes'], s => { s.thorns += 1; s.dmg += 0.3 }),
  I('battery', 'Batterie', 1, 'bolt', '#94d82d', 'Recharge de l\'objet actif -20%', ['gears'], s => { s.cdr += 0.2 }),
  I('crit', 'Œil critique', 1, 'eye', '#ff922b', '+10% coups critiques, +0.5x dégâts critiques', ['monocle'], s => { s.crit += 0.10; s.critMult += 0.5 }),
  I('mush', 'Gros champignon', 1, 'mush', '#fa5252', '+1 dégât, +15% taille des tirs, -5% vitesse', ['mushroom'], s => { s.dmg += 1; s.bsize *= 1.15; s.speed *= 0.95 }),
  I('boomer', 'Boomerang', 1, 'wave', '#e8590c', 'Les tirs reviennent (touchent 2 fois)', ['headband'], s => { s.boomer += 1; s.range *= 1.1 }),
  I('wavy', 'Larmes ondulées', 1, 'wave', '#9775fa', 'Tirs ondulants, +15% dégâts', ['tint_purple'], s => { s.wavy += 1; s.dmgMul *= 1.15 }),
  I('combat', 'Bottes de combat', 1, 'boot', '#495057', '+15% vitesse, +0.4 dégâts', ['boots'], s => { s.speed *= 1.15; s.dmg += 0.4 }),
  I('cointears', 'Larmes dorées', 1, 'coin', '#ffe066', '8% de chance qu\'un tir fasse tomber une pièce', ['tint_gold'], s => { s.coinTears += 0.08 }),
  I('coupon', 'Carnet de coupons', 1, 'ticket', '#63e6be', 'Coffres et boutique -10%', ['glasses'], s => { s.discount *= 0.9 }),
  I('bounty', 'Chasseur de primes', 1, 'skull', '#fcc419', 'Les élites donnent x2 or et plus d\'objets', ['headband'], s => { s.bounty += 1 }),
  // ---------- RARE ----------
  I('explosive', 'Larmes à mèche', 2, 'bomb', '#ff922b', '20% de chance que les tirs explosent', ['tint_gold'], s => { s.explode += 0.2 }),
  I('moon', 'Lune orbitale', 2, 'moon', '#e9ecef', 'Une lune tourne autour de toi: frappe et bloque', ['stars'], s => { s.orbitals += 1 }),
  I('sideguns', 'Canons latéraux', 2, 'gun', '#74c0fc', 'Tire aussi à gauche et à droite', ['arms'], s => { s.side += 1 }),
  I('horn', 'Corne de colère', 2, 'horn', '#e03131', '+40% dégâts', ['horns'], s => { s.dmgMul *= 1.4 }),
  I('hourglass', 'Sablier', 2, 'clock', '#ffd8a8', 'Ennemis et leurs balles 12% plus lents', ['gears'], s => { s.enemySlow = 1 - (1 - s.enemySlow) * 0.88 }),
  I('ghost', 'Drap de fantôme', 2, 'ghosti', '#f1f3f5', '+12% esquive, +10% vitesse', ['ghost'], s => { s.dodge += 0.12; s.speed *= 1.1 }),
  I('lrod', 'Paratonnerre', 2, 'bolt', '#fcc419', '+25% chaîne, les éclairs touchent +1 ennemi', ['aura_elec', 'antenna'], s => { s.chain += 0.25; s.chainN += 1 }),
  I('toxic', 'Nuage toxique', 2, 'skull', '#94d82d', 'Les empoisonnés explosent en nuage, +10% poison', ['aura_poison'], s => { s.toxicSpread += 1; s.poison += 0.1 }),
  I('iceheart', 'Cœur de glace', 2, 'snow', '#4dabf7', 'Les gelés éclatent en éclats, +10% gel', ['aura_ice'], s => { s.iceShatter += 1; s.slow += 0.1 }),
  I('bshield', 'Gardes', 2, 'shield', '#91a7ff', '2 gardes orbitent et bloquent les balles', ['stars'], s => { s.bshield += 2 }),
  I('overclock', 'Puce overclock', 2, 'chip', '#20c997', '+35% cadence, -10% dégâts', ['gears'], s => { s.fireRate *= 1.35; s.dmgMul *= 0.9 }),
  I('goldgun', 'Pistolet doré', 2, 'gun', '#fcc419', '+1% dégâts par 15 or possédé (max +60%)', ['tint_gold'], s => { s.goldGun += 1 }),
  I('goldplate', 'Plaqué or', 2, 'shield', '#ffd43b', '30% de chance de payer en or au lieu de perdre une vie', ['armor'], s => { s.goldPlate += 0.3 }),
  I('jackpot', 'Jackpot', 2, 'coin', '#ff8787', '15% de chance qu\'un coffre donne un objet en plus', ['stars'], s => { s.jackpot += 0.15 }),
  // ---------- ÉPIQUE ----------
  I('dragon', 'Cœur de dragon', 3, 'flame', '#ff4500', '+1 vie, +50% brûlure, traînée de feu', ['aura_fire', 'tail'], (s, p) => { s.burn += 0.5; s.fireTrail += 1; p.maxLives++; p.lives++ }),
  I('angel', 'Ailes d\'ange', 3, 'wing', '#ffffff', '+1 vie, +15% vitesse, ressuscite une fois', ['wings', 'halo'], (s, p) => { p.maxLives++; p.lives++; s.speed *= 1.15; s.revive += 1 }),
  I('quad', 'Quadruple tir', 3, 'gun', '#ffd43b', '+3 tirs par salve, -15% dégâts', ['extraEye', 'extraEye'], s => { s.shots += 3; s.dmgMul *= 0.85 }),
  I('blackhole', 'Noyau trou noir', 3, 'orb', '#7048e8', 'Les tirs attirent les ennemis, +20% dégâts', ['aura_dark'], s => { s.blackhole += 1; s.dmgMul *= 1.2 }),
  I('berserk', 'Masque berserker', 3, 'skull', '#c92a2a', '+25% dégâts, +20% par vie manquante', ['mask'], s => { s.dmgMul *= 1.25; s.berserk += 1 }),
  I('prism', 'Éclat de prisme', 3, 'gem', '#e599f7', 'Les tirs se divisent en +2 éclats', ['tint_purple'], s => { s.split += 2 }),
  I('mirror', 'Âme miroir', 3, 'gem', '#dee2e6', '30% de chance de dupliquer chaque tir', ['stars'], s => { s.mirror += 0.3 }),
  I('plague', 'Masque de peste', 3, 'skull', '#5c940d', 'Empoisonne toujours, poison x2', ['beak'], s => { s.poison += 1; s.plague += 1 }),
  I('midas', 'Toucher de Midas', 3, 'glove', '#ffd43b', '4% de chance qu\'un ennemi tué explose en pluie d\'or', ['tint_gold', 'stars'], s => { s.midas += 0.04 }),
  // ---------- LÉGENDAIRE ----------
  I('crown', 'Couronne d\'étoiles', 4, 'crown', '#ffd43b', 'TOUTES LES STATS AUGMENTENT!', ['crown', 'tint_gold'], s => { s.dmg += 1; s.fireRate *= 1.2; s.speed *= 1.1; s.luck += 3; s.range *= 1.15; s.shotSpeed *= 1.1 }),
  I('brim', 'Œil de soufre', 4, 'eye', '#ff2020', 'Tire des rayons de sang perçants! x2.5 dégâts', ['eyeRed'], s => { s.brim += 1 }),
  I('phoenix', 'Plume de phénix', 4, 'flame', '#ff922b', 'Ressuscite avec toutes tes vies, +30% brûlure', ['phoenix'], s => { s.revive += 1; s.burn += 0.3 }),
  I('godhead', 'Tête divine', 4, 'star', '#fff3bf', 'Tirs très chercheurs + aura sacrée qui brûle', ['aura_holy', 'halo'], s => { s.homing += 2; s.godAura += 1 }),
  I('infinity', 'Boucle infinie', 4, 'ring', '#63e6be', 'Chaque 8e salve libère une nova de 16 tirs', ['stars', 'tint_gold'], s => { s.nova += 1 }),
  I('die', 'Dé du chaos', 4, 'die', '#ff8787', 'Donne immédiatement 3 objets au hasard', ['freckles'], () => { for (let i = 0; i < 3; i++) G.queue.push(rollItem(0, true)) }),
  // ---------- ACTIFS (touche E) ----------
  I('bombbag', 'Sac de bombes', 0, 'bomb', '#ff6b6b', 'ACTIF: pose une énorme bombe (8s)', [], null, { active: { cd: 8, fn: 'bomb' } }),
  I('dash', 'Écharpe éclair', 1, 'boot', '#74c0fc', 'ACTIF: ruée invincible qui percute (3s)', [], null, { active: { cd: 3, fn: 'dash' } }),
  I('bell', 'Cloche nova', 1, 'bell', '#ffd43b', 'ACTIF: anneau de 24 tirs (6s)', [], null, { active: { cd: 6, fn: 'nova' } }),
  I('watch', 'Chronomètre', 2, 'clock', '#a5d8ff', 'ACTIF: arrête le temps 3s (20s)', [], null, { active: { cd: 20, fn: 'freeze' } }),
  I('rage', 'Potion de rage', 2, 'potion', '#ff4d6d', 'ACTIF: x2 dégâts et cadence pendant 5s (18s)', [], null, { active: { cd: 18, fn: 'rage' } }),
  I('meteor', 'Bâton météore', 3, 'star', '#ff922b', 'ACTIF: 8 météores sur les ennemis (15s)', [], null, { active: { cd: 15, fn: 'meteor' } }),
  I('eraser', 'Gomme à balles', 3, 'cube', '#ffc9c9', 'ACTIF: efface les balles ennemies (10s)', [], null, { active: { cd: 10, fn: 'eraser' } }),
  I('totem', 'Totem clone', 4, 'skull', '#63e6be', 'ACTIF: 2 clones de Pip pendant 10s (28s)', [], null, { active: { cd: 28, fn: 'clone' } }),
];

/* ---- unique boss items (Épique) ---- */
const BOSS_ITEMS = [
  I('b_maw', 'Croc de la Gueule', 3, 'fang', '#ff6b6b', '+30% dégâts, 10% de chance de morsure (x3)', ['fangs', 'horns'], s => { s.dmgMul *= 1.3; s.bite += 0.1 }, { boss: 1 }),
  I('b_queen', 'Pétale de la Reine', 3, 'petal', '#f06595', 'Chaque 5e salve lance une spirale de pétales', ['leaf2', 'tint_red'], s => { s.petal += 1 }, { boss: 1 }),
  I('b_watcher', 'Iris du Guetteur', 3, 'eye', '#fcc419', '+1 tir, +15% critique, +1 perforation', ['extraEye'], s => { s.shots += 1; s.crit += 0.15; s.pierce += 1 }, { boss: 1 }),
  I('b_colossus', 'Cœur du Colosse', 3, 'heart', '#adb5bd', '+2 vies max, +1 bouclier, +recul', ['armor', 'big'], (s, p) => { p.maxLives += 2; p.lives += 2; p.shieldMax++; p.shield++; s.knock *= 1.5 }, { boss: 1 }),
  I('b_wyrm', 'Écaille du Wyrm', 3, 'snow', '#74c0fc', '+25% gel, les gelés subissent +50% dégâts', ['aura_ice', 'tail'], s => { s.slow += 0.25; s.wyrm += 0.5 }, { boss: 1 }),
  I('b_hive', 'Gelée royale', 3, 'drop', '#ffd43b', '3 abeilles alliées attaquent pour toi', ['wings'], s => { s.bees += 3 }, { boss: 1 }),
  I('b_magma', 'Couronne de magma', 3, 'crown', '#ff6b35', '+35% brûlure, les ennemis en feu explosent', ['aura_fire', 'crown'], s => { s.burn += 0.35; s.magmaBoom += 1 }, { boss: 1 }),
  I('b_hoarder', 'Bourse du Thésauriseur', 3, 'bag', '#fcc419', '+50% or, +1 dégât par 100 or (max +5)', ['tint_gold'], s => { s.goldMult *= 1.5; s.hoard += 1 }, { boss: 1 }),
  I('b_void', 'Miroir du Néant', 3, 'gem', '#9775fa', '+15% esquive, esquiver libère une nova', ['aura_dark'], s => { s.dodge += 0.15; s.dodgeNova += 1 }, { boss: 1 }),
  I('b_djinn', 'Lampe du Djinn', 3, 'lamp', '#4dabf7', '+35% éclair en chaîne, +2 cibles', ['aura_elec'], s => { s.chain += 0.35; s.chainN += 2 }, { boss: 1 }),
];

/* ---- cursed items (boutique secrète): gros bonus + malus ---- */
const CURSED = [
  I('c_glass', 'Canon de verre', 5, 'gem', '#ff8787', 'x2 dégâts  /  vies max divisées par 2', ['tint_red', 'eyeRed'], (s, p) => { s.dmgMul *= 2; p.maxLives = Math.max(1, Math.ceil(p.maxLives / 2)); p.lives = Math.min(p.lives, p.maxLives) }, { cursed: 1, good: 'x2 dégâts', bad: 'Vies max ÷2' }),
  I('c_blood', 'Pacte de sang', 5, 'drop', '#c92a2a', '+100% cadence  /  -1 vie max', ['fangs', 'tint_red'], (s, p) => { s.fireRate *= 2; lifeDown(p) }, { cursed: 1, good: '+100% cadence', bad: '-1 vie max' }),
  I('c_lead', 'Couronne de plomb', 5, 'crown', '#868e96', '+4 chance, coffres -30%  /  -20% vitesse', ['crown'], s => { s.luck += 4; s.discount *= 0.7; s.speed *= 0.8 }, { cursed: 1, good: '+4 chance, coffres -30%', bad: '-20% vitesse' }),
  I('c_demon', 'Œil démoniaque', 5, 'eye', '#e03131', '+2 tirs chercheurs  /  ennemis +20% vitesse', ['eyeRed', 'horns'], s => { s.shots += 2; s.homing += 1; s.enemySpd *= 1.2 }, { cursed: 1, good: '+2 tirs, chercheurs', bad: 'Ennemis +20% vitesse' }),
  I('c_midas', 'Malédiction de Midas', 5, 'coin', '#fcc419', '+100% or  /  les cœurs ne soignent plus', ['tint_gold'], s => { s.goldMult *= 2; s.noHeal = 1 }, { cursed: 1, good: '+100% or', bad: 'Les cœurs ne soignent plus' }),
  I('c_time', 'Voleur de temps', 5, 'clock', '#748ffc', 'Ennemis -30% vitesse  /  recharge active x2', ['gears'], s => { s.enemySlow = 1 - (1 - s.enemySlow) * 0.7; s.cdMult *= 2 }, { cursed: 1, good: 'Ennemis -30% vitesse', bad: 'Recharge active x2' }),
  I('c_titan', 'Forme de Titan', 5, 'heart', '#a9e34b', '+3 vies max, +60% dégâts  /  -25% vitesse, plus gros', ['big', 'big', 'horns'], (s, p) => { p.maxLives += 3; p.lives += 3; s.dmgMul *= 1.6; s.speed *= 0.75; s.bodyScale *= 1.35 }, { cursed: 1, good: '+3 vies, +60% dégâts', bad: '-25% vitesse, hitbox +35%' }),
  I('c_feather', 'Poids plume', 5, 'wing', '#e7f5ff', '+50% vitesse, +20% esquive  /  -1 vie max', ['wings'], (s, p) => { s.speed *= 1.5; s.dodge += 0.2; lifeDown(p) }, { cursed: 1, good: '+50% vitesse, +20% esquive', bad: '-1 vie max' }),
  I('c_vamp', 'Soif vampirique', 5, 'fang', '#862e9c', '12% de soin par élimination  /  -40% portée', ['fangs', 'aura_dark'], s => { s.lifesteal += 0.12; s.range *= 0.6 }, { cursed: 1, good: '12% soin par kill', bad: '-40% portée' }),
  I('c_chaos', 'Larmes du chaos', 5, 'star', '#e599f7', '+25% brûlure/poison/gel/chaîne  /  tirs imprécis', ['tint_purple', 'aura_elec'], s => { s.burn += 0.25; s.poison += 0.25; s.slow += 0.25; s.chain += 0.25; s.spreadChaos += 0.35 }, { cursed: 1, good: '+25% à tous les effets', bad: 'Tirs dispersés' }),
  I('c_core', 'Cœur surchargé', 5, 'chip', '#ff922b', '+150% dégâts  /  -40% cadence', ['aura_fire'], s => { s.dmgMul *= 2.5; s.fireRate *= 0.6 }, { cursed: 1, good: '+150% dégâts', bad: '-40% cadence' }),
  I('c_greed', 'Marché de l\'avarice', 5, 'bag', '#ffd43b', 'Chaque coffre donne 2 objets  /  coffres +60% prix', ['tint_gold'], s => { s.chestDouble = 1; s.discount *= 1.6 }, { cursed: 1, good: 'Coffres: 2 objets', bad: 'Coffres +60% prix' }),
  I('c_cloak', 'Cape d\'ombre', 5, 'ghosti', '#495057', '+25% esquive, invulnérabilité x2  /  -30% dégâts', ['ghost', 'mask'], s => { s.dodge += 0.25; s.invMult *= 2; s.dmgMul *= 0.7 }, { cursed: 1, good: '+25% esquive, invuln. x2', bad: '-30% dégâts' }),
  I('c_doom', 'Horloge du destin', 5, 'clock', '#f03e3e', '+60% dégâts et cadence  /  +35% d\'ennemis', ['eyeRed'], s => { s.dmgMul *= 1.6; s.fireRate *= 1.6; s.spawnMult *= 1.35 }, { cursed: 1, good: '+60% dégâts et cadence', bad: '+35% d\'ennemis' }),
  I('c_blade', 'Lame insatiable', 5, 'spike', '#ced4da', '+3 perforation, +50% dégâts  /  perd tous les boucliers', ['spikes', 'spikes'], (s, p) => { s.pierce += 3; s.dmgMul *= 1.5; p.shieldMax = 0; p.shield = 0; s.noShield = 1 }, { cursed: 1, good: '+3 perforation, +50% dégâts', bad: 'Plus jamais de boucliers' }),
];

const ALL_ITEMS = [...ITEMS, ...BOSS_ITEMS, ...CURSED];
const IT = Object.fromEntries(ALL_ITEMS.map(i => [i.id, i]));

const SYN = [
  { id: 'thermal', name: 'Choc thermique', req: ['hotsauce', 'frostmint'], desc: 'Ennemis brûlés + gelés: dégâts x2' },
  { id: 'cluster', name: 'Bombes à fragmentation', req: ['explosive', ['splitter', 'prism']], desc: 'Les éclats explosent toujours' },
  { id: 'pinball', name: 'Flipper', req: ['rubber', ['static', 'lrod']], desc: 'Chaque rebond lance un éclair' },
  { id: 'napalm', name: 'Napalm', req: [['dragon', 'hotsauce', 'b_magma'], 'explosive'], desc: 'Les explosions laissent du feu' },
  { id: 'supercond', name: 'Supraconducteur', req: [['iceheart', 'frostmint', 'b_wyrm'], ['lrod', 'b_djinn']], desc: 'Éclairs x3 sur les ennemis gelés' },
  { id: 'seraph', name: 'Séraphin', req: ['angel', 'godhead'], desc: '+1 vie, énorme aura sacrée', apply: (s, p) => { p.maxLives++; p.lives++ } },
  { id: 'ironthorns', name: 'Épines de fer', req: ['cactus', 'thickskin'], desc: 'Double épines, +1 bouclier', apply: (s, p) => { if (!s.noShield) { p.shieldMax++; p.shield++ } } },
  { id: 'sugarrush', name: 'Rush de sucre', req: ['coffee', 'sugar'], desc: '+10% vitesse et cadence', apply: s => { s.speed *= 1.1; s.fireRate *= 1.1 } },
  { id: 'gravwell', name: 'Puits de gravité', req: ['moon', 'blackhole'], desc: '+2 lunes, attire les ennemis', apply: s => { s.orbitals += 2 } },
  { id: 'bloodlust', name: 'Soif de sang', req: ['fang', ['berserk', 'c_vamp']], desc: 'Les éliminations soignent 2x plus' },
  { id: 'laserfan', name: 'Éventail laser', req: ['brim', ['twin', 'quad']], desc: 'Rayons plus larges, +30% dégâts', apply: s => { s.dmgMul *= 1.3 } },
  { id: 'seeker', name: 'Boucle chercheuse', req: ['homing', 'boomer'], desc: '+30% dégâts, meilleur guidage', apply: s => { s.dmgMul *= 1.3; s.homing += 1 } },
  { id: 'plaguestorm', name: 'Tempête de peste', req: ['toxic', ['plague', 'goo']], desc: 'Nuages plus gros, poison plus rapide' },
  { id: 'prismstorm', name: 'Kaléidoscope', req: ['prism', 'mirror'], desc: '+1 tir, +1 éclat', apply: s => { s.shots += 1; s.split += 1 } },
  { id: 'stormcaller', name: 'Maître des orages', req: ['static', 'lrod'], desc: 'Les éclairs touchent +2 ennemis', apply: s => { s.chainN += 2 } },
  { id: 'fortress', name: 'Forteresse', req: ['bshield', 'moon'], desc: '+2 gardes qui blessent', apply: s => { s.bshield += 2 } },
  { id: 'goldrush', name: 'Fièvre de l\'or', req: ['gloves', ['goldgun', 'b_hoarder', 'midas']], desc: '+30% or, les pièces donnent +dégâts', apply: s => { s.goldMult *= 1.3; s.goldGun += 0.5 } },
  { id: 'banker', name: 'Banquier', req: ['piggy', ['coupon', 'jackpot']], desc: 'Intérêts +10%, coffres -10%', apply: s => { s.interest += 0.1; s.discount *= 0.9 } },
];
const STAGES = [[0, 'Pip Pousse'], [4, 'Pip Germe'], [9, 'Pip Bourgeon'], [15, 'Pip Fleuri'], [22, 'Fleur d\'épines'], [30, 'Floraison ancienne'], [40, 'Fleur cosmique']];

/* ================= MONSTERS ================= */
// arch: chase, swarm, shooter, tank, dasher, bomber, spinner, ghost, splitter, summoner, sniper, burrower, thief, rich, mimic
const M = (name, arch, hp, spd, r, col, col2, shape, feat, gold, bc) => ({ name, arch, hp, spd, r, col, col2, shape, feat, gold, bc: bc || '#ff8787' });
const MON = {
  // 1 Prairie
  sproutling: M('Pousselin', 'chase', 9, 78, 13, '#7bd36b', '#2f9e44', 'blob', ['leaf'], 3),
  bee: M('Bourdon', 'swarm', 5, 150, 10, '#ffd43b', '#e67700', 'bug', ['wings', 'stripes'], 2),
  seedspit: M('Cracheur', 'shooter', 11, 62, 13, '#a9e34b', '#5c940d', 'round', ['petals'], 4, '#d8f5a2'),
  mossback: M('Dos-de-mousse', 'tank', 45, 42, 22, '#8d6e63', '#4e342e', 'shell', ['moss'], 9),
  // 2 Forêt champignon
  sporeling: M('Sporelin', 'splitter', 15, 64, 15, '#b197fc', '#5f3dc4', 'blob', ['cap'], 4),
  shroombomb: M('Champi-bombe', 'bomber', 9, 118, 12, '#ff8787', '#c92a2a', 'round', ['cap', 'fuse'], 4, '#ffa94d'),
  glowcap: M('Luminobulbe', 'spinner', 28, 30, 17, '#66d9e8', '#0b7285', 'tall', ['cap', 'glow'], 7, '#99e9f2'),
  fungalbrute: M('Brute fongique', 'tank', 50, 40, 23, '#9775fa', '#3b1f87', 'tall', ['cap', 'spots'], 10),
  // 3 Désert
  scarab: M('Scarabée', 'swarm', 6, 145, 10, '#38d9a9', '#087f5b', 'bug', ['shellbug'], 2),
  sandworm: M('Ver des sables', 'burrower', 22, 90, 16, '#e9c46a', '#a67c00', 'worm', ['teeth'], 6, '#ffe8a1'),
  cactusgun: M('Cactus tireur', 'shooter', 14, 50, 14, '#69db7c', '#2b8a3e', 'tall', ['spikes'], 5, '#c0eb75'),
  dunecharger: M('Chargeur des dunes', 'dasher', 14, 70, 14, '#f4a261', '#9c4a1a', 'quad', ['horns'], 5),
  // 4 Toundra
  frostimp: M('Diablotin givré', 'chase', 10, 85, 12, '#a5d8ff', '#1971c2', 'round', ['horns'], 3),
  icearcher: M('Archer de glace', 'sniper', 12, 60, 13, '#d0ebff', '#4dabf7', 'hood', ['bow'], 5, '#a5d8ff'),
  yeti: M('Yéti', 'tank', 55, 48, 24, '#f8f9fa', '#adb5bd', 'round', ['mane', 'horns'], 10),
  snowwisp: M('Feu follet', 'ghost', 14, 95, 12, '#e7f5ff', '#74c0fc', 'ghost', ['glow'], 4, '#d0ebff'),
  // 5 Marais
  bogslime: M('Slime des marais', 'splitter', 16, 60, 15, '#94d82d', '#5c940d', 'slime', ['bubbles'], 4),
  leech: M('Sangsue', 'swarm', 6, 135, 10, '#495057', '#212529', 'worm', ['teeth'], 2),
  toad: M('Crapaud cracheur', 'shooter', 14, 58, 15, '#82c91e', '#2b8a3e', 'round', ['spots'], 5, '#c0eb75'),
  swamphag: M('Sorcière des marais', 'summoner', 24, 45, 15, '#5c7cfa', '#364fc7', 'hood', ['glow'], 8, '#91a7ff'),
  // 6 Cavernes de cristal
  crystalbat: M('Chauve-souris', 'swarm', 6, 160, 10, '#da77f2', '#862e9c', 'bat', ['wings'], 2),
  gemgolem: M('Golem de gemmes', 'tank', 60, 38, 24, '#748ffc', '#364fc7', 'crystal', ['gem'], 11, '#bac8ff'),
  prismturret: M('Tourelle prisme', 'spinner', 30, 25, 17, '#e599f7', '#9c36b5', 'crystal', ['glow'], 7, '#f3d9fa'),
  shardlancer: M('Lancier d\'éclat', 'dasher', 15, 72, 13, '#91a7ff', '#4263eb', 'crystal', ['spikes'], 5),
  // 7 Faille volcanique
  emberimp: M('Diablotin braise', 'chase', 10, 90, 12, '#ff922b', '#c92a2a', 'flame', ['horns'], 3),
  magmaslug: M('Limace de magma', 'bomber', 12, 100, 14, '#ff6b35', '#862e00', 'slime', ['glow'], 4, '#ffa94d'),
  firecaster: M('Pyromancien', 'shooter', 15, 55, 14, '#e03131', '#5c0011', 'hood', ['flameHand'], 6, '#ff922b'),
  obsidian: M('Chevalier d\'obsidienne', 'dasher', 22, 65, 15, '#343a40', '#000000', 'round', ['helm'], 7),
  // 8 Cimetière hanté
  wraith: M('Spectre', 'ghost', 16, 92, 13, '#ced4da', '#495057', 'ghost', ['hoodGhost'], 4, '#dee2e6'),
  skelarcher: M('Squelette archer', 'sniper', 12, 58, 13, '#f1f3f5', '#868e96', 'skull', ['bow'], 5, '#fff'),
  gravedigger: M('Fossoyeur', 'burrower', 24, 85, 15, '#8d6e63', '#3e2723', 'hood', ['shovel'], 6, '#bcaaa4'),
  bonepile: M('Tas d\'os', 'splitter', 18, 60, 15, '#e9ecef', '#adb5bd', 'skull', ['bones'], 5),
  // 9 Ruines mécaniques
  cogdrone: M('Drone rouage', 'swarm', 7, 150, 10, '#e8a23a', '#8a4b08', 'mech', ['gears', 'prop'], 2),
  turretbot: M('Robot tourelle', 'spinner', 32, 28, 17, '#adb5bd', '#495057', 'mech', ['gun'], 7, '#ffe066'),
  pistonbrute: M('Brute à piston', 'tank', 60, 44, 24, '#c08552', '#5a3410', 'mech', ['gears'], 11),
  sniperbot: M('Robot sniper', 'sniper', 14, 55, 13, '#ced4da', '#343a40', 'mech', ['scope'], 6, '#ff6b6b'),
  // 10 Le Néant
  voideye: M('Œil du néant', 'shooter', 16, 60, 15, '#9775fa', '#2b1166', 'eye', ['tentacles'], 6, '#d0bfff'),
  stalker: M('Rôdeur d\'ombre', 'dasher', 18, 80, 13, '#212529', '#000000', 'quad', ['spikes', 'glow'], 6),
  riftspawner: M('Engendreur', 'summoner', 30, 40, 17, '#7048e8', '#1b0a4a', 'eye', ['rift'], 9, '#b197fc'),
  nullghost: M('Fantôme nul', 'ghost', 18, 100, 13, '#5f3dc4', '#12002b', 'ghost', ['glow'], 5, '#9775fa'),
  // ---- monstres de l'argent (toutes les cartes) ----
  thief: M('Gobelin voleur', 'thief', 14, 175, 12, '#51cf66', '#2b8a3e', 'round', ['sack', 'ears'], 0),
  goldgolem: M('Golem d\'or', 'rich', 90, 45, 25, '#fcc419', '#b07b00', 'crystal', ['gem'], 60),
  mimic: M('Mimique', 'mimic', 40, 120, 18, '#a0522d', '#4a2511', 'chest', ['teeth'], 0),
};

/* ================= BIOMES (10 maps) ================= */
const BIOMES = [
  { id: 'meadow', name: 'Prairie Verdoyante', g: ['#4f8a3c', '#467d35', '#5c9a45'], dark: '#2d5a22', obs: ['tree', 'rock', 'bush'], decor: ['grass', 'flower', 'pebble'], pool: '#3d7fbf', part: 'leaf', mon: ['sproutling', 'bee', 'seedspit', 'mossback'], tint: 'rgba(255,240,180,0.05)' },
  { id: 'mushroom', name: 'Forêt Champignon', g: ['#3c3458', '#352d4f', '#463d66'], dark: '#1f1a33', obs: ['bigmush', 'tree2', 'rock'], decor: ['minimush', 'glowdot', 'grass2'], pool: '#5f3dc4', part: 'spore', mon: ['sporeling', 'shroombomb', 'glowcap', 'fungalbrute'], tint: 'rgba(120,80,255,0.07)' },
  { id: 'desert', name: 'Désert Brûlant', g: ['#d9b26f', '#cfa763', '#e3be7d'], dark: '#a07a3c', obs: ['cactus', 'sandrock', 'bones'], decor: ['ripple', 'pebble', 'skullsm'], pool: '#2f9e8f', part: 'dust', mon: ['scarab', 'sandworm', 'cactusgun', 'dunecharger'], tint: 'rgba(255,190,90,0.07)' },
  { id: 'tundra', name: 'Toundra Gelée', g: ['#dbe7f0', '#cfdde8', '#e6eff6'], dark: '#94aabb', obs: ['pine', 'icerock', 'icespike'], decor: ['snowtuft', 'sparkle', 'pebble'], pool: '#8ec5ff', part: 'snow', mon: ['frostimp', 'icearcher', 'yeti', 'snowwisp'], tint: 'rgba(160,210,255,0.08)' },
  { id: 'swamp', name: 'Marais Toxique', g: ['#3d4a2a', '#364225', '#465532'], dark: '#1f2614', obs: ['deadtree', 'mossrock', 'reed'], decor: ['lily', 'grass2', 'bubble'], pool: '#6b8e23', part: 'bubble', mon: ['bogslime', 'leech', 'toad', 'swamphag'], tint: 'rgba(140,200,60,0.07)' },
  { id: 'crystal', name: 'Cavernes de Cristal', g: ['#2b2f4a', '#262a42', '#323757'], dark: '#14172a', obs: ['crystal', 'rock', 'crystal2'], decor: ['shard', 'glowdot', 'pebble'], pool: '#4c6ef5', part: 'sparkle', mon: ['crystalbat', 'gemgolem', 'prismturret', 'shardlancer'], tint: 'rgba(150,120,255,0.07)' },
  { id: 'volcano', name: 'Faille Volcanique', g: ['#3a2622', '#33211d', '#45302a'], dark: '#1a0e0b', obs: ['basalt', 'lavarock', 'obsidian'], decor: ['crack', 'ember', 'pebble'], pool: '#ff5a1f', part: 'ember', mon: ['emberimp', 'magmaslug', 'firecaster', 'obsidian'], tint: 'rgba(255,90,30,0.08)' },
  { id: 'graveyard', name: 'Cimetière Hanté', g: ['#3a3d3a', '#343734', '#424642'], dark: '#1c1e1c', obs: ['tomb', 'deadtree', 'crypt'], decor: ['grass2', 'skullsm', 'candle'], pool: '#3b5b5b', part: 'wisp', mon: ['wraith', 'skelarcher', 'gravedigger', 'bonepile'], tint: 'rgba(120,255,200,0.05)' },
  { id: 'clockwork', name: 'Ruines Mécaniques', g: ['#5a4a3a', '#524334', '#665443'], dark: '#2c231a', obs: ['pillar', 'gearpile', 'pipe'], decor: ['bolt', 'plate', 'pebble'], pool: '#2f6f6f', part: 'steam', mon: ['cogdrone', 'turretbot', 'pistonbrute', 'sniperbot'], tint: 'rgba(255,200,120,0.06)' },
  { id: 'void', name: 'Le Néant', g: ['#16112a', '#120e23', '#1d1636'], dark: '#05030c', obs: ['voidrock', 'monolith', 'voidcrystal'], decor: ['star', 'glowdot', 'rune'], pool: '#3b1f87', part: 'voidstar', mon: ['voideye', 'stalker', 'riftspawner', 'nullghost'], tint: 'rgba(160,100,255,0.08)' },
];

/* ================= BOSSES (aléatoires) ================= */
const BOSSES = [
  { kind: 'maw', name: 'LA GRANDE GUEULE', col: '#e03131', col2: '#5c0011', r: 48, hp: 260, item: 'b_maw' },
  { kind: 'queen', name: 'REINE DES PÉTALES', col: '#e64980', col2: '#5c0f30', r: 44, hp: 240, item: 'b_queen' },
  { kind: 'watcher', name: 'LE GUETTEUR', col: '#f1f3f5', col2: '#5f3dc4', r: 44, hp: 230, item: 'b_watcher' },
  { kind: 'colossus', name: 'COLOSSE DE PIERRE', col: '#868e96', col2: '#343a40', r: 56, hp: 340, item: 'b_colossus' },
  { kind: 'wyrm', name: 'WYRM DE GIVRE', col: '#74c0fc', col2: '#1864ab', r: 30, hp: 270, item: 'b_wyrm' },
  { kind: 'hive', name: 'MÈRE DE LA RUCHE', col: '#fcc419', col2: '#7a4a00', r: 46, hp: 250, item: 'b_hive' },
  { kind: 'magma', name: 'ROI DE MAGMA', col: '#ff6b35', col2: '#5c1a00', r: 46, hp: 280, item: 'b_magma' },
  { kind: 'hoarder', name: 'LE THÉSAURISEUR', col: '#ffd43b', col2: '#8a5a00', r: 44, hp: 260, item: 'b_hoarder' },
  { kind: 'voidtwin', name: 'JUMEAU DU NÉANT', col: '#7048e8', col2: '#12002b', r: 38, hp: 230, item: 'b_void' },
  { kind: 'djinn', name: 'DJINN DES ORAGES', col: '#4dabf7', col2: '#0b3a6e', r: 42, hp: 240, item: 'b_djinn' },
];

/* ================= ROUNDS SPÉCIAUX ================= */
const SPECIALS = [
  { id: 'goldrush', name: 'RUÉE VERS L\'OR', col: '#ffd43b', desc: 'Or x2, voleurs et golems d\'or partout!' },
  { id: 'bloodmoon', name: 'LUNE DE SANG', col: '#ff4d4d', desc: 'Beaucoup d\'élites, mais 3x plus d\'objets lâchés' },
  { id: 'darkness', name: 'TÉNÈBRES', col: '#9775fa', desc: 'Tu ne vois presque rien... coffres -30%' },
  { id: 'horde', name: 'LA HORDE', col: '#ff922b', desc: 'Ennemis x2.5 mais plus faibles, or +30%' },
  { id: 'treasure', name: 'PLANÈTE AU TRÉSOR', col: '#63e6be', desc: 'Deux fois plus de coffres, -40%! Ennemis plus rapides' },
  { id: 'champions', name: 'DOUBLE BOSS', col: '#e599f7', desc: 'Deux boss en même temps. Deux chances de butin!' },
];
