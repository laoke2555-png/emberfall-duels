/* Emberfall Duels — a complete card battler against the three keepers of the
   emberfall table. Play creatures and spells with energy, trade on a 3-wide
   board, respect Guard, and draft a new card after every won duel.
   Mouse: click a card, then click its target. Keys: 1-7 pick a hand card,
   Enter ends the turn, Esc cancels, M mutes. No network, no libraries. */
'use strict';

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot') || '';
let rngState = (parseInt(params.get('seed') || '20261218', 10) >>> 0) || 1;
function rng() { // mulberry32, seeded so screenshots and replays agree
  rngState = (rngState + 0x6D2B79F5) >>> 0;
  let t = rngState;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const $app = document.getElementById('app');
const $floaters = document.getElementById('floaters');
const $banner = document.getElementById('banner');
document.getElementById('backdrop').innerHTML = backdropSVG();
function fitStage() {
  const s = Math.min(innerWidth / 1280, innerHeight / 800);
  document.getElementById('stage').style.transform = `scale(${s})`;
}
addEventListener('resize', fitStage); fitStage();

/* ---------------- sound (tiny WebAudio chimes) ---------------- */
let audioCtx = null, muted = false;
function tone(freq, dur, type, gain, slide) {
  if (muted) return;
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type || 'sine'; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, audioCtx.currentTime + dur);
    g.gain.setValueAtTime(gain || 0.08, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g).connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch (e) { /* silence is fine */ }
}
const sfx = {
  play: () => { tone(520, .16, 'triangle', .09, 780); },
  hit: () => { tone(160, .2, 'sawtooth', .07, 70); },
  hurt: () => { tone(220, .25, 'square', .05, 110); },
  heal: () => { tone(660, .3, 'sine', .08, 990); },
  draw: () => { tone(880, .09, 'sine', .04, 1180); },
  win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .34, 'triangle', .09), i * 130)); },
  lose: () => { [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, .36, 'triangle', .08), i * 150)); },
};

/* ---------------- game state ---------------- */
let uid = 1;
const G = {
  screen: 'title',          // title | battle | reward | victory | defeat
  keeperIdx: 0,
  collection: [...STARTING_DECK],
  playerHp: 30, playerMaxHp: 30, hpAtDuelStart: 30,
  rewardChoices: [],
  stats: { turns: 0, cardsPlayed: 0, damageDealt: 0, duelsWon: 0 },
};
let B = null; // battle state

function makeCreature(cardId) {
  const c = CARDS[cardId];
  return { uid: uid++, cardId, atk: c.atk, hp: c.hp, maxHp: c.hp,
           kw: [...(c.kw || [])], canAttack: (c.kw || []).includes('swift'),
           frozen: false, justSummoned: true };
}
function newSide(hp, deckIds) {
  return { hp, maxHp: hp, deck: shuffle([...deckIds]), hand: [], board: [], discard: [], fatigue: 0 };
}
function startDuel() {
  const keeper = KEEPERS[G.keeperIdx];
  G.hpAtDuelStart = G.playerHp;
  B = {
    keeper, turn: 1, phase: 'player', busy: false, over: false,
    energy: 3, maxEnergy: 3, enemyEnergy: 3, enemyMaxEnergy: 3,
    player: newSide(G.playerHp, G.collection),
    enemy: newSide(keeper.hp, keeper.deck),
    selected: null, pendingCry: null,
    log: `${keeper.name} sets the table. ${keeper.taunt}`,
  };
  B.player.maxHp = G.playerMaxHp;
  for (let i = 0; i < 4; i++) { drawCard(B.player, true); drawCard(B.enemy, true); }
  G.screen = 'battle';
  banner(`DUEL ${G.keeperIdx + 1} — ${keeper.name.toUpperCase()}`);
  render();
}
function drawCard(side, silent) {
  if (side.deck.length === 0) {
    side.fatigue += 1;
    damageHero(side, side.fatigue, side === B.player ? 'player' : 'enemy');
    B.log = `The deck is empty — fatigue bites for ${side.fatigue}.`;
    return;
  }
  const id = side.deck.pop();
  if (side.hand.length >= 7) { side.discard.push(id); if (!silent) B.log = `${CARDS[id].name} burns — the hand is full.`; return; }
  side.hand.push(id);
  if (!silent && side === B.player) sfx.draw();
}

