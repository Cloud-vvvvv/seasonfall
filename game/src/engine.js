// SEASONFALL engine — pure logic. Twist: EVERY shuffle ages EVERY card one season (Autumn ripest, then Rot); winning rewinds. Battles: 1-3 enemies, own intents; aoe hits all.
import {CARDS,ENEMIES,RELICS,EVENTS,ACTS,DIFFICULTIES,STARTER_DECK,SEASONS} from './data.js';
import {Rng} from './rng.js';
export const cardDef=(cid)=>CARDS[cid];
export const cardIdByName=(name)=>CARDS.findIndex((c)=>c.name===name);
export const relicDef=(id)=>RELICS.find((r)=>r.id===id);
export const hasRelic=(s,id)=>s.relics.includes(id);
let nextUid=1;
export function makeInst(cid,season=0){return{cid,season,up:0,uid:nextUid++};}
// seasonal value: spring 0.6x < summer 1x < autumn 1.6x, winter 0.35x, rot 0
export function scaledValue(card,season,up=0){
  if(card.type==='curse'||season>=4)return 0;
  return Math.max(1,Math.round(card.val*SEASONS[season].mult*(up?1.5:1)));}
export function cardPower(card,season,up=0){
  if(card.type==='curse')return -card.val*(season+1);
  if(season>=4)return -2;
  return card.val*SEASONS[season].mult*(up?1.5:1)+(season===2?3:0)+card.extra;}
export function seasonStrip(card,up=0){return[0,1,2,3].map((s)=>scaledValue(card,s,up));}
const dt=(tail)=>(v,x)=>`Deal ${v} damage, ${tail.replace('#',x)}`;
const st=(t)=>(v)=>t.replace('#',v);
const KIND_TEXT={
  dmg:st('Deal # damage'),dmgDraw:dt('draw #'),dmgBlk:dt('gain # Block'),
  dmgWeak:dt('apply # Weak'),dmgVuln:dt('apply # Vulnerable'),dmgPoison:dt('apply # Poison'),
  dmgMulti:(v,x)=>`Deal ${v} damage ${x} times`,dmgHeal:dt('heal # HP'),dmgEnergy:dt('gain # Energy'),
  blk:st('Gain # Block'),blkDraw:(v,x)=>`Gain ${v} Block, draw ${x}`,
  blkStr:(v,x)=>`Gain ${v} Block and ${x} Strength`,blkPoison:(v,x)=>`Gain ${v} Block, apply ${x} Poison`,
  draw:st('Draw # cards'),energy:st('Gain # Energy'),heal:st('Heal # HP'),
  poison:st('Apply # Poison'),weak:st('Apply # Weak'),vuln:st('Apply # Vulnerable'),
  weakVuln:(v,x)=>`Apply ${v} Weak and ${x} Vulnerable`,healDraw:(v,x)=>`Heal ${v} HP, draw ${x}`,
  energyDraw:(v,x)=>`Gain ${v} Energy, draw ${x}`,poisonDraw:(v,x)=>`Apply ${v} Poison, draw ${x}`,
  str:st('Gain # Strength'),pStr:(v)=>`+${v} Strength`,
  pBlock:st('# Block every turn'),pDraw:st('draw +# every turn'),
  pAutumn:st('Autumn bonus +#'),pThorns:st('attackers take #'),
  pEnergy:st('+# Energy every turn'),pPoison:st('ALL enemies gain # Poison every turn'),
  pHeal:st('heal # every turn'),pCompost:st('composting gains +# extra Energy'),
  pShuffle:st('every shuffle gains # Block'),
  curse:(v)=>`CURSE: unplayable. Held: -${v} HP`};
export function describeInst(inst){const card=CARDS[inst.cid];
  if(inst.season>=4&&card.type!=='curse')return 'ROT curse: compost it, or held: -2 HP.';
  const v=card.type==='curse'?card.val:scaledValue(card,inst.season,inst.up);
  let text=(card.aoe?'ALL enemies: ':'')+(card.type==='power'?'POWER: ':'')
    +KIND_TEXT[card.kind](v,card.extra);
  if(inst.season===2&&card.type!=='curse')
    text+=card.type==='attack'?' · AUTUMN +4 Block':card.type==='skill'?' · AUTUMN draw 1':' · AUTUMN +1 Strength';
  return text;}
export function ageAll(s,delta){for(const inst of s.deck)
  inst.season=Math.max(inst.up?1:0,Math.min(4,inst.season+delta));}
export function deckSeasonCounts(s){const counts=[0,0,0,0,0];
  for(const inst of s.deck)counts[CARDS[inst.cid].type==='curse'?4:inst.season]++;
  return counts;}
function log(s,msg){s.log.push(msg);if(s.log.length>7)s.log.shift();}
// pop slot: -1 player, -2 center, >=0 enemy index (render resolves)
function pop(s,text,color,slot=-2,y=250){
  if(s.battle)s.battle.pops.push({text,color,slot,y,born:Date.now()});}
