// SEASONFALL tests — node, no deps. Verifies every depth number in the
// title/README, seasonal math, shuffle aging, map connectivity, relic /
// event / shop / rest logic, and full AI runs to the end screen.
import * as E from './game/src/engine.js';
import { CARDS, ENEMIES, RELICS, EVENTS, ACTS, DIFFICULTIES, MODES, STARTER_DECK } from './game/src/data.js';
import { Rng, dailySeed } from './game/src/rng.js';
import { SHAPE_NAMES } from './game/src/art.js';

let checks = 0, failures = 0;
function ok(cond, msg) { checks++; if (!cond) { failures++; console.error('FAIL:', msg); } }
function eq(a, b, msg) { ok(a === b, `${msg} (got ${a}, want ${b})`); }

// ---- depth numbers (title/README claims) ----
eq(CARDS.length, 132, '132 cards');
eq(CARDS.filter((c) => c.type === 'attack').length, 60, '60 attacks');
eq(CARDS.filter((c) => c.type === 'skill').length, 46, '46 skills');
eq(CARDS.filter((c) => c.type === 'power').length, 16, '16 powers');
eq(CARDS.filter((c) => c.type === 'curse').length, 10, '10 curses');
eq(ENEMIES.length, 48, '48 enemies');
eq(ENEMIES.filter((e) => e.tier === 'normal').length, 33, '33 normal enemies');
eq(ENEMIES.filter((e) => e.tier === 'elite').length, 9, '9 elites');
eq(ENEMIES.filter((e) => e.tier === 'boss').length, 6, '6 bosses');
for (let act = 1; act <= 3; act++) {
  eq(ENEMIES.filter((e) => e.act === act && e.tier === 'normal').length, 11, `act ${act}: 11 normal`);
  eq(ENEMIES.filter((e) => e.act === act && e.tier === 'elite').length, 3, `act ${act}: 3 elites`);
  eq(ENEMIES.filter((e) => e.act === act && e.tier === 'boss').length, 2, `act ${act}: 2 bosses`);
}
eq(RELICS.length, 36, '36 relics');
eq(EVENTS.length, 30, '30 events');
eq(ACTS.length, 3, '3 acts');
eq(DIFFICULTIES.length, 6, '6 difficulties');
eq(MODES.length, 4, '4 modes (standard/daily/endless/seasonrush)');
eq(STARTER_DECK.length, 10, '10-card starter deck');
eq(new Set(CARDS.map((c) => c.name)).size, 132, 'card names unique');
ok(CARDS.filter((c) => c.aoe).length >= 20, `at least 20 AoE cards (${CARDS.filter((c) => c.aoe).length})`);
for (const c of CARDS.filter((c) => c.aoe))
  ok(E.describeInst({ cid: CARDS.indexOf(c), season: 1, up: 0 }).startsWith('ALL enemies:'),
    `AoE card ${c.name} says ALL enemies`);
for (const e of ENEMIES) ok(SHAPE_NAMES.includes(e.shape), `enemy ${e.name} has illustrated shape ${e.shape}`);
ok(new Set(ENEMIES.map((e) => e.shape)).size >= 20,
  `at least 20 distinct enemy silhouettes (${new Set(ENEMIES.map((e) => e.shape)).size})`);
for (let act = 1; act <= 3; act++)
  ok(new Set(ENEMIES.filter((e) => e.act === act).map((e) => e.shape)).size >= 8,
    `act ${act} enemies have varied silhouettes`);
eq(new Set(ENEMIES.map((e) => e.name)).size, 48, 'enemy names unique');
eq(new Set(RELICS.map((r) => r.id)).size, 36, 'relic ids unique');
eq(new Set(EVENTS.map((e) => e.name)).size, 30, 'event names unique');
for (const ev of EVENTS) ok(ev.choices.length >= 2, `event ${ev.name} has branching choices`);
for (const e of ENEMIES) for (const tok of e.pattern.split(','))
  ok(/^[aburwvph]\d+(x\d+)?$/.test(tok), `enemy ${e.name} intent token ${tok} valid`);

// ---- seasonal math for every card ----
for (const card of CARDS) {
  const p = [0, 1, 2, 3, 4].map((s) => E.cardPower(card, s));
  if (card.type === 'curse') {
    ok(p[4] < 0, `curse ${card.name} is a curse`);
  } else {
    ok(p[0] < p[1] && p[1] < p[2], `${card.name}: spring < summer < autumn (${p})`);
    ok(p[3] < p[0], `${card.name}: winter weaker than spring`);
    ok(p[4] < 0, `${card.name}: rot is a curse`);
    const strip = E.seasonStrip(card);
    ok(strip[0] <= strip[1] && strip[1] < strip[2] && strip[3] <= strip[0],
      `${card.name}: value strip ${strip} ripens then withers`);
  }
}