/* ---------------- damage & death ---------------- */
function floater(x, y, text, cls) {
  const el = document.createElement('div');
  el.className = 'floater ' + (cls || 'info'); el.textContent = text;
  el.style.left = x + 'px'; el.style.top = y + 'px';
  $floaters.appendChild(el);
  setTimeout(() => el.remove(), 1200);
}
function boardXY(sideName, idx) {
  const total = 3 * 134 + 2 * 34, startX = (1280 - total) / 2;
  return [startX + idx * (134 + 34) + 67, sideName === 'enemy' ? 184 : 432];
}
function damageHero(side, amount, sideName) {
  side.hp -= amount;
  if (sideName === 'player') { G.stats.damageDealt += 0; floater(210, 600, '-' + amount, 'hurt'); }
  else { G.stats.damageDealt += amount; floater(280, 58, '-' + amount, 'hurt'); }
  sfx.hurt();
  checkEnd();
}
function damageCreature(side, creature, amount, sideName, venom) {
  creature.hp -= amount;
  const idx = side.board.indexOf(creature);
  if (idx >= 0) { const [x, y] = boardXY(sideName, idx); floater(x, y - 40, '-' + amount, 'hurt'); }
  if (venom && amount > 0) creature.hp = Math.min(creature.hp, 0);
  sweepDead();
}
function sweepDead() {
  for (const side of [B.player, B.enemy]) {
    const dead = side.board.filter(c => c.hp <= 0);
    if (dead.length) {
      side.board = side.board.filter(c => c.hp > 0);
      for (const d of dead) side.discard.push(d.cardId);
      B.log = dead.map(d => CARDS[d.cardId].name).join(' and ') + (dead.length > 1 ? ' fall.' : ' falls.');
      sfx.hit();
    }
  }
  checkEnd();
}
function checkEnd() {
  if (!B || B.over) return;
  if (B.enemy.hp <= 0) {
    B.over = true; G.stats.duelsWon += 1; G.playerHp = Math.max(1, B.player.hp);
    sfx.win();
    setTimeout(() => {
      if (G.keeperIdx >= KEEPERS.length - 1) { G.screen = 'victory'; }
      else {
        G.rewardChoices = shuffle([...REWARD_POOL]).slice(0, 3);
        G.screen = 'reward';
      }
      render();
    }, SHOT ? 0 : 1100);
    banner('VICTORY');
  } else if (B.player.hp <= 0) {
    B.over = true; sfx.lose(); banner('DEFEAT');
    setTimeout(() => { G.screen = 'defeat'; render(); }, SHOT ? 0 : 1100);
  }
}
function banner(text) {
  if (SHOT) return;
  $banner.innerHTML = `<div class="banner-text">${text}</div>`;
  setTimeout(() => { $banner.innerHTML = ''; }, 1550);
}

