/* Emberfall Duels — the card pool. Four suits of the emberfall: ember, tide,
   thorn and star. Every card is original: names, rules and art are ours. */
'use strict';

/* kw: swift = may attack the turn it is played · guard = enemies must attack
   it first · venom = destroys any creature it damages · draw = draw on play.
   fx: spell / battlecry effect key, resolved in main.js. */
const CARDS = {
  /* ---- ember ---- */
  spark_imp:    { name: 'Spark Imp',      cost: 1, type: 'creature', suit: 'ember', atk: 2, hp: 1, art: 'imp',    rarity: 'common', rules: 'A giggle, a spark, a singed eyebrow.' },
  cinder_fox:   { name: 'Cinder Fox',     cost: 2, type: 'creature', suit: 'ember', atk: 3, hp: 2, art: 'fox',    rarity: 'common', kw: ['swift'], rules: '<span class="kw">Swift</span> It runs on the last warm coals.' },
  ember_knight: { name: 'Ember Knight',   cost: 3, type: 'creature', suit: 'ember', atk: 3, hp: 4, art: 'knight', rarity: 'rare',   kw: ['guard'], rules: '<span class="kw">Guard</span> Her shield still glows from the forge.' },
  magma_golem:  { name: 'Magma Golem',    cost: 5, type: 'creature', suit: 'ember', atk: 6, hp: 7, art: 'golem',  rarity: 'epic',   rules: 'Slow, patient, and entirely on fire.' },
  phoenix:      { name: 'Phoenix Herald', cost: 6, type: 'creature', suit: 'ember', atk: 5, hp: 6, art: 'phoenix',rarity: 'legend', kw: ['swift'], fx: 'cry2', rules: '<span class="kw">Swift</span> Arrives dealing <b>2 damage</b> to any target.' },
  kindle:       { name: 'Kindle',         cost: 1, type: 'spell',    suit: 'ember', art: 'flame',  rarity: 'common', fx: 'dmg2', target: 'any', rules: 'Deal <b>2 damage</b> to any target.' },
  firestorm:    { name: 'Firestorm',      cost: 4, type: 'spell',    suit: 'ember', art: 'storm',  rarity: 'epic',   fx: 'aoe3', rules: 'Deal <b>3 damage</b> to all enemy creatures.' },

  /* ---- tide ---- */
  bubble_sprite:{ name: 'Bubble Sprite',  cost: 1, type: 'creature', suit: 'tide', atk: 1, hp: 3, art: 'sprite', rarity: 'common', rules: 'Pops, eventually. Nobody knows when.' },
  mist_owl:     { name: 'Mist Owl',       cost: 2, type: 'creature', suit: 'tide', atk: 2, hp: 3, art: 'owl',    rarity: 'common', kw: ['draw'], rules: 'When played, <b>draw a card</b>.' },
  coral_guard:  { name: 'Coral Guardian', cost: 3, type: 'creature', suit: 'tide', atk: 2, hp: 6, art: 'coral',  rarity: 'rare',   kw: ['guard'], rules: '<span class="kw">Guard</span> A reef that learned to stand up.' },
  tide_serpent: { name: 'Tide Serpent',   cost: 4, type: 'creature', suit: 'tide', atk: 4, hp: 5, art: 'serpent',rarity: 'rare',   rules: 'It surfs its own weather.' },
  leviathan:    { name: 'Leviathan Pup',  cost: 5, type: 'creature', suit: 'tide', atk: 5, hp: 6, art: 'whale',  rarity: 'epic',   kw: ['guard'], rules: '<span class="kw">Guard</span> Still teething. On ships.' },
  healing_rain: { name: 'Healing Rain',   cost: 2, type: 'spell',    suit: 'tide', art: 'rain',   rarity: 'common', fx: 'heal6', rules: 'Restore <b>6 health</b> to your hero.' },
  frostbind:    { name: 'Frostbind',      cost: 2, type: 'spell',    suit: 'tide', art: 'frost',  rarity: 'rare',   fx: 'freeze', target: 'enemyCreature', rules: '<b>Freeze</b> an enemy creature. It cannot attack next turn. Draw a card.' },
  tide_surge:   { name: 'Tide Surge',     cost: 3, type: 'spell',    suit: 'tide', art: 'wave',   rarity: 'rare',   fx: 'surge', target: 'any', rules: 'Deal <b>3 damage</b> to any target and restore <b>3 health</b> to your hero.' },

  /* ---- thorn ---- */
  seedling:     { name: 'Seedling',       cost: 1, type: 'creature', suit: 'thorn', atk: 1, hp: 2, art: 'sprout', rarity: 'common', kw: ['draw'], rules: 'When played, <b>draw a card</b>.' },
  venom_viper:  { name: 'Venom Viper',    cost: 2, type: 'creature', suit: 'thorn', atk: 3, hp: 1, art: 'viper',  rarity: 'rare',   kw: ['venom'], rules: '<span class="kw">Venom</span> Destroys any creature it damages.' },
  thorn_stag:   { name: 'Thorn Stag',     cost: 3, type: 'creature', suit: 'thorn', atk: 4, hp: 3, art: 'stag',   rarity: 'common', rules: 'Its antlers remember every winter.' },
  bramble_bear: { name: 'Bramble Bear',   cost: 4, type: 'creature', suit: 'thorn', atk: 3, hp: 7, art: 'bear',   rarity: 'rare',   kw: ['guard'], rules: '<span class="kw">Guard</span> Hibernates standing up, out of spite.' },
  elder_treant: { name: 'Elder Treant',   cost: 6, type: 'creature', suit: 'thorn', atk: 6, hp: 8, art: 'treant', rarity: 'epic',   kw: ['guard'], rules: '<span class="kw">Guard</span> Older than the table. Older than the game.' },
  wild_growth:  { name: 'Wild Growth',    cost: 1, type: 'spell',    suit: 'thorn', art: 'growth', rarity: 'common', fx: 'growth', rules: 'Gain <b>2 energy</b> this turn. Draw a card.' },
  thornwall:    { name: 'Thornwall',      cost: 2, type: 'spell',    suit: 'thorn', art: 'wall',   rarity: 'common', fx: 'wall', rules: 'Summon a <b>0/5 Thornwall</b> with <span class="kw">Guard</span>.' },
  thorn_token:  { name: 'Thornwall',      cost: 2, type: 'creature', suit: 'thorn', atk: 0, hp: 5, art: 'wall',   rarity: 'common', kw: ['guard'], token: true, rules: '<span class="kw">Guard</span>' },

  /* ---- star ---- */
  star_scribe:  { name: 'Star Scribe',    cost: 2, type: 'creature', suit: 'star', atk: 1, hp: 4, art: 'scribe', rarity: 'common', kw: ['draw'], rules: 'When played, <b>draw a card</b>.' },
  moon_cat:     { name: 'Moon Cat',       cost: 3, type: 'creature', suit: 'star', atk: 3, hp: 3, art: 'cat',    rarity: 'rare',   kw: ['swift'], rules: '<span class="kw">Swift</span> It only exists when unobserved.' },
  astral_golem: { name: 'Astral Golem',   cost: 4, type: 'creature', suit: 'star', atk: 4, hp: 6, art: 'astral', rarity: 'rare',   kw: ['guard'], rules: '<span class="kw">Guard</span> A constellation with a grudge.' },
  comet_dragon: { name: 'Comet Dragon',   cost: 7, type: 'creature', suit: 'star', atk: 8, hp: 8, art: 'dragon', rarity: 'legend', rules: 'Returns every seventy-six years. Hungry.' },
  second_wind:  { name: 'Second Wind',    cost: 2, type: 'spell',    suit: 'star', art: 'wind',   rarity: 'common', fx: 'draw2', rules: '<b>Draw 2 cards</b>.' },
  dawn_shield:  { name: 'Shield of Dawn', cost: 2, type: 'spell',    suit: 'star', art: 'shield', rarity: 'rare',   fx: 'buff', target: 'friendlyCreature', rules: 'Give a friendly creature <b>+2/+3</b> and <span class="kw">Guard</span>.' },
  starfall:     { name: 'Starfall',       cost: 5, type: 'spell',    suit: 'star', art: 'meteor', rarity: 'epic',   fx: 'dmg5', target: 'any', rules: 'Deal <b>5 damage</b> to any target.' },
};