export function newRun({seed='seasonfall',mode='standard',diff=1}={}){
  const rng=new Rng(seed),d=DIFFICULTIES[diff];
  const starterSeasons=[1,1,1,0,1,1,1,0,2,1];
  const s={screen:'relic',seed,mode,diff,rng,hp:d.hp,maxHp:d.hp,gold:60,act:1,loop:0,floor:0,
    deck:STARTER_DECK.map((n,i)=>makeInst(cardIdByName(n),starterSeasons[i])),
    relics:[],map:null,nodeId:null,battle:null,reward:null,shop:null,event:null,rest:null,end:null,log:[],fx:[],
    relicChoices:rng.sample(RELICS.map((r)=>r.id),3),
    stats:{kills:0,elites:0,bosses:0,turns:0,cardsPlayed:0,shuffles:0,damageDealt:0,damageTaken:0,
      goldEarned:60,autumnPlayed:0,rotComposted:0,events:0}};
  for(let i=0;i<(d.startRot||0);i++)s.deck.push(makeInst(cardIdByName('Rot'),4));
  log(s,'Choose a starting relic. Every shuffle ages your whole deck!');
  return s;}
export function gainRelic(s,id){if(!id||hasRelic(s,id))return;
  s.relics.push(id);
  if(id==='oakheart'){s.maxHp+=12;s.hp+=12;}
  if(id==='seedvault'){s.gold+=60;s.stats.goldEarned+=60;}
  log(s,`Relic gained: ${relicDef(id).name}`);s.fx.push('coin');}
export function chooseRelic(s,id){gainRelic(s,id);
  s.map=genMap(s);s.screen='map';log(s,`${ACTS[s.act-1].name} — pick a path.`);}
// map: 8 rows, 26 nodes per act (78 across 3 acts), branching paths
export function genMap(s){
  const widths=[4,4,4,4,4,3,2,1],lastRow=widths.length-1;
  const midTypes=s.rng.shuffle(['battle','battle','battle','battle','battle','battle','battle','battle',
    'battle','battle','battle','event','event','event','event','elite','elite','shop','rest','rest']);
  const nodes=[];let id=0,mid=0;
  widths.forEach((w,row)=>{for(let col=0;col<w;col++){
    let type='battle';
    if(row===lastRow)type='boss';
    else if(row===lastRow-1)type=col===0?'rest':'shop';
    else if(row>0)type=midTypes[mid++];
    nodes.push({id:id++,row,col,type,edges:[],visited:false});}});
  for(const n of nodes){if(n.row===lastRow)continue;
    const next=nodes.filter((m)=>m.row===n.row+1);
    const frac=(m,row)=>m.col/Math.max(1,widths[row]-1);
    const sorted=next.slice().sort((a,b)=>Math.abs(frac(a,n.row+1)-frac(n,n.row))-Math.abs(frac(b,n.row+1)-frac(n,n.row)));
    n.edges=sorted.slice(0,n.row===lastRow-1?1:2).map((m)=>m.id);}
  for(const n of nodes){if(n.row===0)continue; // every node reachable
    if(!nodes.some((m)=>m.edges.includes(n.id))){
      const prev=nodes.filter((m)=>m.row===n.row-1);
      prev[s.rng.int(prev.length)].edges.push(n.id);}}
  return{nodes,widths};}
export function reachableNodes(s){if(!s.map)return[];
  if(s.nodeId===null||s.map.nodes[s.nodeId].row===s.map.widths.length-1)
    return s.map.nodes.filter((n)=>n.row===0).map((n)=>n.id);
  return s.map.nodes[s.nodeId].edges;}
export function enterNode(s,id){
  if(!reachableNodes(s).includes(id))return false;
  const node=s.map.nodes[id];
  node.visited=true;s.nodeId=id;s.floor++;s.fx.push('click');
  if(node.type==='battle'||node.type==='elite'||node.type==='boss')startBattle(s,node.type);
  else if(node.type==='shop')openShop(s);
  else if(node.type==='rest'){s.rest={done:false,result:''};s.screen='rest';}
  else{s.event={idx:s.rng.int(EVENTS.length),outcome:null};s.screen='event';s.stats.events++;}
  return true;}
// battle: 1-3 enemies, per-enemy intents, target + AoE cards
export function parseIntent(token){const m=token.match(/^([a-z])(\d+)(?:x(\d+))?$/);
  return{kind:m[1],val:Number(m[2]),hits:m[3]?Number(m[3]):1,raw:token};}
export function intentText(intent,enemyStr=0){
  const v=intent.val+(intent.kind==='a'?enemyStr:0);
  return{a:`${v}${intent.hits>1?`x${intent.hits}`:''}`,b:`Block ${v}`,u:`+${v} STR`,
    r:`+${v} Rot`,w:`Weak ${v}`,v:`Vuln ${v}`,p:`Poison ${v}`,h:`Heal ${v}`}[intent.kind];}
// pack balance: extra bodies frailer/softer (AI-sim tuned)
const COUNT_HP=[1,0.58,0.44],COUNT_INTENT=[1,0.62,0.48];
function scaleIntent(s,intent,count=1){
  if(intent.kind==='a')intent.val=Math.max(1,Math.round(intent.val*0.74*COUNT_INTENT[count-1]
    *DIFFICULTIES[s.diff].enemyMult*(1+0.15*s.loop)));
  else if(intent.kind==='r'||intent.kind==='p')
    intent.val=Math.max(1,Math.round(intent.val*COUNT_INTENT[count-1]));
  return intent;}