/* ---------------- playing cards ---------------- */
function guardsOf(side) { return side.board.filter(c => c.kw.includes('guard')); }
function canAfford(card) { return card.cost <= B.energy; }
function boardFull(side) { return side.board.length >= 3; }
function playable(cardId) {
  const c = CARDS[cardId];
  if (B.phase !== 'player' || B.busy || B.over || B.pendingCry) return false;
  if (!canAfford(c)) return false;
  if (c.type === 'creature' && boardFull(B.player)) return false;
  if (c.fx === 'wall' && boardFull(B.player)) return false;
  if (c.target === 'enemyCreature' && B.enemy.board.length === 0) return false;
  if (c.target === 'friendlyCreature' && B.player.board.length === 0) return false;
  return true;
}
function playFromHand(handIdx) {
  const cardId = B.player.hand[handIdx], c = CARDS[cardId];
  if (!playable(cardId)) return;
  if (c.target) { // needs a click on a target next
    B.selected = (B.selected && B.selected.kind === 'hand' && B.selected.idx === handIdx)
      ? null : { kind: 'hand', idx: handIdx };
    render(); return;
  }
  B.player.hand.splice(handIdx, 1);
  B.energy -= c.cost; G.stats.cardsPlayed += 1; B.selected = null;
  resolveCard(B.player, B.enemy, 'player', cardId, null);
  render();
}
function resolveCard(side, foe, sideName, cardId, target) {
  const c = CARDS[cardId], foeName = sideName === 'player' ? 'enemy' : 'player';
  sfx.play();
  if (c.type === 'creature') {
    const creature = makeCreature(cardId);
    side.board.push(creature);
    B.log = `${sideName === 'player' ? 'You play' : B.keeper.name + ' plays'} ${c.name}.`;
    if (c.kw && c.kw.includes('draw')) drawCard(side);
    if (c.fx === 'cry2') {
      if (sideName === 'player') { B.pendingCry = creature.uid; B.log = `${c.name} arrives in flame — choose a target for 2 damage.`; }
      else applyDamageTarget(foe, foeName, bestDamageTarget(foe, 2), 2);
    }
    return;
  }
  B.log = `${sideName === 'player' ? 'You cast' : B.keeper.name + ' casts'} ${c.name}.`;
  switch (c.fx) {
    case 'dmg2': applyDamageTarget(foe, foeName, target, 2); break;
    case 'dmg5': applyDamageTarget(foe, foeName, target, 5); break;
    case 'surge': applyDamageTarget(foe, foeName, target, 3); healHero(side, sideName, 3); break;
    case 'aoe3': [...foe.board].forEach(cr => damageCreature(foe, cr, 3, foeName)); break;
    case 'heal6': healHero(side, sideName, 6); break;
    case 'freeze':
      if (target && target.creature) { target.creature.frozen = true; target.creature.canAttack = false; }
      drawCard(side); break;
    case 'growth':
      if (sideName === 'player') B.energy += 2; else B.enemyEnergy += 2;
      drawCard(side); break;
    case 'wall': if (!boardFull(side)) side.board.push(makeCreature('thorn_token')); break;
    case 'draw2': drawCard(side); drawCard(side); break;
    case 'buff':
      if (target && target.creature) {
        target.creature.atk += 2; target.creature.hp += 3; target.creature.maxHp += 3;
        if (!target.creature.kw.includes('guard')) target.creature.kw.push('guard');
      } break;
  }
  side.discard.push(cardId);
  sweepDead();
}
function healHero(side, sideName, amount) {
  const before = side.hp;
  side.hp = Math.min(side.maxHp, side.hp + amount);
  const gained = side.hp - before;
  if (gained > 0) { floater(sideName === 'player' ? 210 : 280, sideName === 'player' ? 600 : 58, '+' + gained, 'heal'); sfx.heal(); }
}
function applyDamageTarget(foe, foeName, target, amount) {
  if (!target) return;
  if (target.hero) damageHero(foe, amount, foeName);
  else if (target.creature) damageCreature(foe, target.creature, amount, foeName);
}
function bestDamageTarget(foe, amount) {
  const killable = foe.board.filter(c => c.hp <= amount).sort((a, b) => b.atk - a.atk)[0];
  if (killable) return { creature: killable };
  if (foe.hp <= amount) return { hero: true };
  const biggest = [...foe.board].sort((a, b) => b.atk - a.atk)[0];
  return biggest && biggest.atk >= 4 ? { creature: biggest } : { hero: true };
}

/* ---------------- attacking ---------------- */
function legalAttackTargets(attackerSide) {
  const foe = attackerSide === B.player ? B.enemy : B.player;
  const guards = guardsOf(foe);
  return guards.length ? guards.map(c => ({ creature: c })) : [...foe.board.map(c => ({ creature: c })), { hero: true }];
}
function doAttack(side, foe, sideName, attacker, target) {
  const foeName = sideName === 'player' ? 'enemy' : 'player';
  attacker.canAttack = false;
  sfx.hit();
  if (target.hero) {
    B.log = `${CARDS[attacker.cardId].name} strikes ${foeName === 'enemy' ? B.keeper.name : 'you'} for ${attacker.atk}.`;
    damageHero(foe, attacker.atk, foeName);
  } else {
    const defender = target.creature;
    B.log = `${CARDS[attacker.cardId].name} attacks ${CARDS[defender.cardId].name}.`;
    damageCreature(foe, defender, attacker.atk, foeName, attacker.kw.includes('venom'));
    if (defender.hp > 0 || true) damageCreature(side, attacker, defender.atk, sideName, defender.kw.includes('venom'));
  }
  sweepDead();
}

