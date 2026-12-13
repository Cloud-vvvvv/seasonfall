// Screenshot presets (?shot=battle|map|reward|end): rich genuine mid-run states via the real engine.
import * as E from './engine.js';
import {ENEMIES} from './data.js';
function baseRun(){
  const s=E.newRun({seed:'seasonfall-shot',mode:'standard',diff:1});
  s.relics=['sunstone','satchel','kettle','harvestmoon','shuffleaegis','venomvial','gildedleaf','autumnarmor'];
  s.map=E.genMap(s);s.screen='map';
  const add=(name,season,up=0)=>{const inst=E.makeInst(E.cardIdByName(name),season);
    inst.up=up;s.deck.push(inst);return inst;};
  return{s,add};}
const defByName=(name)=>ENEMIES.find((e)=>e.name===name);
function shotBattle(){const{s,add}=baseRun();
  s.act=2;s.floor=14;s.hp=54;s.gold=187;
  const hand=[add('Harvest Scythe',2),add('Sweeping Scythe',2),
    add('Vampire Vine',1),add('Bark Guard',3),add('Rot',4)];
  add('Final Bloom',2);add('Greenhouse',1);add('Compost Bomb',1);add('Deep Roots',0);
  E.startBattle(s,'boss');const b=s.battle;
  b.enemies=[E.makeEnemy(s,defByName('Harvest Reaper'),0,3),
    E.makeEnemy(s,defByName('King of the Harvest'),1,3,0.94),
    E.makeEnemy(s,defByName('Pumpkin Golem'),2,3)];
  b.target=1;b.tier='boss';b.hand=hand;
  b.draw=s.deck.filter((d)=>!hand.includes(d)).slice(0,7);
  b.discard=s.deck.filter((d)=>!hand.includes(d)&&!b.draw.includes(d));
  b.energy=3;b.block=14;b.str=2;b.turn=4;
  const[reaper,king,golem]=b.enemies;
  reaper.hp=Math.round(reaper.maxHp*0.62);reaper.poison=5;
  reaper.intent={kind:'a',val:12,hits:1,raw:'a12'};
  king.hp=Math.round(king.maxHp*0.68);king.vuln=1;king.block=10;king.str=2;
  king.intent={kind:'a',val:14,hits:1,raw:'a14'}; // +2 STR shows as 16
  golem.hp=Math.round(golem.maxHp*0.85);
  golem.intent={kind:'b',val:14,hits:1,raw:'b14'};
  b.pops=[{text:'-27',color:'#f87171',slot:1,y:210,born:Date.now()+400},
    {text:'AUTUMN BONUS',color:'#fb923c',slot:-1,y:392,born:Date.now()+400}];
  s.log=['SHUFFLE — every card ages one season!','Played Harvest Scythe (AUTUMN).',
    'King of the Harvest will attack 16'];
  return s;}
function shotMap(){const{s,add}=baseRun();
  s.act=1;s.floor=4;s.hp=63;s.gold=142;
  add('Harvest Scythe',2);add('Final Bloom',1);add('Greenhouse',2);
  add('Rot',4);add('Deep Roots',0);
  let node=s.map.nodes.find((n)=>n.row===0&&n.col===1);
  for(let row=0;row<5;row++){node.visited=true;s.nodeId=node.id;
    const next=node.edges.map((id)=>s.map.nodes[id]);
    node=next.find((n)=>n.type==='elite')||next[0];}
  s.log=['Pick a path — the elite drops a relic.'];return s;}
function shotReward(){const{s,add}=baseRun();
  s.act=2;s.floor=11;s.hp=47;s.gold=231;
  add('Harvest Scythe',2);add('Deep Roots',1);add('Rot',4);
  add('Blight',4);add('Seed Scatter',0);
  s.reward={tier:'elite',gold:58,removed:false,relicDone:true,relics:[],
    cards:[{cid:E.cardIdByName('Final Bloom'),season:2},
      {cid:E.cardIdByName('Greenhouse'),season:1},
      {cid:E.cardIdByName('Compost Bomb'),season:0}]};
  s.screen='reward';return s;}
function shotEnd(){const{s,add}=baseRun();
  s.act=3;s.floor=21;s.hp=41;s.gold=96;
  add('Harvest Scythe',2,1);add('Final Bloom',2);add('Greenhouse',1);
  add('Deep Roots',1);add('Seed Scatter',0);add('Old Oak Fist',3);
  add('Compost Bomb',2);
  Object.assign(s.stats,{kills:23,elites:3,bosses:3,autumnPlayed:23,shuffles:14,
    cardsPlayed:118,rotComposted:5,goldEarned:843,damageTaken:132,
    damageDealt:2140,events:6});
  E.endRun(s,true);return s;}
export function makeShot(name){
  return{battle:shotBattle,map:shotMap,reward:shotReward,end:shotEnd}[name]();}
export const WINDOW_SHOTS={1:'battle',2:'map',3:'reward',4:'end'};