export function makeEnemy(s,def,slot,count,hpFactor=1){
  const scale=DIFFICULTIES[s.diff].enemyMult*(1+0.3*s.loop);
  const tierFactor=def.tier==='boss'?0.62:def.tier==='elite'?0.68:0.72;
  const hp=Math.max(8,Math.round(def.hp*scale*tierFactor*COUNT_HP[count-1]*hpFactor));
  return{def,slot,hp,maxHp:hp,block:0,str:0,weak:0,vuln:0,poison:0,step:0,
    intent:scaleIntent(s,parseIntent(def.pattern.split(',')[0]),count)};}
function encounterCount(s,tier){const r=s.rng.next();
  if(tier==='boss')return 1+(s.act===3?(r<0.65?2:1):s.act===2?(r<0.5?1:0):0);
  if(tier==='elite')return 1+(r<(s.act===1?0.25:0.45)?1:0);
  if(s.floor<=1)return 1;
  if(s.act===1)return r<0.38?2:1;
  if(s.act===2)return r<0.16?3:r<0.72?2:1;
  return r<0.38?3:2;}
export function startBattle(s,tier){
  const pool=ENEMIES.filter((e)=>e.act===s.act&&e.tier===(tier==='battle'?'normal':tier));
  const normals=ENEMIES.filter((e)=>e.act===s.act&&e.tier==='normal');
  const count=encounterCount(s,tier),defs=[s.rng.pick(pool)];
  while(defs.length<count){const fresh=normals.filter((e)=>!defs.includes(e));
    defs.push(s.rng.pick(fresh.length?fresh:normals));}
  const ordered=count===3?[defs[1],defs[0],defs[2]]:defs; // main stands center
  const enemies=ordered.map((def,i)=>makeEnemy(s,def,i,count,def===defs[0]&&count>1?0.94:1));
  const energy=3+(hasRelic(s,'kettle')?1:0);
  s.battle={tier,enemies,target:ordered.indexOf(defs[0]),hand:[],draw:s.rng.shuffle(s.deck),
    discard:[],exhaust:[],energy,maxEnergy:energy,
    block:(hasRelic(s,'emberboots')?8:0)+(tier==='boss'&&hasRelic(s,'bossward')?15:0),
    str:hasRelic(s,'whetstone')?1:0,weak:0,vuln:0,poison:0,
    powers:{block:0,draw:0,autumn:0,thorns:0,energy:0,poison:0,heal:0,compost:0,shuffle:0},
    turn:1,forceUsed:0,compostUsed:false,frostUsed:false,firstAttack:true,pops:[]};
  s.screen='battle';
  drawCards(s,5+(hasRelic(s,'satchel')?1:0));
  const names=enemies.map((e)=>e.def.name);
  log(s,count===1?`${names[0]} appears!`:`${names.join(' + ')} appear! Click an enemy to target it.`);}
export const livingEnemies=(s)=>(s.battle?s.battle.enemies.filter((e)=>e.hp>0):[]);
export function targetEnemy(s){const b=s.battle;if(!b)return null;
  if(!b.enemies[b.target]||b.enemies[b.target].hp<=0){
    const alive=livingEnemies(s);if(alive.length)b.target=alive[0].slot;}
  return b.enemies[b.target]||null;}
export function setTarget(s,idx){
  if(!s.battle||!s.battle.enemies[idx]||s.battle.enemies[idx].hp<=0)return false;
  s.battle.target=idx;s.fx.push('click');return true;}
export function cycleTarget(s){const alive=livingEnemies(s);
  if(alive.length<2)return false;
  const cur=alive.findIndex((e)=>e.slot===s.battle.target);
  return setTarget(s,alive[(cur+1)%alive.length].slot);}
export function shuffleDiscard(s,why='shuffle'){const b=s.battle;
  b.draw=s.rng.shuffle(b.discard);b.discard=[];
  const delta=s.mode==='seasonrush'?2:1;
  ageAll(s,delta);s.stats.shuffles++;
  if(hasRelic(s,'shufflechime'))s.hp=Math.min(s.maxHp,s.hp+3);
  if(hasRelic(s,'shuffleaegis'))b.block+=8;
  if(hasRelic(s,'shufflestr'))b.str+=1;
  if(b.powers.shuffle)b.block+=b.powers.shuffle;
  s.fx.push('shuffle');
  log(s,`SHUFFLE (${why}) — every card ages ${delta===2?'TWO seasons':'one season'}!`);
  pop(s,`ALL CARDS AGE +${delta} SEASON${delta===2?'S':''}`,'#facc15',-2,150);}
export function drawCards(s,n){const b=s.battle;
  for(let i=0;i<n;i++){
    if(!b.draw.length){if(!b.discard.length)return;shuffleDiscard(s);}
    if(b.hand.length<10)b.hand.push(b.draw.pop());else b.discard.push(b.draw.pop());}}