/* ---------------- turn flow & the keeper's mind ---------------- */
function refreshSide(side) {
  for (const c of side.board) {
    c.justSummoned = false;
    if (c.frozen) { c.frozen = false; c.canAttack = false; }
    else c.canAttack = true;
  }
}
function endPlayerTurn() {
  if (B.phase !== 'player' || B.busy || B.over || B.pendingCry) return;
  B.selected = null; B.phase = 'enemy'; B.busy = true;
  B.log = `${B.keeper.name} considers the table…`;
  render();
  setTimeout(enemyTurn, SHOT ? 0 : 750);
}
const wait = ms => new Promise(r => setTimeout(r, SHOT ? 0 : ms));
async function enemyTurn() {
  const me = B.enemy, foe = B.player;
  B.enemyMaxEnergy = Math.min(7, 2 + B.turn);
  B.enemyEnergy = B.enemyMaxEnergy;
  refreshSide(me);
  drawCard(me); render();
  await wait(650);
  // Play cards: best affordable first, spells only when they earn their keep.
  let guard = 0;
  while (!B.over && guard++ < 8) {
    const options = me.hand
      .map((id, i) => ({ id, i, c: CARDS[id] }))
      .filter(o => o.c.cost <= B.enemyEnergy)
      .filter(o => o.c.type !== 'creature' || !boardFull(me))
      .filter(o => o.c.fx !== 'wall' || !boardFull(me))
      .filter(o => o.c.target !== 'enemyCreature' || foe.board.length > 0)
      .filter(o => o.c.target !== 'friendlyCreature' || me.board.length > 0)
      .filter(o => o.c.fx !== 'heal6' || me.hp <= me.maxHp - 5)
      .filter(o => o.c.fx !== 'aoe3' || foe.board.length >= 2)
      .sort((a, b) => (b.c.cost + (b.c.atk || 0)) - (a.c.cost + (a.c.atk || 0)));
    if (!options.length) break;
    const pick = options[0];
    me.hand.splice(pick.i, 1);
    B.enemyEnergy -= pick.c.cost;
    let target = null;
    if (pick.c.target === 'any') target = bestDamageTarget(foe, pick.c.fx === 'dmg5' ? 5 : pick.c.fx === 'surge' ? 3 : 2);
    if (pick.c.target === 'enemyCreature') target = { creature: [...foe.board].sort((a, b) => b.atk - a.atk)[0] };
    if (pick.c.target === 'friendlyCreature') target = { creature: [...me.board].sort((a, b) => b.hp - a.hp)[0] };
    resolveCard(me, foe, 'enemy', pick.id, target);
    render();
    await wait(720);
  }
  // Attack: trade up when it is free, otherwise go for the hero.
  for (const attacker of [...me.board]) {
    if (B.over || attacker.hp <= 0 || !attacker.canAttack || attacker.atk === 0) continue;
    const targets = legalAttackTargets(me);
    const creatureTargets = targets.filter(t => t.creature).map(t => t.creature);
    let target = null;
    const freeKill = creatureTargets.filter(c => c.hp <= attacker.atk && c.atk < attacker.hp)
      .sort((a, b) => b.atk - a.atk)[0];
    const mustKill = creatureTargets.filter(c => c.atk >= 5 && (c.hp <= attacker.atk || attacker.kw.includes('venom')))[0];
    if (freeKill) target = { creature: freeKill };
    else if (mustKill) target = { creature: mustKill };
    else if (creatureTargets.length && guardsOf(foe).length) target = { creature: creatureTargets.sort((a, b) => a.hp - b.hp)[0] };
    else if (foe.hp <= attacker.atk) target = { hero: true };
    else if (creatureTargets.length && rng() < 0.35) target = { creature: creatureTargets.sort((a, b) => b.atk - a.atk)[0] };
    else target = { hero: true };
    if (target.hero && guardsOf(foe).length) target = { creature: guardsOf(foe)[0] };
    doAttack(me, foe, 'enemy', attacker, target);
    render();
    await wait(720);
  }
  if (B.over) return;
  B.turn += 1; G.stats.turns += 1;
  B.maxEnergy = Math.min(7, 2 + B.turn);
  B.energy = B.maxEnergy;
  refreshSide(B.player);
  drawCard(B.player);
  B.phase = 'player'; B.busy = false;
  B.log = `Your turn — ${B.energy} energy. The embers drift your way.`;
  banner('YOUR TURN');
  render();
}

