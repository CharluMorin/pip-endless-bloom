'use strict';
/* ================= LANGUAGE (Français / English) ================= */
let LANG = load('pip_lang') === 'en' ? 'en' : 'fr';
const tr = (fr, en) => LANG === 'en' ? en : fr;
function setLang(l) { LANG = l; store('pip_lang', l); document.documentElement.lang = l; }
document.documentElement.lang = LANG;

const EN = {
  rar: ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary', 'Cursed'],
  stages: ['Sprout Pip', 'Seedling Pip', 'Budding Pip', 'Blooming Pip', 'Thornbloom', 'Ancient Bloom', 'Cosmic Bloom'],
  diff: ['Easy', 'Medium', 'Hard', 'Very hard', 'Brutal', 'Nightmare', 'IMPOSSIBLE'],
  biomes: { meadow: 'Verdant Meadow', mushroom: 'Mushroom Forest', desert: 'Scorching Desert', tundra: 'Frozen Tundra', swamp: 'Toxic Swamp', crystal: 'Crystal Caverns', volcano: 'Volcanic Rift', graveyard: 'Haunted Graveyard', clockwork: 'Clockwork Ruins', void: 'The Void' },
  bosses: { maw: 'THE GREAT MAW', queen: 'PETAL QUEEN', watcher: 'THE WATCHER', colossus: 'STONE COLOSSUS', wyrm: 'FROST WYRM', hive: 'HIVE MOTHER', magma: 'MAGMA KING', hoarder: 'THE HOARDER', voidtwin: 'VOID TWIN', djinn: 'STORM DJINN' },
  specials: {
    goldrush: ['GOLD RUSH', 'Gold x2, thieves and gold golems everywhere!'], bloodmoon: ['BLOOD MOON', 'Lots of elites, but 3x more item drops'],
    darkness: ['DARKNESS', 'You can barely see... chests -30%'], horde: ['THE HORDE', 'Enemies x2.5 but weaker, gold +30%'],
    treasure: ['TREASURE PLANET', 'Twice the chests, -40%! Faster enemies'], champions: ['DOUBLE BOSS', 'Two bosses at once. Two chances at loot!'],
  },
  syn: {
    thermal: ['Thermal Shock', 'Burning + chilled foes take x2 damage'], cluster: ['Cluster Bombs', 'Shards always explode'], pinball: ['Pinball', 'Every bounce fires lightning'],
    napalm: ['Napalm', 'Explosions leave fire behind'], supercond: ['Superconductor', 'Lightning x3 on chilled foes'], seraph: ['Seraph', '+1 life, huge holy aura'],
    ironthorns: ['Iron Thorns', 'Double spikes, +1 shield'], sugarrush: ['Sugar Rush', '+10% speed and fire rate'], gravwell: ['Gravity Well', '+2 moons that pull enemies'],
    bloodlust: ['Bloodlust', 'Kills heal twice as often'], laserfan: ['Laser Fan', 'Wider beams, +30% damage'], seeker: ['Seeker Loop', '+30% damage, better homing'],
    plaguestorm: ['Plague Storm', 'Bigger clouds, faster poison'], prismstorm: ['Kaleidoscope', '+1 shot, +1 shard'], stormcaller: ['Stormcaller', 'Lightning hits +2 foes'],
    fortress: ['Fortress', '+2 wards that hurt'], goldrush: ['Gold Fever', '+30% gold, coins add damage'], banker: ['Banker', 'Interest +10%, chests -10%'],
  },
  items: {
    sugar: ['Sugar Cube', '+0.5 damage'], coffee: ['Coffee Bean', '+12% fire rate'], sneakers: ['Sneakers', '+10% speed'], sling: ['Slingshot Band', '+15% shot speed, +10% range'],
    binoc: ['Binoculars', '+25% range'], penny: ['Lucky Penny', '+1 luck (better rarities)'], bandaid: ['Band-Aid', '+1 max life and heal 1'], thickskin: ['Thick Skin', '+1 shield (recharges every round)'],
    pebble: ['Heavy Pebble', '+30% shot size, +50% knockback, +0.3 damage'], rubber: ['Rubber Ball', 'Shots bounce (+1)'], magnet: ['Fridge Magnet', 'Pulls coins and hearts from farther away'],
    hotsauce: ['Hot Sauce', '+15% burn chance'], frostmint: ['Frost Mint', '+12% chill chance (slows)'], goo: ['Green Goo', '+15% poison chance'], piggy: ['Piggy Bank', '+10% interest on your gold at round end'],
    gloves: ['Greedy Gloves', '+20% gold per kill'], dowsing: ['Dowsing Rod', 'An arrow points to the secret key when you are close'],
    twin: ['Twin Pipe', '+1 shot per volley'], rear: ['Rear Cannon', 'Also fires backwards'], needle: ['Sewing Needle', 'Shots pierce +1 enemy'], homing: ['Homing Spore', 'Shots seek enemies'],
    splitter: ['Splitter Seed', 'Shots split into 2 shards on hit'], rabbit: ['Rabbit Foot', '+2 luck, +5% dodge'], fang: ['Vampire Fang', '5% chance that kills heal you'], static: ['Static Socks', '+15% chain lightning chance'],
    cactus: ['Pocket Cactus', 'When hit, fire 12 spikes. +0.3 damage'], battery: ['Battery Pack', 'Active item cooldown -20%'], crit: ['Critical Eye', '+10% crit chance, +0.5x crit damage'],
    mush: ['Big Mushroom', '+1 damage, +15% shot size, -5% speed'], boomer: ['Boomerang', 'Shots come back (hit twice)'], wavy: ['Wavy Tears', 'Wavy shots, +15% damage'], combat: ['Combat Boots', '+15% speed, +0.4 damage'],
    cointears: ['Golden Tears', '8% chance a shot drops a coin'], coupon: ['Coupon Book', 'Chests and shop -10%'], bounty: ['Bounty Hunter', 'Elites give x2 gold and more items'],
    explosive: ['Fuse Tears', '20% chance shots explode'], moon: ['Orbiting Moon', 'A moon orbits you: hits and blocks'], sideguns: ['Side Guns', 'Also fires left and right'], horn: ['Horn of Wrath', '+40% damage'],
    hourglass: ['Hourglass', 'Enemies and their bullets 12% slower'], ghost: ['Ghost Sheet', '+12% dodge, +10% speed'], lrod: ['Lightning Rod', '+25% chain, lightning hits +1 enemy'],
    toxic: ['Toxic Cloud', 'Poisoned foes burst into clouds, +10% poison'], iceheart: ['Ice Heart', 'Chilled foes shatter into shards, +10% chill'], bshield: ['Bullet Wards', '2 wards orbit you and block bullets'],
    overclock: ['Overclock Chip', '+35% fire rate, -10% damage'], goldgun: ['Golden Gun', '+1% damage per 15 gold held (max +60%)'], goldplate: ['Gold Plating', '30% chance to pay gold instead of losing a life'],
    jackpot: ['Jackpot', '15% chance a chest gives an extra item'], dragon: ['Dragon Heart', '+1 life, +50% burn, fire trail'], angel: ['Angel Wings', '+1 life, +15% speed, revive once'],
    quad: ['Quad Shot', '+3 shots per volley, -15% damage'], blackhole: ['Black Hole Core', 'Shots pull enemies in, +20% damage'], berserk: ['Berserker Mask', '+25% damage, +20% per missing life'],
    prism: ['Prism Shard', 'Shots split into +2 shards on hit'], mirror: ['Mirror Soul', '30% chance to duplicate each shot'], plague: ['Plague Mask', 'Always poisons, poison x2'],
    midas: ['Midas Touch', '4% chance a kill bursts into a gold shower'], crown: ['Crown of Stars', 'ALL STATS UP!'], brim: ['Brimstone Eye', 'Fires piercing blood beams! x2.5 damage'],
    phoenix: ['Phoenix Feather', 'Revive with all your lives, +30% burn'], godhead: ['God Head', 'Strong homing + holy burning aura'], infinity: ['Infinity Loop', 'Every 8th volley fires a 16-shot nova'],
    die: ['Chaos Die', 'Instantly grants 3 random items'], bombbag: ['Bomb Bag', 'ACTIVE: drop a huge bomb (8s)'], dash: ['Dash Scarf', 'ACTIVE: invincible ramming dash (3s)'],
    bell: ['Nova Bell', 'ACTIVE: ring of 24 shots (6s)'], watch: ['Stopwatch', 'ACTIVE: stop time for 3s (20s)'], rage: ['Rage Potion', 'ACTIVE: x2 damage and fire rate for 5s (18s)'],
    meteor: ['Meteor Staff', 'ACTIVE: 8 meteors on enemies (15s)'], eraser: ['Bullet Eraser', 'ACTIVE: erase enemy bullets (10s)'], totem: ['Clone Totem', 'ACTIVE: 2 Pip clones for 10s (28s)'],
    b_maw: ['Maw\'s Fang', '+30% damage, 10% chance to bite (x3)'], b_queen: ['Queen\'s Petal', 'Every 5th volley fires a petal spiral'], b_watcher: ['Watcher\'s Iris', '+1 shot, +15% crit, +1 pierce'],
    b_colossus: ['Colossus Heart', '+2 max lives, +1 shield, +knockback'], b_wyrm: ['Wyrm Scale', '+25% chill, chilled foes take +50% damage'], b_hive: ['Royal Jelly', '3 allied bees fight for you'],
    b_magma: ['Magma Crown', '+35% burn, burning foes explode'], b_hoarder: ['Hoarder\'s Purse', '+50% gold, +1 damage per 100 gold (max +5)'], b_void: ['Void Mirror', '+15% dodge, dodging releases a nova'],
    b_djinn: ['Djinn\'s Lamp', '+35% chain lightning, +2 targets'],
    c_glass: ['Glass Cannon', 'x2 damage', 'Max lives halved'], c_blood: ['Blood Pact', '+100% fire rate', '-1 max life'], c_lead: ['Lead Crown', '+4 luck, chests -30%', '-20% speed'],
    c_demon: ['Demon Eye', '+2 homing shots', 'Enemies +20% speed'], c_midas: ['Midas Curse', '+100% gold', 'Hearts no longer heal'], c_time: ['Time Thief', 'Enemies -30% speed', 'Active recharge x2'],
    c_titan: ['Titan Form', '+3 lives, +60% damage', '-25% speed, hitbox +35%'], c_feather: ['Featherweight', '+50% speed, +20% dodge', '-1 max life'], c_vamp: ['Vampiric Thirst', '12% heal per kill', '-40% range'],
    c_chaos: ['Chaos Tears', '+25% to all effects', 'Scattered shots'], c_core: ['Overcharged Core', '+150% damage', '-40% fire rate'], c_greed: ['Greed\'s Bargain', 'Chests give 2 items', 'Chests +60% price'],
    c_cloak: ['Shadow Cloak', '+25% dodge, invuln. x2', '-30% damage'], c_doom: ['Doom Clock', '+60% damage and fire rate', '+35% enemies'], c_blade: ['Insatiable Blade', '+3 pierce, +50% damage', 'No shields, ever'],
  },
};
const iName = it => LANG === 'en' && EN.items[it.id] ? EN.items[it.id][0] : it.name;
const iDesc = it => { if (LANG !== 'en' || !EN.items[it.id]) return it.desc; const e = EN.items[it.id]; return it.cursed ? e[1] + '  /  ' + e[2] : e[1]; };
const iGood = it => LANG === 'en' && EN.items[it.id] ? EN.items[it.id][1] : it.good;
const iBad = it => LANG === 'en' && EN.items[it.id] ? EN.items[it.id][2] : it.bad;
const rarName = r => LANG === 'en' ? EN.rar[r] : RAR[r];
const stageName = i => LANG === 'en' ? EN.stages[i] : STAGES[i][1];
const biomeName = B => LANG === 'en' ? EN.biomes[B.id] : B.name;
const bossName = d => LANG === 'en' ? EN.bosses[d.kind] : d.name;
const specName = S => LANG === 'en' ? EN.specials[S.id][0] : S.name;
const specDesc = S => LANG === 'en' ? EN.specials[S.id][1] : S.desc;
const synName = s => LANG === 'en' ? EN.syn[s.id][0] : s.name;
const synDesc = s => LANG === 'en' ? EN.syn[s.id][1] : s.desc;