function hurtEnemy(s,enemy,amount,label){
  if(!s.battle||!enemy||enemy.hp<=0)return;
  let dmg=Math.max(0,Math.round(amount));
  const blocked=Math.min(enemy.block,dmg);enemy.block-=blocked;dmg-=blocked;
  enemy.hp-=dmg;s.stats.damageDealt+=dmg;
  pop(s,blocked&&!dmg?'BLOCKED':`-${dmg}`,'#f87171',enemy.slot,215);
  if(label)pop(s,label,'#fb923c',enemy.slot,178);
  if(enemy.hp<=0)pop(s,'SLAIN','#fde68a',enemy.slot,150);
  s.fx.push('hit');}
function hurtPlayer(s,amount){if(!s.battle)return;const b=s.battle;
  let dmg=Math.max(0,Math.round(amount));
  const blocked=Math.min(b.block,dmg);b.block-=blocked;dmg-=blocked;
  s.hp-=dmg;s.stats.damageTaken+=dmg;
  pop(s,blocked&&!dmg?'BLOCKED':`-${dmg}`,'#fca5a5',-1,215);s.fx.push('hurt');
  if(s.hp<=0)endRun(s,false);}
function gainBlock(s,amount){s.battle.block+=amount;
  pop(s,`+${amount} Block`,'#7dd3fc',-1,178);s.fx.push('block');}
function applyPoison(s,enemy,n){if(!enemy||enemy.hp<=0)return;
  enemy.poison+=n+(hasRelic(s,'venomvial')?2:0);pop(s,`Poison +${n}`,'#a3e635',enemy.slot,255);}
function applyWeak(s,enemy,n){if(!enemy||enemy.hp<=0)return;
  enemy.weak+=n+(hasRelic(s,'weakroot')?1:0);pop(s,`Weak +${n}`,'#c4b5fd',enemy.slot,255);}
function applyVuln(s,enemy,n){if(!enemy||enemy.hp<=0)return;
  enemy.vuln+=n+(hasRelic(s,'vulnthorn')?1:0);pop(s,`Vuln +${n}`,'#fda4af',enemy.slot,255);}
export function canPlay(s,inst){const card=CARDS[inst.cid];
  return s.screen==='battle'&&card.type!=='curse'&&inst.season<4&&s.battle.energy>=card.cost;}