/* The duellist's starting deck: 24 cards, a little of every suit. */
const STARTING_DECK = [
  'spark_imp', 'spark_imp', 'cinder_fox', 'cinder_fox', 'ember_knight', 'kindle', 'kindle',
  'bubble_sprite', 'mist_owl', 'mist_owl', 'coral_guard', 'tide_serpent', 'healing_rain', 'frostbind',
  'seedling', 'venom_viper', 'thorn_stag', 'thorn_stag', 'bramble_bear', 'wild_growth', 'thornwall',
  'star_scribe', 'moon_cat', 'second_wind',
];

/* Cards offered as rewards between duels (the strong, the strange, the shiny). */
const REWARD_POOL = [
  'magma_golem', 'phoenix', 'firestorm', 'leviathan', 'tide_surge', 'elder_treant',
  'astral_golem', 'comet_dragon', 'starfall', 'dawn_shield', 'ember_knight', 'venom_viper',
];

/* The three keepers of the emberfall table, in ladder order. */
const KEEPERS = [
  {
    id: 'bramble', name: 'Bramble Sage', title: 'Keeper of the Thorn Table', hp: 24, suit: 'thorn',
    taunt: '“The thorn does not chase, little duellist. It waits.”',
    winLine: 'The Sage bows, and a path of moss opens uphill.',
    deck: ['seedling', 'seedling', 'venom_viper', 'thorn_stag', 'thorn_stag', 'bramble_bear',
           'wild_growth', 'thornwall', 'thornwall', 'mist_owl', 'bubble_sprite', 'coral_guard',
           'kindle', 'healing_rain', 'spark_imp', 'cinder_fox', 'star_scribe', 'second_wind',
           'thorn_stag', 'bramble_bear', 'elder_treant', 'frostbind'],
  },
  {
    id: 'oracle', name: 'Tide Oracle', title: 'Keeper of the Drowned Table', hp: 30, suit: 'tide',
    taunt: '“I have seen this duel a hundred times. You lose in most.”',
    winLine: 'The Oracle laughs like rain on a roof. “That one was new.”',
    deck: ['bubble_sprite', 'bubble_sprite', 'mist_owl', 'mist_owl', 'coral_guard', 'coral_guard',
           'tide_serpent', 'tide_serpent', 'leviathan', 'frostbind', 'frostbind', 'healing_rain',
           'tide_surge', 'kindle', 'cinder_fox', 'ember_knight', 'star_scribe', 'moon_cat',
           'second_wind', 'thornwall', 'venom_viper', 'starfall'],
  },
  {
    id: 'sovereign', name: 'Ember Sovereign', title: 'Keeper of the Burning Table', hp: 36, suit: 'ember',
    taunt: '“Every ember at this table was once a champion. Sit.”',
    winLine: 'The Sovereign sets down her crown of coals. The table is yours.',
    deck: ['spark_imp', 'spark_imp', 'cinder_fox', 'cinder_fox', 'ember_knight', 'ember_knight',
           'magma_golem', 'phoenix', 'kindle', 'kindle', 'firestorm', 'tide_serpent',
           'astral_golem', 'moon_cat', 'comet_dragon', 'starfall', 'bramble_bear', 'coral_guard',
           'second_wind', 'wild_growth', 'venom_viper', 'dawn_shield'],
  },
];