/* ---------------- rendering ---------------- */
function cardHTML(cardId, opts) {
  opts = opts || {};
  const c = CARDS[cardId];
  const atk = opts.creature ? opts.creature.atk : c.atk;
  const hp = opts.creature ? opts.creature.hp : c.hp;
  const wounded = opts.creature && hp < opts.creature.maxHp;
  const cls = ['card', c.suit, c.type, opts.mini ? 'mini' : '', ...(opts.cls || [])].join(' ');
  return `<div class="${cls}" ${opts.attrs || ''} style="${opts.style || ''}">
    <div class="cost">${c.cost}</div><div class="gem ${c.rarity}"></div>
    <div class="frame">
      <div class="art">${cardArt(c)}</div>
      <div class="namebar">${c.name}</div>
      <div class="typeline">${c.suit} · ${c.type}</div>
      <div class="rules">${opts.creature && opts.creature.kw.includes('guard') && !c.rules.includes('Guard') ? '<span class="kw">Guard</span> ' : ''}${c.rules}</div>
    </div>
    ${c.type === 'creature' ? `<div class="atk">${atk}</div><div class="hp${wounded ? ' wounded' : ''}">${hp}</div>` : ''}
  </div>`;
}
function heroHTML(sideName) {
  const isEnemy = sideName === 'enemy';
  const side = isEnemy ? B.enemy : B.player;
  const name = isEnemy ? B.keeper.name : 'You, the Duellist';
  const title = isEnemy ? B.keeper.title : `Deck of ${G.collection.length} · Duel ${G.keeperIdx + 1} of 3`;
  const targetable = isTargetable({ hero: true, side: sideName });
  return `<div class="hero${targetable ? ' targetable' : ''}" data-act="hero" data-side="${sideName}">
    <div class="portrait">${portrait(isEnemy ? B.keeper.id : 'player')}</div>
    <div><div class="hname">${name}</div><div class="htitle">${title}</div></div>
    <div class="hhp">${side.hp}</div></div>`;
}
function isTargetable(t) {
  if (!B || B.phase !== 'player' || B.busy || B.over) return false;
  if (B.pendingCry) return t.side === 'enemy';
  if (!B.selected) return false;
  if (B.selected.kind === 'hand') {
    const c = CARDS[B.player.hand[B.selected.idx]];
    if (!c || !c.target) return false;
    if (c.target === 'any') return t.side === 'enemy' || (t.creature && t.side === 'player');
    if (c.target === 'enemyCreature') return t.side === 'enemy' && !!t.creature;
    if (c.target === 'friendlyCreature') return t.side === 'player' && !!t.creature;
  }
  if (B.selected.kind === 'board') {
    if (t.side !== 'enemy') return false;
    const guards = guardsOf(B.enemy);
    if (guards.length) return !!t.creature && guards.includes(t.creature);
    return true;
  }
  return false;
}
function boardHTML(sideName) {
  const side = sideName === 'enemy' ? B.enemy : B.player;
  let html = '';
  for (let i = 0; i < 3; i++) {
    const cr = side.board[i];
    if (!cr) { html += `<div class="slot">✦</div>`; continue; }
    const cls = [];
    if (cr.justSummoned) cls.push('summoned');
    if (cr.frozen) cls.push('frozen');
    if (sideName === 'player' && B.phase === 'player' && !B.busy) {
      if (cr.canAttack && cr.atk > 0) cls.push('ready');
      else cls.push('exhausted');
      if (B.selected && B.selected.kind === 'board' && B.selected.uid === cr.uid) cls.push('selected');
    }
    if (isTargetable({ creature: cr, side: sideName })) cls.push('targetable');
    html += cardHTML(cr.cardId, { mini: true, creature: cr, cls,
      attrs: `data-act="creature" data-side="${sideName}" data-uid="${cr.uid}"` });
  }
  return `<div class="board">${html}</div>`;
}
function handHTML() {
  const n = B.player.hand.length, mid = (n - 1) / 2;
  return B.player.hand.map((id, i) => {
    const cls = [];
    if (playable(id)) cls.push('playable'); else cls.push('unplayable');
    if (B.selected && B.selected.kind === 'hand' && B.selected.idx === i) cls.push('selected');
    const rot = (i - mid) * 4.5, lift = Math.abs(i - mid) * 9;
    return cardHTML(id, { cls, attrs: `data-act="hand" data-idx="${i}"`,
      style: `transform: rotate(${rot}deg) translateY(${lift}px); z-index:${10 + i}` });
  }).join('');
}
function renderBattle() {
  const orbs = Array.from({ length: B.maxEnergy }, (_, i) =>
    `<div class="orb${i < B.energy ? '' : ' spent'}"></div>`).join('');
  const ladder = KEEPERS.map((k, i) =>
    `<div class="pip ${i < G.keeperIdx ? 'done' : i === G.keeperIdx ? 'now' : ''}">${portrait(k.id)}</div>`).join('');
  $app.innerHTML = `<div class="battle">
    <div class="hud">
      ${heroHTML('enemy')}
      <div class="pile"><div class="stack"><b>${B.enemy.deck.length}</b></div>KEEPER DECK</div>
      <div class="pile"><div class="stack"><b>${B.enemy.hand.length}</b></div>IN HAND</div>
      <div class="ladder">THE TABLE ${ladder}</div>
    </div>
    ${boardHTML('enemy')}
    <div class="midline"><div class="turntag">TURN ${B.turn}</div><div class="logline">${B.log}</div></div>
    ${boardHTML('player')}
    <div class="player-hero">${heroHTML('player')}</div>
    <div class="bottom">
      <div class="energy"><div class="enum">${B.energy}/${B.maxEnergy}</div><div class="orbs">${orbs}</div><div class="elabel">ENERGY</div></div>
      <div class="hand">${handHTML()}</div>
      <div class="endturn">
        <div class="pile"><div class="stack"><b>${B.player.deck.length}</b></div>YOUR DECK</div>
        <button class="btn" data-act="end" ${B.phase !== 'player' || B.busy || B.over ? 'disabled' : ''}>END TURN ▸</button>
        <button class="btn ghost" data-act="mute">${muted ? 'Sound: Off' : 'Sound: On'}</button>
      </div>
    </div>
  </div>`;
}
function renderTitle() {
  const fan = ['phoenix', 'comet_dragon', 'leviathan', 'elder_treant']
    .map(id => cardHTML(id, {})).join('');
  const keepers = KEEPERS.map(k => `<div class="keeper-row">
      <div class="portrait">${portrait(k.id)}</div>
      <div><div class="kname">${k.name}</div><div class="ktitle">${k.title}</div></div>
      <div class="khp">♥ ${k.hp}</div></div>`).join('');
  $app.innerHTML = `<div class="title-wrap">
    <h1 class="logo">Emberfall Duels</h1>
    <div class="subtitle">— a card battler of ember, tide, thorn &amp; star —</div>
    <div class="title-fan">${fan}</div>
    <div class="title-bottom">
      <div class="panel howto"><h3>HOW TO DUEL</h3>
        Spend <b>energy</b> to play creatures and spells from your hand. Click a
        glowing creature, then click what it should attack. <b>Guard</b> must be
        attacked first; <b>Swift</b> strikes at once; <b>Venom</b> fells anything
        it wounds. Win a duel and <b>draft a new card</b> into your deck — beat
        all three keepers to take the table.</div>
      <div class="panel keepers"><h3>THE THREE KEEPERS</h3>${keepers}</div>
    </div>
    <div class="title-start">
      <button class="btn big" data-act="start">BEGIN THE DUELS</button>
      <div class="keys-hint">Mouse, or keys 1–7 to pick a card · Enter ends the turn · Esc cancels · M mutes</div>
    </div>
  </div>`;
}
function renderReward() {
  const cards = G.rewardChoices.map((id, i) =>
    cardHTML(id, { attrs: `data-act="reward" data-idx="${i}"` })).join('');
  $app.innerHTML = `<div class="center-wrap">
    <h2>Duel Won!</h2>
    <div class="sub">${B.keeper.winLine}</div>
    <div class="sub">Choose one card to add to your deck · you rest and recover <b style="color:#8df0a4">+10 health</b></div>
    <div class="reward-row">${cards}</div>
    <div class="keys-hint">Your deck will hold ${G.collection.length + 1} cards for ${KEEPERS[G.keeperIdx + 1].name}.</div>
  </div>`;
}
function statsHTML() {
  const s = G.stats;
  return `<div class="stats">
    <div class="panel stat"><div class="v">${s.duelsWon}/3</div><div class="k">Duels won</div></div>
    <div class="panel stat"><div class="v">${s.cardsPlayed}</div><div class="k">Cards played</div></div>
    <div class="panel stat"><div class="v">${s.damageDealt}</div><div class="k">Damage dealt</div></div>
    <div class="panel stat"><div class="v">${G.collection.length}</div><div class="k">Cards in deck</div></div>
  </div>`;
}
function renderVictory() {
  $app.innerHTML = `<div class="center-wrap">
    <div class="trophy">🏆</div>
    <h2>Keeper of the Table</h2>
    <div class="taunt">Three keepers bowed, one deck grown by your own choices,
      and the embers now drift toward your seat. The table is yours — until
      the next duellist sits down.</div>
    ${statsHTML()}
    <button class="btn big" data-act="again">DUEL AGAIN</button>
  </div>`;
}
function renderDefeat() {
  $app.innerHTML = `<div class="center-wrap">
    <div class="end-portrait">${portrait(B.keeper.id)}</div>
    <h2>The Table Keeps Its Keeper</h2>
    <div class="taunt">${B.keeper.name} gathers the cards with a practised hand.
      ${B.keeper.taunt}</div>
    ${statsHTML()}
    <button class="btn big" data-act="retry">DUEL ${B.keeper.name.toUpperCase()} AGAIN</button>
    <button class="btn ghost" data-act="title" style="font-size:16px;padding:10px 26px">Back to the title</button>
  </div>`;
}
function render() {
  ({ title: renderTitle, battle: renderBattle, reward: renderReward,
     victory: renderVictory, defeat: renderDefeat })[G.screen]();
  if (B) for (const side of [B.player, B.enemy]) for (const c of side.board) c.justSummoned = false;
}