export function playCard(s,handIdx){
  const b=s.battle,inst=b.hand[handIdx];
  if(!inst||!canPlay(s,inst))return false;
  const card=CARDS[inst.cid],season=inst.season,v=scaledValue(card,season,inst.up);
  b.energy-=card.cost;b.hand.splice(handIdx,1);
  (card.type==='power'?b.exhaust:b.discard).push(inst);
  s.stats.cardsPlayed++;if(season===2)s.stats.autumnPlayed++;
  s.fx.push(season===2?'autumn':'play');
  if(season===0&&hasRelic(s,'sproutling'))gainBlock(s,3);
  if(season===0&&hasRelic(s,'springrain'))s.hp=Math.min(s.maxHp,s.hp+1);
  if(season===2&&hasRelic(s,'gildedleaf')){s.gold+=2;s.stats.goldEarned+=2;}
  if(season===3&&hasRelic(s,'wintercoat'))gainBlock(s,4);
  if(season===3&&hasRelic(s,'frostbell')&&!b.frostUsed){b.frostUsed=true;b.energy+=1;}
  const targets=card.aoe?livingEnemies(s):[targetEnemy(s)].filter(Boolean);
  const dmgFor=(enemy,base)=>{let d=base+b.str
      +(card.type==='attack'&&b.firstAttack&&hasRelic(s,'firstleaf')?6:0)
      +(season===2&&hasRelic(s,'sunstone')?3:0)
      +(card.type==='attack'&&enemy.def.tier==='boss'&&hasRelic(s,'bossbane')?4:0);
    if(b.weak>0)d*=0.75;if(enemy.vuln>0)d*=1.5;return d;};
  const hitAll=(base)=>{for(const e of targets)hurtEnemy(s,e,dmgFor(e,base));};
  const sunBlock=season===2&&hasRelic(s,'sunstone')?3:0;
  const healPop=(n)=>{s.hp=Math.min(s.maxHp,s.hp+n);pop(s,`+${n} HP`,'#4ade80',-1,255);};
  const energyPop=(n)=>{b.energy+=n;pop(s,`+${n} Energy`,'#facc15',-1,255);};
  switch(card.kind){
    case 'dmg':hitAll(v);break;
    case 'dmgDraw':hitAll(v);drawCards(s,card.extra);break;
    case 'dmgBlk':hitAll(v);gainBlock(s,card.extra+sunBlock);break;
    case 'dmgWeak':hitAll(v);for(const e of targets)applyWeak(s,e,card.extra);break;
    case 'dmgVuln':hitAll(v);for(const e of targets)applyVuln(s,e,card.extra);break;
    case 'dmgPoison':hitAll(v);for(const e of targets)applyPoison(s,e,card.extra);break;
    case 'dmgMulti':for(const e of targets)
      for(let i=0;i<card.extra&&e.hp>0;i++)hurtEnemy(s,e,dmgFor(e,v));break;
    case 'dmgHeal':hitAll(v);healPop(card.extra);break;
    case 'dmgEnergy':hitAll(v);energyPop(card.extra);break;
    case 'blk':gainBlock(s,v+sunBlock);break;
    case 'blkDraw':gainBlock(s,v);drawCards(s,card.extra);break;
    case 'blkStr':gainBlock(s,v);b.str+=card.extra;pop(s,`STR ${b.str}`,'#fb923c',-1,295);break;
    case 'blkPoison':gainBlock(s,v);for(const e of targets)applyPoison(s,e,card.extra);break;
    case 'healDraw':healPop(v);drawCards(s,card.extra);break;
    case 'energyDraw':energyPop(Math.max(1,v));drawCards(s,card.extra);break;
    case 'poisonDraw':for(const e of targets)applyPoison(s,e,v);drawCards(s,card.extra);break;
    case 'weakVuln':for(const e of targets){applyWeak(s,e,Math.max(1,v));applyVuln(s,e,card.extra);}break;
    case 'draw':drawCards(s,Math.max(1,v));break;
    case 'energy':energyPop(Math.max(1,v));break;
    case 'heal':healPop(v);break;
    case 'poison':for(const e of targets)applyPoison(s,e,v);break;
    case 'weak':for(const e of targets)applyWeak(s,e,Math.max(1,v));break;
    case 'vuln':for(const e of targets)applyVuln(s,e,Math.max(1,v));break;
    case 'str':b.str+=Math.max(1,v);pop(s,`STR ${b.str}`,'#fb923c',-1,295);break;
    case 'pStr':b.str+=v;break;
    case 'pBlock':b.powers.block+=v;gainBlock(s,v);break;
    case 'pDraw':b.powers.draw+=Math.max(1,Math.round(card.val*(season===2?1.6:1)));break;
    case 'pAutumn':b.powers.autumn+=v;break;
    case 'pThorns':b.powers.thorns+=v;break;
    case 'pEnergy':b.powers.energy+=v;b.energy+=v;break;
    case 'pPoison':b.powers.poison+=v;for(const e of livingEnemies(s))applyPoison(s,e,v);break;
    case 'pHeal':b.powers.heal+=v;break;
    case 'pCompost':b.powers.compost+=v;break;
    case 'pShuffle':b.powers.shuffle+=v;gainBlock(s,v);break;}
  if(card.type==='attack')b.firstAttack=false;
  if(season===2){const bonus=4+b.powers.autumn+(hasRelic(s,'autumnarmor')?4:0);
    if(card.type==='attack'){gainBlock(s,bonus);pop(s,'AUTUMN BONUS','#fb923c',-2,330);}
    else if(card.type==='skill'){drawCards(s,1);pop(s,'AUTUMN: draw 1','#fb923c',-2,330);}
    else{b.str+=1;pop(s,'AUTUMN: +1 STR','#fb923c',-2,330);}}
  log(s,`Played ${card.name} (${SEASONS[season].name})${card.aoe?' — hits ALL enemies':''}.`);
  if(!livingEnemies(s).length)winBattle(s);else targetEnemy(s);
  return true;}
export function forceShuffle(s){const b=s.battle;
  const limit=(hasRelic(s,'seasonwheel')?2:1)+(hasRelic(s,'secondwind')?1:0);
  const cost=hasRelic(s,'seasonwheel')?0:1;
  if(s.screen!=='battle'||b.forceUsed>=limit||b.energy<cost)return false;
  b.forceUsed++;b.energy-=cost;
  b.discard.push(...b.hand);b.hand=[];b.discard.push(...b.draw);b.draw=[];
  shuffleDiscard(s,'forced — ripen the deck!');
  drawCards(s,5+(hasRelic(s,'satchel')?1:0)+b.powers.draw);
  return true;}
export function compost(s,handIdx){const b=s.battle,inst=b.hand[handIdx];
  if(!inst||b.compostUsed)return false;
  b.compostUsed=true;
  const wasRot=inst.season>=4||CARDS[inst.cid].type==='curse';
  b.hand.splice(handIdx,1);b.exhaust.push(inst);inst.season=0; // returns as SPRING
  const gain=1+(hasRelic(s,'compostbin')?1:0)+b.powers.compost;
  b.energy+=gain;
  if(hasRelic(s,'compostbin'))s.hp=Math.min(s.maxHp,s.hp+2);
  if(wasRot)s.stats.rotComposted++;
  if(hasRelic(s,'rothound'))drawCards(s,1);
  pop(s,`COMPOSTED +${gain} Energy`,'#a3e635',-2,330);
  log(s,`Composted ${CARDS[inst.cid].name} (+${gain} Energy; returns as SPRING next battle).`);
  s.fx.push('shuffle');return true;}