// ---- map: 26 nodes/act, fully connected, boss reachable ----
for (let act = 1; act <= 3; act++) {
  const s = E.newRun({ seed: `map-${act}` }); s.act = act;
  const map = E.genMap(s);
  eq(map.nodes.length, 26, `act ${act}: 26 map nodes`);
  const seen = new Set(map.nodes.filter((n) => n.row === 0).map((n) => n.id));
  const queue = [...seen];
  while (queue.length) {
    const n = map.nodes[queue.shift()];
    for (const eid of n.edges) if (!seen.has(eid)) { seen.add(eid); queue.push(eid); }
  }
  eq(seen.size, 26, `act ${act}: every node reachable from start`);
  ok(map.nodes.some((n) => n.type === 'boss' && seen.has(n.id)), `act ${act}: boss reachable`);
  for (const type of ['elite', 'shop', 'rest', 'event'])
    ok(map.nodes.some((n) => n.type === type), `act ${act}: has ${type} node`);
}
eq(26 * 3, 78, '78 map nodes across 3 acts');

// ---- shuffle aging + compost + force shuffle ----
{
  const s = E.newRun({ seed: 'aging' });
  E.chooseRelic(s, s.relicChoices[0]);
  E.enterNode(s, E.reachableNodes(s)[0]);
  eq(s.screen, 'battle', 'entered battle');
  const before = s.deck.map((d) => d.season);
  ok(E.forceShuffle(s), 'force shuffle works');
  s.deck.forEach((d, i) => eq(d.season, Math.min(4, before[i] + 1), `card ${i} aged exactly one season`));
  eq(s.stats.shuffles, 1, 'shuffle counted');
  ok(!E.forceShuffle(s), 'force shuffle limited to once per turn');
  const rotIdx = s.battle.hand.findIndex((d) => d.season >= 4);
  const energyBefore = s.battle.energy;
  const idx = rotIdx >= 0 ? rotIdx : 0;
  const inst = s.battle.hand[idx];
  ok(E.compost(s, idx), 'compost works');
  eq(inst.season, 0, 'composted card returns as Spring');
  ok(s.battle.energy > energyBefore, 'compost gains energy');
  ok(s.deck.includes(inst), 'composted card stays in deck');
}
// rot held at turn end hurts; rotlens redirects
{
  const s = E.newRun({ seed: 'rot' }); E.chooseRelic(s, s.relicChoices[0]);
  E.enterNode(s, E.reachableNodes(s)[0]);
  s.battle.hand = [E.makeInst(E.cardIdByName('Rot'), 4)];
  s.deck.push(s.battle.hand[0]);
  const hp = s.hp; E.endTurn(s);
  ok(s.hp < hp, 'holding Rot at turn end loses HP');
  const s2 = E.newRun({ seed: 'rot2' }); s2.relics = ['rotlens'];
  s2.map = E.genMap(s2); s2.screen = 'map';
  E.enterNode(s2, E.reachableNodes(s2)[0]);
  s2.battle.hand = [E.makeInst(E.cardIdByName('Rot'), 4)]; s2.deck.push(s2.battle.hand[0]);
  const foe2 = s2.battle.enemies[s2.battle.target];
  foe2.intent = { kind: 'b', val: 1, hits: 1, raw: 'b1' };
  const ehp = foe2.hp, hp2 = s2.hp; E.endTurn(s2);
  ok(foe2.hp < ehp && s2.hp === hp2, 'Rot Lens hurts ALL enemies instead of you');
}
// autumn bonus + sunstone
{
  const s = E.newRun({ seed: 'autumn' }); s.relics = ['sunstone'];
  s.map = E.genMap(s); s.screen = 'map';
  E.enterNode(s, E.reachableNodes(s)[0]);
  const scythe = E.makeInst(E.cardIdByName('Harvest Scythe'), 2);
  s.deck.push(scythe); s.battle.hand = [scythe]; s.battle.energy = 3; s.battle.block = 0;
  const foe = s.battle.enemies[s.battle.target];
  foe.hp = 500; foe.maxHp = 500;
  const ehp = foe.hp; foe.block = 0;
  ok(E.playCard(s, 0), 'autumn card playable');
  eq(ehp - foe.hp, Math.round(15 * 1.6) + 3, 'autumn 1.6x damage + Sunstone +3');
  eq(s.battle.block, 4, 'autumn attack bonus grants 4 Block');
}
// relic spot checks
{
  const s = E.newRun({ seed: 'relics' });
  const maxHp = s.maxHp; E.gainRelic(s, 'oakheart');
  eq(s.maxHp, maxHp + 12, 'Oak Heart +12 Max HP');
  E.gainRelic(s, 'kettle'); s.map = E.genMap(s); s.screen = 'map';
  E.enterNode(s, E.reachableNodes(s)[0]);
  eq(s.battle.maxEnergy, 4, 'Solar Kettle +1 Energy');
  E.gainRelic(s, 'shuffleaegis');
  const block = s.battle.block; E.forceShuffle(s);
  ok(s.battle.block >= block + 8, 'Shuffle Aegis +8 Block on shuffle');
}
// event / shop / rest / reward logic
{
  const s = E.newRun({ seed: 'systems' }); E.chooseRelic(s, s.relicChoices[0]);
  s.hp = 40; E.applyEffect(s, 'heal:15'); eq(s.hp, 55, 'event heal');
  const gold = s.gold; E.applyEffect(s, 'gold:50'); eq(s.gold, gold + 50, 'event gold');
  const seasons = s.deck.map((d) => d.season); E.applyEffect(s, 'age:1');
  ok(s.deck.every((d, i) => d.season === Math.min(4, seasons[i] + 1)), 'event ages whole deck');
  E.applyEffect(s, 'rewind:1');
  ok(s.deck.every((d, i) => d.season === seasons[i]), 'event rewinds whole deck');
  const deckSize = s.deck.length; E.applyEffect(s, 'rot:2');
  eq(s.deck.length, deckSize + 2, 'event adds Rot');
  E.applyEffect(s, 'remove:1'); eq(s.deck.length, deckSize + 1, 'event removes worst card');
  E.openShop(s); eq(s.screen, 'shop', 'shop opens');
  s.gold = 999; const before = s.deck.length;
  ok(E.shopBuyCard(s, 0), 'buy card'); eq(s.deck.length, before + 1, 'bought card in deck');
  ok(E.shopRemove(s, s.deck[0].uid), 'shop card removal');
  E.leaveShop(s); eq(s.screen, 'map', 'leave shop to map');
  s.rest = { done: false, result: '' }; s.screen = 'rest'; s.hp = 30;
  E.restHeal(s); ok(s.hp > 30, 'rest heals');
  s.rest = { done: false, result: '' };
  const target = s.deck.find((d) => !d.up);
  ok(E.restUpgrade(s, target.uid), 'rest upgrade'); eq(target.up, 1, 'card upgraded');
  ok(E.scaledValue(E.CARDS[target.cid], 1, 1) >= E.scaledValue(E.CARDS[target.cid], 1, 0), 'upgrade increases value');
}
// determinism + daily seed
{
  const a = E.newRun({ seed: dailySeed(new Date(2026, 11, 13)), mode: 'daily' });
  const b = E.newRun({ seed: dailySeed(new Date(2026, 11, 13)), mode: 'daily' });
  eq(JSON.stringify(a.relicChoices), JSON.stringify(b.relicChoices), 'daily seed: same relic choices');
  E.chooseRelic(a, a.relicChoices[0]); E.chooseRelic(b, b.relicChoices[0]);
  eq(JSON.stringify(a.map.nodes.map((n) => n.type)), JSON.stringify(b.map.nodes.map((n) => n.type)), 'daily seed: same map');
  const rng = new Rng('x'); const seq = [rng.next(), rng.next()];
  const rng2 = new Rng('x'); eq(JSON.stringify(seq), JSON.stringify([rng2.next(), rng2.next()]), 'rng deterministic');
}
// endless continue after victory
{
  const s = E.newRun({ seed: 'endless', mode: 'endless' });
  E.chooseRelic(s, s.relicChoices[0]); s.act = 3; s.floor = 21;
  E.endRun(s, true); eq(s.screen, 'end', 'victory end screen');
  ok(s.end.rank.length > 0 && s.end.score > 0, 'victory rank + score');
  E.continueEndless(s);
  eq(s.screen, 'map', 'endless continues to map'); eq(s.loop, 1, 'endless loop increments'); eq(s.act, 1, 'endless restarts at act 1');
  const s2 = E.newRun({ seed: 'lose' }); E.chooseRelic(s2, s2.relicChoices[0]);
  s2.hp = 1; E.endRun(s2, false);
  ok(s2.end.why.length >= 1, 'defeat lists why-you-lost');
}