/* ---------------- input ---------------- */
function clickTarget(t) {
  if (B.pendingCry) {
    if (t.side !== 'enemy') return;
    B.pendingCry = null;
    applyDamageTarget(B.enemy, 'enemy', t, 2);
    sweepDead(); render(); return;
  }
  if (!B.selected) return;
  if (B.selected.kind === 'hand') {
    if (!isTargetable(t)) return;
    const idx = B.selected.idx, cardId = B.player.hand[idx], c = CARDS[cardId];
    B.player.hand.splice(idx, 1);
    B.energy -= c.cost; G.stats.cardsPlayed += 1; B.selected = null;
    resolveCard(B.player, B.enemy, 'player', cardId, t);
    render(); return;
  }
  if (B.selected.kind === 'board') {
    if (!isTargetable(t)) { B.selected = null; render(); return; }
    const attacker = B.player.board.find(c => c.uid === B.selected.uid);
    B.selected = null;
    if (attacker) doAttack(B.player, B.enemy, 'player', attacker, t);
    render();
  }
}
$app.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  if (act === 'start') { tone(660, .2, 'triangle', .08, 990); startDuel(); return; }
  if (act === 'again' || act === 'title') {
    G.keeperIdx = 0; G.collection = [...STARTING_DECK]; G.playerHp = 30;
    G.stats = { turns: 0, cardsPlayed: 0, damageDealt: 0, duelsWon: 0 };
    if (act === 'again') startDuel(); else { G.screen = 'title'; render(); }
    return;
  }
  if (act === 'retry') { G.playerHp = G.hpAtDuelStart; startDuel(); return; }
  if (act === 'reward') {
    G.collection.push(G.rewardChoices[+el.dataset.idx]);
    G.playerHp = Math.min(G.playerMaxHp, G.playerHp + 10);
    G.keeperIdx += 1;
    sfx.heal(); startDuel(); return;
  }
  if (!B || G.screen !== 'battle') return;
  if (act === 'mute') { muted = !muted; render(); return; }
  if (act === 'end') { endPlayerTurn(); return; }
  if (B.phase !== 'player' || B.busy || B.over) return;
  if (act === 'hand') { playFromHand(+el.dataset.idx); return; }
  if (act === 'hero') { clickTarget({ hero: true, side: el.dataset.side }); return; }
  if (act === 'creature') {
    const side = el.dataset.side === 'enemy' ? B.enemy : B.player;
    const creature = side.board.find(c => c.uid === +el.dataset.uid);
    if (!creature) return;
    if (el.dataset.side === 'player' && !B.selected && !B.pendingCry) {
      if (creature.canAttack && creature.atk > 0) {
        B.selected = { kind: 'board', uid: creature.uid };
        B.log = `${CARDS[creature.cardId].name} readies — choose its target.`;
        render();
      }
      return;
    }
    clickTarget({ creature, side: el.dataset.side });
  }
});
addEventListener('keydown', e => {
  if (e.key === 'm' || e.key === 'M') { muted = !muted; if (G.screen === 'battle') render(); return; }
  if (G.screen === 'title' && e.key === 'Enter') { startDuel(); return; }
  if (G.screen !== 'battle' || !B) return;
  if (e.key === 'Escape') { B.selected = null; render(); return; }
  if (e.key === 'Enter') { endPlayerTurn(); return; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= B.player.hand.length) playFromHand(n - 1);
});