export function endTurn(s){const b=s.battle;
  if(s.screen!=='battle')return;
  for(const inst of b.hand){const card=CARDS[inst.cid]; // held rot bites
    if(card.type==='curse'||inst.season>=4){
      if(hasRelic(s,'rotlens')){for(const e of livingEnemies(s))hurtEnemy(s,e,4);
        pop(s,'ROT LENS','#a3e635',-2,178);}
      else{const n=card.type==='curse'?card.val:2;
        s.hp-=n;s.stats.damageTaken+=n;pop(s,`ROT -${n} HP`,'#a3a380',-1,295);}}}
  if(s.hp<=0){endRun(s,false);return;}
  if(!livingEnemies(s).length){winBattle(s);return;}
  b.discard.push(...b.hand);b.hand=[];
  if(!b.draw.length&&!b.discard.length){ // fatigue: empty deck cannot stall forever
    b.fatigue=(b.fatigue||0)+1;const n=2+b.fatigue*2;
    s.hp-=n;s.stats.damageTaken+=n;pop(s,`EXHAUSTED -${n} HP`,'#f87171',-1,295);
    log(s,'Your deck is exhausted — fatigue bites. Compost less, end it fast!');
    if(s.hp<=0){endRun(s,false);return;}}
  for(const e of b.enemies){ // each living enemy acts on its intent
    if(e.hp<=0||s.screen!=='battle')continue;
    e.block=0; // block protects for one player turn, then falls away
    const it=e.intent;
    if(it.kind==='a'){for(let i=0;i<it.hits;i++){
        let d=it.val+e.str;if(e.weak>0)d*=0.75;if(b.vuln>0)d*=1.5;
        hurtPlayer(s,d);
        if(b.powers.thorns)hurtEnemy(s,e,b.powers.thorns);
        if(s.screen!=='battle')return;
        if(e.hp<=0)break;}}
    else if(it.kind==='b')e.block+=it.val;
    else if(it.kind==='u')e.str+=it.val;
    else if(it.kind==='r'){
      for(let i=0;i<it.val;i++){const rot=makeInst(cardIdByName('Rot'),4);
        s.deck.push(rot);b.discard.push(rot);}
      log(s,`${e.def.name} stuffs ${it.val} Rot into your deck!`);}
    else if(it.kind==='w')b.weak+=it.val;
    else if(it.kind==='v')b.vuln+=it.val;
    else if(it.kind==='p')b.poison+=it.val;
    else if(it.kind==='h')e.hp=Math.min(e.maxHp,e.hp+it.val);
    log(s,`${e.def.name}: ${intentText(it,e.str)}`);}
  if(!livingEnemies(s).length){winBattle(s);return;}
  b.turn++;s.stats.turns++;
  b.block=b.powers.block;b.energy=b.maxEnergy+b.powers.energy;
  b.forceUsed=0;b.compostUsed=false;b.frostUsed=false;
  if(b.poison>0){s.hp-=b.poison;s.stats.damageTaken+=b.poison;
    pop(s,`Poison -${b.poison}`,'#a3e635',-1,255);b.poison--;
    if(s.hp<=0){endRun(s,false);return;}}
  for(const e of livingEnemies(s))if(e.poison>0){ // poison ticks per enemy
    e.hp-=e.poison;pop(s,`Poison -${e.poison}`,'#a3e635',e.slot,215);
    if(!hasRelic(s,'everpoison'))e.poison--;}
  if(!livingEnemies(s).length){winBattle(s);return;}
  if(b.powers.poison)for(const e of livingEnemies(s))applyPoison(s,e,b.powers.poison);
  if(b.powers.heal)s.hp=Math.min(s.maxHp,s.hp+b.powers.heal);
  if(b.weak>0)b.weak--;if(b.vuln>0)b.vuln--;
  for(const e of b.enemies){
    if(e.weak>0)e.weak--;if(e.vuln>0)e.vuln--;e.step++;
    const pattern=e.def.pattern.split(',');
    e.intent=scaleIntent(s,parseIntent(pattern[e.step%pattern.length]),b.enemies.length);}
  targetEnemy(s);
  drawCards(s,5+(hasRelic(s,'satchel')?1:0)+b.powers.draw);}
function randomRewardCard(s){
  const pool=CARDS.map((c,i)=>i).filter((i)=>CARDS[i].type!=='curse');
  const roll=s.rng.next(),want=roll<0.55?'common':roll<0.88?'rare':'epic';
  const filtered=pool.filter((i)=>CARDS[i].rarity===want);
  return s.rng.pick(filtered.length?filtered:pool);}