// ---- new card kinds, relics, mode, difficulties ----
{
  const s = E.newRun({ seed: 'newkinds' }); s.relics = [];
  s.map = E.genMap(s); s.screen = 'map';
  E.enterNode(s, E.reachableNodes(s)[0]);
  const play = (name, season = 1) => {
    const inst = E.makeInst(E.cardIdByName(name), season);
    s.deck.push(inst); s.battle.hand = [inst]; s.battle.energy = 5;
    const foe = s.battle.enemies[s.battle.target];
    foe.hp = 500; foe.maxHp = 500; foe.block = 0;
    return E.playCard(s, 0);
  };
  s.hp = 50; ok(play('Vampire Vine'), 'dmgHeal playable'); eq(s.hp, 56, 'dmgHeal heals extra');
  ok(play('Solar Flare Jab'), 'dmgEnergy playable');
  eq(s.battle.energy, 5, 'dmgEnergy refunds its cost (5 set, -1 cost, +1 gain)');
  s.battle.block = 0; s.battle.str = 0; ok(play('Muscle Mulch'), 'blkStr playable');
  ok(s.battle.block >= 13 && s.battle.str >= 2, 'blkStr grants block+strength');
  s.hp = 50; ok(play('Fountain of Dew'), 'healDraw playable'); eq(s.hp, 61, 'healDraw heals');
  ok(play('Sap Slick'), 'weakVuln playable');
  const foeN = s.battle.enemies[s.battle.target];
  ok(foeN.weak >= 2 && foeN.vuln >= 2, 'weakVuln applies both');
  ok(play('Venomous Hedge'), 'blkPoison playable');
  ok(foeN.poison >= 5, 'blkPoison applies poison');
  ok(play('Compost Engine'), 'pCompost playable');
  eq(s.battle.powers.compost, 1, 'pCompost power registered');
  const rot = E.makeInst(E.cardIdByName('Rot'), 4); s.deck.push(rot);
  s.battle.hand = [rot]; s.battle.compostUsed = false;
  const en2 = s.battle.energy; ok(E.compost(s, 0), 'compost with engine');
  eq(s.battle.energy, en2 + 2, 'pCompost adds extra compost energy');
  eq(s.stats.rotComposted, 1, 'rot composted counted');
  ok(play('Seasonal Momentum'), 'pShuffle playable');
  const blk = s.battle.block; E.forceShuffle(s);
  ok(s.battle.block >= blk + 2, 'pShuffle grants block on shuffle');
}
{
  // new relics
  const s = E.newRun({ seed: 'newrelics' });
  const gold = s.gold; E.gainRelic(s, 'seedvault'); eq(s.gold, gold + 60, 'Seed Vault +60 gold');
  s.relics = ['gildedleaf', 'wintercoat', 'springrain', 'bossbane', 'autumnarmor', 'rothound', 'shufflestr', 'secondwind'];
  s.map = E.genMap(s); s.screen = 'map'; s.hp = 50;
  E.startBattle(s, 'boss');
  const g2 = s.gold;
  const scythe = E.makeInst(E.cardIdByName('Harvest Scythe'), 2);
  s.deck.push(scythe); s.battle.hand = [scythe]; s.battle.energy = 3; s.battle.block = 0;
  const bossFoe = s.battle.enemies[s.battle.target];
  bossFoe.hp = 500; bossFoe.maxHp = 500; bossFoe.block = 0;
  const ehp = bossFoe.hp; E.playCard(s, 0);
  eq(ehp - bossFoe.hp, Math.round(15 * 1.6) + 4, 'Boss Bane +4 vs boss');
  eq(s.gold, g2 + 2, 'Gilded Leaf +2 gold on autumn play');
  eq(s.battle.block, 8, 'Autumn Armor doubles autumn block bonus');
  const strBefore = s.battle.str;
  s.battle.energy = 5;
  ok(E.forceShuffle(s), 'force shuffle 1'); ok(E.forceShuffle(s), 'Second Wind allows extra force shuffle');
  ok(s.battle.str >= strBefore + 2, 'Shuffle Muscles +1 STR per shuffle');
  // seasonrush ages two seasons
  const r = E.newRun({ seed: 'rush', mode: 'seasonrush' });
  E.chooseRelic(r, r.relicChoices[0]);
  E.enterNode(r, E.reachableNodes(r)[0]);
  const before = r.deck.map((d) => d.season);
  E.forceShuffle(r);
  ok(r.deck.every((d, i) => d.season === Math.min(4, before[i] + 2)), 'SEASON RUSH shuffles age 2 seasons');
  // difficulties 5/6 start with 2 Rot
  for (const diff of [4, 5]) {
    const d = E.newRun({ seed: `diff${diff}`, diff });
    eq(d.deck.filter((c) => CARDS[c.cid].type === 'curse').length, 2, `difficulty ${diff} starts with 2 Rot`);
  }
  // everpoison + pruningshears + restfulroots
  const p = E.newRun({ seed: 'ever' }); p.relics = ['everpoison', 'pruningshears', 'restfulroots'];
  p.map = E.genMap(p); p.screen = 'map';
  E.enterNode(p, E.reachableNodes(p)[0]);
  const pFoe = p.battle.enemies[p.battle.target];
  pFoe.poison = 5; p.battle.hand = []; pFoe.intent = { kind: 'b', val: 1, hits: 1, raw: 'b1' };
  E.endTurn(p);
  eq(pFoe.poison, 5, 'Evergreen Venom: poison never decays');
  E.openShop(p); eq(p.shop.removePrice, 0, 'Pruning Shears: free shop removal');
  p.rest = { done: false, result: '' }; p.screen = 'rest'; p.hp = 40;
  const t = p.deck.find((d) => !d.up); E.restUpgrade(p, t.uid);
  eq(p.hp, 48, 'Restful Roots heals 8 on upgrade');
}