/* ---------------- staged scenes for screenshots (?shot=…) ---------------- */
function stagedBattle() {
  G.keeperIdx = 1; G.playerHp = 22;
  G.collection = [...STARTING_DECK, 'magma_golem'];
  startDuel();
  B.turn = 4; B.energy = 4; B.maxEnergy = 6;
  B.player.hp = 22; B.enemy.hp = 18;
  B.player.deck = B.player.deck.slice(0, 14); B.enemy.deck = B.enemy.deck.slice(0, 12);
  B.enemy.hand = ['frostbind', 'tide_serpent', 'kindle'];
  const serpent = makeCreature('tide_serpent'); serpent.hp = 3; serpent.justSummoned = false;
  const coral = makeCreature('coral_guard'); coral.justSummoned = false;
  B.enemy.board = [serpent, coral];
  const knight = makeCreature('ember_knight'); knight.justSummoned = false;
  const cat = makeCreature('moon_cat'); cat.hp = 2; cat.justSummoned = false;
  const stag = makeCreature('thorn_stag'); stag.canAttack = false; stag.justSummoned = false;
  B.player.board = [knight, cat, stag];
  B.player.hand = ['cinder_fox', 'kindle', 'mist_owl', 'dawn_shield', 'starfall'];
  B.selected = { kind: 'board', uid: knight.uid };
  B.log = 'Ember Knight readies — but the Coral Guardian must be faced first.';
  render();
}
if (SHOT === 'battle') stagedBattle();
else if (SHOT === 'reward') {
  G.keeperIdx = 0; startDuel(); B.enemy.hp = 0; B.over = true;
  G.rewardChoices = ['magma_golem', 'phoenix', 'starfall'];
  G.screen = 'reward'; render();
} else if (SHOT === 'defeat') {
  G.keeperIdx = 2; G.stats = { turns: 21, cardsPlayed: 34, damageDealt: 71, duelsWon: 2 };
  G.collection = [...STARTING_DECK, 'phoenix', 'starfall'];
  startDuel(); B.player.hp = 0; B.over = true; G.screen = 'defeat'; render();
} else if (SHOT === 'victory') {
  G.keeperIdx = 2; G.stats = { turns: 24, cardsPlayed: 41, damageDealt: 88, duelsWon: 3 };
  G.collection = [...STARTING_DECK, 'phoenix', 'starfall'];
  startDuel(); B.enemy.hp = 0; B.over = true; G.screen = 'victory'; render();
} else {
  render();
}