function winBattle(s){const b=s.battle,tier=b.tier;
  s.stats.kills+=b.enemies.length;
  if(tier==='elite')s.stats.elites++;if(tier==='boss')s.stats.bosses++;
  let gold=tier==='boss'?s.rng.range(90,120):tier==='elite'?s.rng.range(45,65):s.rng.range(18,30);
  gold+=8*(b.enemies.length-1);
  if(hasRelic(s,'gildedseed'))gold=Math.round(gold*1.25);
  if(s.mode==='seasonrush')gold*=2;
  if(hasRelic(s,'killbloom'))gold+=12*b.enemies.length;
  s.gold+=gold;s.stats.goldEarned+=gold;
  s.hp=Math.min(s.maxHp,s.hp+6+2*(b.enemies.length-1)+(hasRelic(s,'harvestmoon')?4:0));
  if(tier!=='normal'&&hasRelic(s,'elitebanner'))s.hp=Math.min(s.maxHp,s.hp+10);
  ageAll(s,s.mode==='seasonrush'?-2:-1); // the garden rests: deck rewinds
  const unowned=RELICS.map((r)=>r.id).filter((id)=>!hasRelic(s,id));
  const offers=[0,1,2].map(()=>({cid:randomRewardCard(s),season:s.rng.next()<0.45?0:1}));
  if(!offers.some((o)=>CARDS[o.cid].aoe)&&s.rng.next()<0.65){ // packs demand AoE
    const aoePool=CARDS.map((c,i)=>i).filter((i)=>CARDS[i].aoe);
    offers[2]={cid:s.rng.pick(aoePool),season:s.rng.next()<0.45?0:1};}
  s.reward={tier,gold,removed:false,relicDone:tier==='normal',cards:offers,
    relics:tier==='normal'?[]:s.rng.sample(unowned,Math.min(3,unowned.length))};
  s.battle=null;s.screen='reward';s.fx.push('win');
  log(s,`Victory! +${gold} gold. Deck rewinds ${s.mode==='seasonrush'?'two seasons':'one season'}.`);}
export function rewardPickRelic(s,id){
  if(!s.reward||s.reward.relicDone)return;
  if(id)gainRelic(s,id);s.reward.relicDone=true;}
export function rewardRemove(s,uid){
  if(!s.reward||!s.reward.relicDone||s.reward.removed)return false;
  s.deck=s.deck.filter((d)=>d.uid!==uid);
  s.reward.removed=true;log(s,'Card removed from your deck.');return true;}
export function rewardPick(s,idx){
  if(!s.reward||!s.reward.relicDone)return;
  if(idx!==null&&idx!==undefined){const offer=s.reward.cards[idx];
    s.deck.push(makeInst(offer.cid,offer.season));
    log(s,`Added ${CARDS[offer.cid].name} (${SEASONS[offer.season].name}) to your deck.`);}
  const tier=s.reward.tier;s.reward=null;
  if(tier==='boss'){
    if(s.act<3){s.act++;s.nodeId=null;s.map=genMap(s);
      s.hp=Math.min(s.maxHp,s.hp+Math.round(s.maxHp*0.25));
      s.screen='map';log(s,`${ACTS[s.act-1].name} — healed 25%. Pick a path.`);}
    else if(s.mode==='endless')continueEndless(s);
    else endRun(s,true);}
  else s.screen='map';}
export function continueEndless(s){
  s.loop++;s.act=1;s.nodeId=null;s.map=genMap(s);
  s.hp=Math.min(s.maxHp,s.hp+Math.round(s.maxHp*0.4));
  s.end=null;s.screen='map';
  log(s,`ENDLESS LOOP ${s.loop+1} — enemies +${s.loop*30}% HP. How deep can you go?`);}
// ---- shop / rest / event ----
function price(s,base){return Math.round(base*(hasRelic(s,'scale')?0.75:1));}
export function openShop(s){
  const unowned=RELICS.map((r)=>r.id).filter((id)=>!hasRelic(s,id));
  s.shop={cards:[0,1,2,3].map(()=>{const cid=randomRewardCard(s);
      const base={common:45,rare:75,epic:120}[CARDS[cid].rarity];
      return{cid,season:s.rng.next()<0.5?0:1,price:price(s,base),sold:false};}),
    relic:unowned.length?{id:s.rng.pick(unowned),price:price(s,150),sold:false}:null,
    removePrice:hasRelic(s,'pruningshears')?0:price(s,60),removed:false};
  s.screen='shop';}
export function shopBuyCard(s,idx){const item=s.shop.cards[idx];
  if(!item||item.sold||s.gold<item.price)return false;
  s.gold-=item.price;item.sold=true;
  s.deck.push(makeInst(item.cid,item.season));s.fx.push('coin');
  log(s,`Bought ${CARDS[item.cid].name}.`);return true;}
export function shopBuyRelic(s){const item=s.shop.relic;
  if(!item||item.sold||s.gold<item.price)return false;
  s.gold-=item.price;item.sold=true;gainRelic(s,item.id);return true;}
export function shopRemove(s,uid){
  if(s.shop.removed||s.gold<s.shop.removePrice)return false;
  s.gold-=s.shop.removePrice;s.shop.removed=true;
  s.deck=s.deck.filter((d)=>d.uid!==uid);s.fx.push('coin');return true;}
export function leaveShop(s){s.shop=null;s.screen='map';}
export function restHeal(s){if(s.rest.done)return;
  const amount=Math.round(s.maxHp*0.35)+(hasRelic(s,'campkettle')?15:0);
  const rw=s.mode==='seasonrush'?-2:-1;
  s.hp=Math.min(s.maxHp,s.hp+amount);ageAll(s,rw);
  s.rest={done:true,result:`Healed ${amount} HP. Your whole deck rewinds ${rw===-2?'two seasons':'one season'}.`};
  s.fx.push('win');}