// ---- multi-enemy encounters: composition, targeting, AoE, intents ----
{
  // composition across acts/tiers/seeds
  const seenCounts = new Set();
  for (let act = 1; act <= 3; act++) for (const tier of ['battle', 'elite', 'boss']) {
    for (let i = 0; i < 40; i++) {
      const s = E.newRun({ seed: `enc-${act}-${tier}-${i}` });
      s.act = act; s.floor = 5; // not the first battle
      E.startBattle(s, tier);
      const es = s.battle.enemies;
      seenCounts.add(es.length);
      ok(es.length >= 1 && es.length <= 3, `act${act} ${tier}: 1-3 enemies (${es.length})`);
      const wantTier = tier === 'battle' ? 'normal' : tier;
      eq(es.filter((e) => e.def.tier === wantTier).length, tier === 'battle' ? es.length : 1,
        `act${act} ${tier}: exactly one main enemy, minions are normal`);
      ok(es.every((e) => e.def.act === act), `act${act} ${tier}: all enemies from this act`);
      ok(es.every((e) => e.intent && e.hp > 0), `act${act} ${tier}: each enemy has own intent`);
      if (act === 1 && tier === 'boss') eq(es.length, 1, 'act 1 boss fights alone');
      if (act === 3 && tier === 'boss') ok(es.length >= 2, 'act 3 boss always brings minions');
      if (es.length === 3) eq(es[1].def.tier, wantTier, 'main enemy stands center in 3-enemy fight');
    }
  }
  ok(seenCounts.has(2) && seenCounts.has(3), 'multi-enemy encounters actually occur');
  // first battle of a run is always a single enemy
  for (let i = 0; i < 20; i++) {
    const s = E.newRun({ seed: `first-${i}` });
    E.chooseRelic(s, s.relicChoices[0]);
    E.enterNode(s, E.reachableNodes(s)[0]);
    if (s.screen === 'battle') eq(s.battle.enemies.length, 1, 'first battle is 1 enemy');
  }
  // staged 3-enemy fight for targeting / AoE / intent checks
  const s = E.newRun({ seed: 'multi' }); s.act = 2; s.floor = 14; s.relics = [];
  s.map = E.genMap(s); s.screen = 'map';
  E.startBattle(s, 'boss');
  const def = (n) => ENEMIES.find((e) => e.name === n);
  s.battle.enemies = [
    E.makeEnemy(s, def('Harvest Reaper'), 0, 3),
    E.makeEnemy(s, def('King of the Harvest'), 1, 3, 0.94),
    E.makeEnemy(s, def('Pumpkin Golem'), 2, 3),
  ];
  s.battle.target = 1;
  const [e0, e1, e2] = s.battle.enemies;
  for (const e of s.battle.enemies) { e.hp = 400; e.maxHp = 400; e.block = 0; }
  const playNamed = (name, season = 1) => {
    const inst = E.makeInst(E.cardIdByName(name), season);
    s.deck.push(inst); s.battle.hand = [inst]; s.battle.energy = 5;
    return E.playCard(s, 0);
  };
  // single-target hits only the selected target
  ok(E.setTarget(s, 0), 'setTarget selects living enemy');
  const hpBefore = s.battle.enemies.map((e) => e.hp);
  ok(playNamed('Harvest Scythe'), 'single-target attack playable');
  ok(e0.hp < hpBefore[0] && e1.hp === hpBefore[1] && e2.hp === hpBefore[2],
    'single-target card damages only the target');
  // AoE hits every living enemy
  const hp2 = s.battle.enemies.map((e) => e.hp);
  ok(playNamed('Sweeping Scythe'), 'AoE attack playable');
  ok(s.battle.enemies.every((e, i) => e.hp < hp2[i]), 'AoE card damages ALL enemies');
  // AoE debuff applies to all
  ok(playNamed('Pollen Veil'), 'AoE debuff playable');
  ok(s.battle.enemies.every((e) => e.weak >= 2), 'AoE debuff weakens ALL enemies');
  // cycleTarget walks living enemies; dead enemies cannot be targeted
  s.battle.target = 0; E.cycleTarget(s); eq(s.battle.target, 1, 'cycleTarget advances');
  E.cycleTarget(s); eq(s.battle.target, 2, 'cycleTarget advances again');
  E.cycleTarget(s); eq(s.battle.target, 0, 'cycleTarget wraps');
  // killing the target retargets; victory needs ALL enemies dead
  e0.hp = 1; E.setTarget(s, 0);
  ok(playNamed('Seedling Jab'), 'finishing blow playable');
  ok(e0.hp <= 0, 'target slain');
  eq(s.screen, 'battle', 'no victory while enemies remain');
  ok(s.battle.target !== 0 && s.battle.enemies[s.battle.target].hp > 0, 'auto-retarget to living enemy');
  ok(!E.setTarget(s, 0), 'cannot target a dead enemy');
  // per-enemy intents act independently (two attackers sum)
  s.battle.hand = []; s.battle.block = 0; s.battle.weak = 0; s.battle.vuln = 0;
  e1.intent = { kind: 'a', val: 7, hits: 1, raw: 'a7' }; e1.str = 0; e1.weak = 0;
  e2.intent = { kind: 'a', val: 5, hits: 2, raw: 'a5x2' }; e2.str = 0; e2.weak = 0;
  const php = s.hp; E.endTurn(s);
  eq(php - s.hp, 7 + 10, 'each living enemy executes its own intent');
  // poison ticks and decays per enemy
  s.battle.hand = [];
  e1.poison = 6; e2.poison = 3;
  e1.intent = { kind: 'b', val: 1, hits: 1, raw: 'b1' };
  e2.intent = { kind: 'b', val: 1, hits: 1, raw: 'b1' };
  const e1hp = e1.hp, e2hp = e2.hp; E.endTurn(s);
  eq(e1hp - e1.hp, 6, 'poison ticks on enemy 1'); eq(e1.poison, 5, 'poison decays on enemy 1');
  eq(e2hp - e2.hp, 3, 'poison ticks on enemy 2'); eq(e2.poison, 2, 'poison decays on enemy 2');
  // thorns reflect to the actual attacker only
  s.battle.powers.thorns = 4; s.battle.hand = []; s.battle.block = 99;
  e1.poison = 0; e2.poison = 0; e1.block = 0; e2.block = 0;
  e1.intent = { kind: 'a', val: 6, hits: 1, raw: 'a6' };
  e2.intent = { kind: 'b', val: 1, hits: 1, raw: 'b1' };
  const t1 = e1.hp, t2 = e2.hp; E.endTurn(s);
  eq(t1 - e1.hp, 4, 'thorns hurt the attacker');
  eq(e2.hp, t2, 'thorns do not hurt bystanders');
  // kill the rest -> victory, kills counted per enemy
  const killsBefore = s.stats.kills;
  e1.hp = 1; e2.hp = 1; s.battle.powers.thorns = 0;
  ok(playNamed('Sweeping Scythe'), 'AoE finisher playable');
  eq(s.screen, 'reward', 'victory when ALL enemies die');
  ok(s.stats.kills >= killsBefore + 2, 'kill count includes every slain enemy');
}