export function restUpgrade(s,uid){if(s.rest.done)return false;
  const inst=s.deck.find((d)=>d.uid===uid);
  if(!inst||inst.up)return false;
  inst.up=1;inst.season=Math.max(1,Math.min(2,inst.season));
  ageAll(s,s.mode==='seasonrush'?-2:-1);
  if(hasRelic(s,'restfulroots'))s.hp=Math.min(s.maxHp,s.hp+8);
  s.rest={done:true,result:`${CARDS[inst.cid].name}+ upgraded: +50% value, never younger than Summer. Deck rewinds ${s.mode==='seasonrush'?'two seasons':'one season'}.${hasRelic(s,'restfulroots')?' Restful Roots heal 8 HP.':''}`};
  s.fx.push('autumn');return true;}
export function leaveRest(s){s.rest=null;s.screen='map';}
function worstCardUid(s){let worst=null,worstScore=Infinity;
  for(const inst of s.deck){
    const score=cardPower(CARDS[inst.cid],inst.season,inst.up);
    if(score<worstScore){worstScore=score;worst=inst;}}
  return worst?worst.uid:null;}
export function applyEffect(s,effect){if(!effect)return;
  for(const part of effect.split(';')){
    const[kind,num]=part.split(':');const n=Number(num);
    if(kind==='heal')s.hp=Math.min(s.maxHp,s.hp+n);
    else if(kind==='dmg'){s.hp-=n;s.stats.damageTaken+=n;}
    else if(kind==='gold'){const g=n>0&&hasRelic(s,'gildedseed')?Math.round(n*1.25):n;
      s.gold=Math.max(0,s.gold+g);if(g>0)s.stats.goldEarned+=g;}
    else if(kind==='maxhp'){s.maxHp+=n;s.hp+=n;}
    else if(kind==='rot')for(let i=0;i<n;i++)s.deck.push(makeInst(cardIdByName('Rot'),4));
    else if(kind==='card')for(let i=0;i<n;i++)
      s.deck.push(makeInst(randomRewardCard(s),s.rng.next()<0.5?0:1));
    else if(kind==='relic'){const un=RELICS.map((r)=>r.id).filter((id)=>!hasRelic(s,id));
      if(un.length)gainRelic(s,s.rng.pick(un));}
    else if(kind==='remove'){const uid=worstCardUid(s);
      if(uid)s.deck=s.deck.filter((d)=>d.uid!==uid);}
    else if(kind==='upgrade'){
      const cands=s.deck.filter((d)=>!d.up&&CARDS[d.cid].type!=='curse');
      if(cands.length){const inst=s.rng.pick(cands);inst.up=1;
        inst.season=Math.max(1,Math.min(2,inst.season));}}
    else if(kind==='age')ageAll(s,1);
    else if(kind==='rewind')ageAll(s,-1);}}
export function eventChoose(s,idx){
  if(!s.event||s.event.outcome!==null)return;
  const choice=EVENTS[s.event.idx].choices[idx];
  const cost=choice[1].split(';').reduce((sum,part)=>{
    const[kind,num]=part.split(':');return kind==='gold'&&Number(num)<0?sum-Number(num):sum;},0);
  if(cost>s.gold){s.event.outcome=`You need ${cost} gold for that — your purse holds ${s.gold}. Nothing happens.`;return;}
  applyEffect(s,choice[1]);s.event.outcome=choice[2];s.fx.push('coin');
  if(s.hp<=0)endRun(s,false);}
export function leaveEvent(s){s.event=null;if(s.screen==='event')s.screen='map';}
// ---- end of run ----
export function computeScore(s,win){const st=s.stats;
  return Math.max(0,Math.round(s.floor*100+st.kills*60+st.elites*250+st.bosses*600
    +st.autumnPlayed*15+s.gold+s.hp*2+(win?1500:0)+s.loop*2000));}
export function endRun(s,win){
  const score=computeScore(s,win);
  const rank=win?(s.hp>s.maxHp*0.6?'HARVEST GOD':s.hp>s.maxHp*0.3?'SEASON MASTER':'SURVIVOR OF ROT')
    :(s.floor>=15?'WINTER WANDERER':s.floor>=8?'SUMMER STRIVER':'SPROUT');
  const counts=deckSeasonCounts(s),why=[];
  if(!win){
    if(counts[4]>=3)why.push(`${counts[4]} Rot/curse cards clogged your deck — compost or remove them earlier.`);
    if(counts[2]===0)why.push('You never played the Autumn window — force a shuffle to ripen cards before big fights.');
    if(s.stats.damageTaken>150)why.push(`You took ${s.stats.damageTaken} damage — block more, especially on telegraphed big hits.`);
    if(s.deck.length>22)why.push(`A ${s.deck.length}-card deck dilutes your best cards — skip rewards and remove cards.`);
    if(s.relics.length<3)why.push('Few relics — elites and shops are where runs are won.');
    if(!why.length)why.push('The garden was simply stronger this time. Shuffle smarter, ripen faster.');
    why.push(`You fell on floor ${s.floor} (${ACTS[s.act-1].name}).`);}
  s.end={win,score,rank,why,counts,deckSize:s.deck.length};
  s.screen='end';s.battle=null;s.fx.push(win?'win':'lose');}
export {CARDS};