// ---- full AI runs reach the end screen ----
function aiRun(seed, diff, mode = 'standard') {
  const s = E.newRun({ seed, mode, diff });
  E.chooseRelic(s, s.relicChoices[0]);
  let steps = 0;
  while (s.screen !== 'end' && steps++ < 4000) {
    if (s.screen === 'map') {
      const nodes = E.reachableNodes(s).map((id) => s.map.nodes[id]);
      const pick = nodes.find((n) => n.type === 'rest' && s.hp < s.maxHp * 0.55)
        || nodes.find((n) => n.type === 'shop' && s.gold > 120) || nodes[steps % nodes.length];
      E.enterNode(s, pick.id);
    } else if (s.screen === 'battle') {
      let acted = true, guard = 0;
      while (acted && guard++ < 25 && s.screen === 'battle') {
        acted = false;
        const ri = s.battle.hand.findIndex((i) => i.season >= 4 || E.CARDS[i.cid].type === 'curse');
        if (ri >= 0 && !s.battle.compostUsed) { E.compost(s, ri); acted = true; continue; }
        // focus fire: target the lowest-HP living enemy
        const alive = E.livingEnemies(s);
        if (alive.length) E.setTarget(s, alive.reduce((a, b) => (b.hp < a.hp ? b : a)).slot);
        const incoming = alive.reduce((sum, e) =>
          sum + (e.intent.kind === 'a' ? e.intent.val * e.intent.hits : 0), 0);
        let best = -1, bp = -1e9;
        s.battle.hand.forEach((inst, i) => {
          if (!E.canPlay(s, inst)) return;
          const card = E.CARDS[inst.cid];
          let p = E.cardPower(card, inst.season, inst.up);
          if (card.aoe) p *= 1 + 0.8 * (alive.length - 1); // AoE scales with pack size
          if (incoming > s.battle.block && card.kind.includes('blk')) p += 25;
          if (p > bp) { bp = p; best = i; }
        });
        if (best >= 0) { E.playCard(s, best); acted = true; }
      }
      if (s.screen === 'battle') E.endTurn(s);
    } else if (s.screen === 'reward') {
      if (!s.reward.relicDone) E.rewardPickRelic(s, s.reward.relics[0]);
      else {
        let bi = 0, bv = -1;
        s.reward.cards.forEach((o, i) => {
          const v = E.CARDS[o.cid].val + (E.CARDS[o.cid].rarity === 'epic' ? 8 : E.CARDS[o.cid].rarity === 'rare' ? 4 : 0);
          if (v > bv) { bv = v; bi = i; }
        });
        E.rewardPick(s, s.deck.length < 22 ? bi : null);
      }
    } else if (s.screen === 'shop') {
      if (s.shop.relic && s.gold >= s.shop.relic.price) E.shopBuyRelic(s);
      E.leaveShop(s);
    } else if (s.screen === 'rest') {
      if (s.hp < s.maxHp * 0.7) E.restHeal(s);
      else { const t = s.deck.find((d) => !d.up); if (t) E.restUpgrade(s, t.uid); else E.restHeal(s); }
      E.leaveRest(s);
    } else if (s.screen === 'event') {
      if (s.event.outcome === null) E.eventChoose(s, s.hp > 40 ? 0 : 2);
      else E.leaveEvent(s);
    } else break;
  }
  return s;
}
// ---- hardening regressions (2026-12-13 no-shortcomings pass) ----
{
  // no two playable cards share identical stats; no card/relic name clash
  const seen = new Map();
  for (const c of CARDS) {
    if (c.type === 'curse') continue;
    const k = [c.type, c.cost, c.kind, c.val, c.extra, c.aoe].join('|');
    ok(!seen.has(k), `no duplicate-stat card: ${c.name} vs ${seen.get(k)}`);
    seen.set(k, c.name);
  }
  const relicNames = new Set(RELICS.map((r) => r.name));
  ok(CARDS.every((c) => !relicNames.has(c.name)), 'no card shares a relic name');
  const byName = (n) => CARDS[E.cardIdByName(n)];
  eq(byName('Thorn Armor').val, 9, 'Thorn Armor block 9 (not dominated)');
  eq(byName('Leaf Shield').cost, 0, 'Leaf Shield 0-cost');
  eq(byName('Dawn Chorus').kind, 'energyDraw', 'Dawn Chorus distinct from Photosynthesis');
  ok(byName('Perennial Mind').cost < byName('Root Network').cost, 'pDraw rarity/cost order');
  ok(byName('Barkskin Aura').val > byName('Frostweave').val, 'pBlock rarity order');
  // enemy block falls away after one player turn (no unkillable wall)
  const s = E.newRun({ seed: 'hard-block', mode: 'standard', diff: 1 });
  E.chooseRelic(s, s.relicChoices[0]);
  E.startBattle(s, 'battle');
  const foe = s.battle.enemies[0];
  foe.block = 50; foe.intent = { kind: 'a', val: 1, hits: 1, raw: 'a1' };
  E.endTurn(s);
  eq(foe.block, 0, 'enemy block resets each enemy phase');
  // fatigue: empty deck cannot stall a battle forever
  const s2 = E.newRun({ seed: 'hard-fatigue', mode: 'standard', diff: 1 });
  E.chooseRelic(s2, s2.relicChoices[0]);
  E.startBattle(s2, 'battle');
  s2.battle.hand = []; s2.battle.draw = []; s2.battle.discard = [];
  s2.battle.enemies.forEach((e) => { e.intent = { kind: 'b', val: 1, hits: 1, raw: 'b1' }; });
  const hpBefore = s2.hp;
  E.endTurn(s2);
  ok(s2.hp < hpBefore, 'fatigue damages player with exhausted deck');
  // Solar Engine: Autumn text and effect agree (+2 Energy)
  const s3 = E.newRun({ seed: 'hard-energy', mode: 'standard', diff: 1 });
  E.chooseRelic(s3, s3.relicChoices[0]);
  E.startBattle(s3, 'battle');
  const solar = E.makeInst(E.cardIdByName('Solar Engine'), 2);
  ok(E.describeInst(solar).includes('+2 Energy'), 'Solar Engine Autumn text +2');
  s3.battle.hand = [solar]; s3.battle.energy = 3;
  E.playCard(s3, 0);
  eq(s3.battle.powers.energy, 2, 'Solar Engine Autumn grants +2/turn');
  // Season Rush rest rewinds two seasons
  const s4 = E.newRun({ seed: 'hard-rush', mode: 'seasonrush', diff: 1 });
  E.chooseRelic(s4, s4.relicChoices[0]);
  s4.deck.forEach((d) => { d.season = 3; });
  s4.rest = { done: false }; s4.screen = 'rest';
  E.restHeal(s4);
  ok(s4.deck.every((d) => d.season === 1), 'season rush rest rewinds 2');
  // event choices you cannot afford do nothing
  const s5 = E.newRun({ seed: 'hard-event', mode: 'standard', diff: 1 });
  E.chooseRelic(s5, s5.relicChoices[0]);
  const evIdx = EVENTS.findIndex((ev) => ev.choices.some((c) => c[1].includes('gold:-50')));
  const choiceIdx = EVENTS[evIdx].choices.findIndex((c) => c[1].includes('gold:-50'));
  s5.event = { idx: evIdx, outcome: null }; s5.screen = 'event'; s5.gold = 10;
  const relicsBefore = s5.relics.length;
  E.eventChoose(s5, choiceIdx);
  eq(s5.relics.length, relicsBefore, 'unaffordable event grants nothing');
  eq(s5.gold, 10, 'unaffordable event charges nothing');
  // rewardRemove blocked until relic chosen
  const s6 = E.newRun({ seed: 'hard-reward', mode: 'standard', diff: 1 });
  E.chooseRelic(s6, s6.relicChoices[0]);
  s6.reward = { tier: 'battle', gold: 10, removed: false, relicDone: false, relics: [], cards: [] };
  const deckBefore = s6.deck.length;
  eq(E.rewardRemove(s6, s6.deck[0].uid), false, 'rewardRemove guard before relic pick');
  eq(s6.deck.length, deckBefore, 'deck unchanged by guarded remove');
}
let wins = 0, runs = 0;
const perDiff = [];
for (const diff of [0, 1, 2, 3, 4, 5]) {
  let dw = 0;
  for (let i = 0; i < 20; i++) {
    const s = aiRun(`ai-${diff}-${i}`, diff); runs++;
    eq(s.screen, 'end', `AI run diff${diff} seed${i} reaches end screen`);
    ok(s.end.score >= 0, 'score computed');
    if (s.end.win) { wins++; dw++; }
  }
  perDiff.push(`${DIFFICULTIES[diff].name} ${dw}/20`);
}
console.log('AI wins by difficulty:', perDiff.join(' · '));
for (const mode of ['daily', 'endless', 'seasonrush']) {
  for (let i = 0; i < 10; i++) {
    const s = aiRun(`ai-${mode}-${i}`, 1, mode); runs++;
    eq(s.screen, 'end', `AI run mode ${mode} seed${i} reaches end screen`);
    if (s.end.win) wins++;
  }
}
ok(wins > 0, `AI wins some runs (${wins}/${runs}) — game is completable`);
console.log(`AI balance: ${wins}/${runs} wins across 6 difficulties + 3 extra modes`);
console.log(`${checks} checks, ${failures} failures`);
if (failures) process.exit(1);
console.log('ALL TESTS PASS');
