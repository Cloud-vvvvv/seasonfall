// SEASONFALL rendering — canvas 1280x720, thumbnail-first, procedural art (art.js), no emoji.
import {CARDS,ACTS,DIFFICULTIES,EVENTS,MODES,SEASONS} from './data.js';
import {describeInst,deckSeasonCounts,hasRelic,intentText,reachableNodes,relicDef,seasonStrip} from './engine.js';
import {drawScene,drawHero,drawEnemyArt,drawCardArt,drawIcon,drawSeasonIcon,seasonBadgeArt,drawRelicArt,drawEventArt,shade,alpha,mix,poly} from './art.js';
const F='"Segoe UI",system-ui,-apple-system,sans-serif';
let B=[];
function btn(x,y,w,h,action,label,opts={}){const b={x,y,w,h,action,label,num:opts.num||0,primary:!!opts.primary};B.push(b);return b;}
function rr(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,r);}
function text(ctx,str,x,y,size,color='#f8fafc',align='center',weight=700){
  ctx.font=`${weight} ${size}px ${F}`;ctx.textAlign=align;ctx.textBaseline='middle';
  if(weight>=900){ctx.lineWidth=size/5;ctx.strokeStyle='rgba(0,0,0,0.55)';ctx.strokeText(str,x,y);}
  ctx.fillStyle=color;ctx.fillText(str,x,y);}
function wrap(ctx,str,x,y,maxW,size,color,lh=size*1.25,align='center'){
  ctx.font=`600 ${size}px ${F}`;let line='',yy=y;
  for(const word of str.split(' ')){
    if(ctx.measureText(line+' '+word).width>maxW&&line){text(ctx,line,x,yy,size,color,align,600);yy+=lh;line=word;}
    else line=line?line+' '+word:word;}
  if(line)text(ctx,line,x,yy,size,color,align,600);return yy;}
function panel(ctx,x,y,w,h,fill='rgba(8,16,12,0.88)',stroke='#3f6212'){
  rr(ctx,x,y,w,h,14);ctx.fillStyle=fill;ctx.fill();ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke();}
function focusRing(ctx,b,ui){if(ui.focusAction===b.action){
  rr(ctx,b.x-4,b.y-4,b.w+8,b.h+8,16);ctx.strokeStyle='#fde68a';ctx.lineWidth=4;ctx.stroke();}}
function drawButton(ctx,b,ui,fill='#365314',stroke='#a3e635',size=19){
  const focused=ui.focusAction===b.action;
  const hover=ui.hover&&ui.hover.x>=b.x&&ui.hover.x<=b.x+b.w&&ui.hover.y>=b.y&&ui.hover.y<=b.y+b.h;
  const g=ctx.createLinearGradient(b.x,b.y,b.x,b.y+b.h);
  g.addColorStop(0,hover||focused?'#65a30d':fill);
  g.addColorStop(1,shade(fill.startsWith('#')?fill:'#365314',0.62));
  rr(ctx,b.x,b.y,b.w,b.h,12);ctx.fillStyle=g;ctx.fill();
  ctx.strokeStyle=focused?'#fde68a':stroke;ctx.lineWidth=focused?4:2;ctx.stroke();
  text(ctx,b.label,b.x+b.w/2,b.y+b.h/2,size,'#f7fee7');
  if(b.num)numBadge(ctx,b.num,b.x+16,b.y+16,12);}
function numBadge(ctx,n,x,y,r=13){
  ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fillStyle='#facc15';ctx.fill();
  ctx.strokeStyle='#713f12';ctx.lineWidth=2;ctx.stroke();text(ctx,String(n),x,y+1,r+2,'#1a2e05');}
export function drawCard(ctx,inst,x,y,w,h,opts={}){
  const card=CARDS[inst.cid],season=card.type==='curse'?4:inst.season,s=SEASONS[season];
  ctx.save();if(opts.dim)ctx.globalAlpha=0.55;
  rr(ctx,x+4,y+6,w,h,15);ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fill();
  const frame=ctx.createLinearGradient(x,y,x,y+h);
  frame.addColorStop(0,shade(s.color,1.15));frame.addColorStop(0.5,s.dark);frame.addColorStop(1,shade(s.dark,0.6));
  rr(ctx,x,y,w,h,15);ctx.fillStyle=frame;ctx.fill();
  ctx.strokeStyle=opts.selected?'#fde68a':shade(s.color,1.3);ctx.lineWidth=opts.selected?6:3;ctx.stroke();
  rr(ctx,x+6,y+6,w-12,h-12,11);
  const inner=ctx.createLinearGradient(x,y,x,y+h);
  inner.addColorStop(0,mix(s.dark,'#0b120c',0.35));inner.addColorStop(1,'#0b120c');
  ctx.fillStyle=inner;ctx.fill();
  for(const[cx,cy,rot]of[[x+13,y+13,-0.7],[x+w-13,y+13,0.7],[x+13,y+h-13,-2.4],[x+w-13,y+h-13,2.4]]){
    ctx.save();ctx.translate(cx,cy);ctx.rotate(rot);
    ctx.beginPath();ctx.moveTo(0,-9);ctx.quadraticCurveTo(6,-2,0,7);ctx.quadraticCurveTo(-6,-2,0,-9);
    ctx.fillStyle=alpha(s.color,0.85);ctx.fill();ctx.restore();}
  ctx.beginPath();ctx.arc(x+25,y+25,19,0,7);
  const orb=ctx.createRadialGradient(x+18,y+17,3,x+25,y+25,20);
  orb.addColorStop(0,'#fef08a');orb.addColorStop(1,'#d97706');
  ctx.fillStyle=orb;ctx.fill();ctx.strokeStyle='#713f12';ctx.lineWidth=2.5;ctx.stroke();
  text(ctx,card.type==='curse'||season===4?'—':String(card.cost),x+25,y+26,21,'#422006');
  seasonBadgeArt(ctx,season,x+w-28,y+28,24);
  text(ctx,s.name,x+w-60,y+28,11,s.color,'right');
  let nameSize=w>180?20:16;ctx.font=`800 ${nameSize}px ${F}`;
  while(ctx.measureText(card.name+(inst.up?'+':'')).width>w-24&&nameSize>11){nameSize-=1;ctx.font=`800 ${nameSize}px ${F}`;}
  text(ctx,card.name+(inst.up?'+':''),x+w/2,y+60,nameSize,'#ffffff');
  const typeLine=card.type.toUpperCase()+(card.aoe?' · ALL ENEMIES':'')
    +(card.rarity==='epic'?' · EPIC':card.rarity==='rare'?' · RARE':'');
  text(ctx,typeLine,x+w/2,y+79,card.aoe?10.5:11,card.aoe?'#fda4af':s.color);
  const artY=y+88,artH=h*0.2;drawCardArt(ctx,card,season,x+14,artY,w-28,artH);
  wrap(ctx,describeInst(inst),x+w/2+(opts.num?8:0),artY+artH+17,w-(opts.num?46:22),w>180?15:12.5,'#e7f5e9',w>180?19:15);
  const stripY=y+h-31,cellW=(w-16)/5,vals=seasonStrip(card,inst.up);
  for(let i=0;i<5;i++){const cx=x+8+cellW*i;
    rr(ctx,cx+1,stripY,cellW-2,23,5);
    ctx.fillStyle=i===season?SEASONS[i].color:'rgba(255,255,255,0.10)';ctx.fill();
    drawSeasonIcon(ctx,i,cx+10,stripY+12,7.5);
    text(ctx,i===4?'X':card.type==='curse'?'—':String(vals[i]),cx+cellW/2+7,stripY+12.5,12,i===season?'#111827':'#cbd5e1');}
  if(opts.num)numBadge(ctx,opts.num,x+17,y+h-47,13);
  ctx.restore();}
function seasonWheel(ctx,s,x,y,scale=1){
  const counts=deckSeasonCounts(s);
  text(ctx,'EVERY SHUFFLE AGES YOUR DECK',x,y-36*scale,15*scale,'#fde68a');
  SEASONS.forEach((season,i)=>{const cx=x+(i-2)*74*scale;
    seasonBadgeArt(ctx,i,cx,y,24*scale);
    text(ctx,season.name,cx,y+37*scale,11*scale,season.color);
    text(ctx,`x${counts[i]}`,cx,y+53*scale,13*scale,'#ffffff');
    if(i<4)text(ctx,'›',cx+37*scale,y,26*scale,'#facc15');});}
function hud(ctx,s){
  const g=ctx.createLinearGradient(0,0,0,56);
  g.addColorStop(0,'rgba(10,22,14,0.96)');g.addColorStop(1,'rgba(5,12,8,0.96)');
  ctx.fillStyle=g;ctx.fillRect(0,0,1280,56);
  ctx.fillStyle='#a3e635';ctx.fillRect(0,56,1280,3);
  drawSeasonIcon(ctx,2,30,28,17);
  text(ctx,'SEASONFALL',54,29,21,'#bef264','left',900);
  rr(ctx,212,14,196,28,8);ctx.fillStyle='#450a0a';ctx.fill();
  const hpw=196*Math.max(0,s.hp/s.maxHp);
  if(hpw>4){rr(ctx,212,14,hpw,28,8);ctx.fillStyle='#ef4444';ctx.fill();}
  drawIcon(ctx,'heart',234,28,11,'#fecaca');
  text(ctx,`${Math.max(0,s.hp)}/${s.maxHp}`,316,29,18,'#ffffff');
  drawIcon(ctx,'coin',438,28,13,'#facc15');
  text(ctx,String(s.gold),458,29,20,'#fde68a','left');
  drawIcon(ctx,'mountain',548,28,13,'#a7f3d0');
  text(ctx,`Floor ${s.floor} · ${ACTS[s.act-1].name.split('—')[0].trim()}${s.loop?` · Loop ${s.loop+1}`:''}`,570,29,17,'#e2e8f0','left');
  drawIcon(ctx,'deck',806,28,13,'#fde68a');
  text(ctx,`Deck ${s.deck.length}`,828,29,18,'#e2e8f0','left');
  s.relics.slice(0,10).forEach((id,i)=>drawRelicArt(ctx,id,922+i*33,28,16));
  if(s.relics.length>10)text(ctx,`+${s.relics.length-10}`,1274,29,14,'#fde68a','right');}
function footer(ctx,msg){ctx.fillStyle='rgba(4,10,6,0.72)';ctx.fillRect(0,696,1280,24);
  text(ctx,msg,640,708,13,'rgba(226,232,240,0.92)','center',600);}
function drawTitle(ctx,s,ui){
  drawScene(ctx,0);ctx.fillStyle='rgba(4,10,6,0.35)';ctx.fillRect(0,0,1280,720);
  text(ctx,'SEASONFALL',640,88,98,'#f7fee7','center',900);
  text(ctx,'every shuffle ages your deck — cards ripen, peak in AUTUMN, then ROT',640,148,27,'#fde68a');
  SEASONS.forEach((season,i)=>{const cx=640+(i-2)*150;
    seasonBadgeArt(ctx,i,cx,212,34);
    text(ctx,season.name,cx,263,16,season.color);
    text(ctx,season.word,cx,285,13,'#e2e8f0','center',600);
    if(i<4)text(ctx,'→',cx+75,212,34,'#facc15');});
  panel(ctx,110,308,1060,46,'rgba(54,83,20,0.92)','#a3e635');
  text(ctx,'132 cards · 48 enemies · 36 relics · 30 events · 3 acts · 78 map nodes · 6 difficulties · 4 modes',640,332,20,'#ecfccb');
  MODES.forEach((m,i)=>{const b=btn(70+i*295,370,280,62,`mode:${m.id}`,'',{num:i+1});
    drawButton(ctx,{...b,label:''},ui,ui.mode===m.id?'#4d7c0f':'#1a2e05',ui.mode===m.id?'#fde68a':'#65a30d');
    text(ctx,m.name,b.x+140,b.y+20,19,'#ffffff');
    text(ctx,m.desc,b.x+140,b.y+44,13,'#d9f99d','center',600);});
  DIFFICULTIES.forEach((d,i)=>{const b=btn(70+i*192,446,180,52,`diff:${i}`,'',{});
    drawButton(ctx,{...b,label:''},ui,ui.diff===i?'#7c2d12':'#1a2e05',ui.diff===i?'#fdba74':'#65a30d');
    text(ctx,d.name,b.x+90,b.y+17,15,'#ffffff');
    text(ctx,d.desc,b.x+90,b.y+38,11,'#fed7aa','center',600);});
  drawButton(ctx,btn(490,516,300,72,'start','▶  START RUN',{primary:true}),ui,'#65a30d','#bef264',30);
  text(ctx,'HOW: play cards with Energy · click an enemy to target it · time shuffles so your best cards hit AUTUMN — never let them ROT',640,620,16,'#e2e8f0','center',600);
  if(ui.best){drawIcon(ctx,'trophy',470,650,13,'#facc15');
    text(ctx,`Best: ${ui.best.score} pts · floor ${ui.best.floor}${ui.best.win?' · VICTORY':''} · ${ui.best.rank}`,492,651,16,'#fde68a','left');}
  footer(ctx,'Keys: 1-4 mode · arrows choose · Enter/Space start · in game: 1-9 play cards, T target, Space end turn, Esc deck view');}
function drawRelicChoice(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);
  text(ctx,'CHOOSE YOUR STARTING RELIC',640,118,40,'#f7fee7','center',900);
  text(ctx,'then climb 3 acts — every shuffle ages your whole deck one season',640,158,19,'#fde68a');
  s.relicChoices.forEach((id,i)=>{const r=relicDef(id),x=190+i*315;
    const b=btn(x,202,290,332,`relic:${id}`,'',{num:i+1,primary:i===0});
    panel(ctx,x,202,290,332,'rgba(24,20,16,0.94)','#f59e0b');focusRing(ctx,b,ui);
    drawRelicArt(ctx,id,x+145,298,56);
    text(ctx,r.name,x+145,390,25,'#ffffff');
    wrap(ctx,r.desc,x+145,438,250,17,'#fde68a',23);
    numBadge(ctx,i+1,x+24,226,14);});
  seasonWheel(ctx,s,640,604,0.9);
  footer(ctx,'Keys: 1-3 choose relic · arrows + Enter');}
const NODE_STYLE={battle:['sword','Battle','#ef4444'],elite:['star','ELITE','#f59e0b'],
  boss:['crown','BOSS','#e879f9'],shop:['shop','Shop','#38bdf8'],
  rest:['fire','Rest','#4ade80'],event:['question','Event','#c084fc']};
function nodePos(s,n){const w=s.map.widths[n.row];
  return{x:150+(w===1?340:(n.col/(w-1))*680),y:648-n.row*68};}
function drawMap(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);
  text(ctx,ACTS[s.act-1].name.toUpperCase(),490,80,32,'#ffffff','center',900);
  text(ctx,'choose your path — elites & bosses drop relics',490,106,16,'#fde68a','center',600);
  const reach=reachableNodes(s);
  for(const n of s.map.nodes){const p=nodePos(s,n);
    for(const eid of n.edges){const q=nodePos(s,s.map.nodes[eid]);
      const traveled=n.visited&&s.map.nodes[eid].visited;
      ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);
      ctx.strokeStyle=traveled?'#facc15':'rgba(226,232,240,0.4)';
      ctx.lineWidth=traveled?5:2;ctx.setLineDash(traveled?[]:[6,6]);ctx.stroke();ctx.setLineDash([]);}}
  let num=0;
  for(const n of s.map.nodes){const p=nodePos(s,n),[icon,label,color]=NODE_STYLE[n.type];
    const isReach=reach.includes(n.id);
    if(isReach){ctx.beginPath();ctx.arc(p.x,p.y,35+Math.sin(Date.now()/300)*3,0,7);
      ctx.strokeStyle='#facc15';ctx.lineWidth=3;ctx.stroke();
      btn(p.x-33,p.y-33,66,66,`node:${n.id}`,label,{num:++num,primary:num===1});}
    const g=ctx.createRadialGradient(p.x-10,p.y-12,4,p.x,p.y,36);
    g.addColorStop(0,n.visited?'#4d7c0f':'#1f2937');g.addColorStop(1,n.visited?'#365314':'#0b1120');
    ctx.beginPath();ctx.arc(p.x,p.y,n.type==='boss'?34:26,0,7);
    ctx.fillStyle=g;ctx.fill();
    ctx.strokeStyle=n.id===s.nodeId?'#facc15':color;ctx.lineWidth=n.id===s.nodeId?5:3;ctx.stroke();
    if(n.visited&&n.id!==s.nodeId)drawIcon(ctx,'check',p.x,p.y,15,'#bef264');
    else drawIcon(ctx,icon,p.x,p.y,n.type==='boss'?19:15,color);
    if(n.type!=='battle'||isReach){
      const ly=n.type==='boss'?p.y-45:p.y+37;
      rr(ctx,p.x-27,ly-9,54,17,8);ctx.fillStyle='rgba(4,10,6,0.66)';ctx.fill();
      text(ctx,label,p.x,ly,11,isReach?'#fde68a':'#e2e8f0');}
    if(isReach)numBadge(ctx,num,p.x-26,p.y-26,12);}
  panel(ctx,955,90,300,560);
  text(ctx,'YOUR DECK SEASONS',1105,122,18,'#bef264');
  const counts=deckSeasonCounts(s),max=Math.max(1,...counts);
  SEASONS.forEach((season,i)=>{const y=158+i*44;
    drawSeasonIcon(ctx,i,992,y,13);
    text(ctx,season.name,1014,y,14,season.color,'left');
    rr(ctx,1100,y-10,110*(counts[i]/max),20,6);ctx.fillStyle=season.color;ctx.fill();
    text(ctx,String(counts[i]),1225,y,16,'#ffffff');});
  text(ctx,'RELICS',1105,400,18,'#fde68a');
  if(!s.relics.length)text(ctx,'none yet — beat an elite!',1105,432,15,'#cbd5e1','center',600);
  s.relics.slice(0,6).forEach((id,i)=>{drawRelicArt(ctx,id,992,432+i*30,13);
    text(ctx,relicDef(id).name,1016,432+i*30,15,'#fde68a','left',600);});
  if(s.relics.length>6)text(ctx,`+${s.relics.length-6} more relics`,1105,612,14,'#fde68a');
  wrap(ctx,'Tip: rest & winning rewind your deck one season. Shops remove Rot.',1105,s.relics.length>6?638:625,270,14,'#a7f3d0',19);
  footer(ctx,'Keys: 1-4 pick glowing node · arrows + Enter · Esc deck view');}
// enemy slot layouts by count (main enemy centered in 3-enemy fights)
const SLOTS={1:[{x:920,y:276,s:1.1}],2:[{x:778,y:288,s:0.92},{x:1052,y:264,s:0.92}],
  3:[{x:656,y:300,s:0.76},{x:892,y:262,s:0.85},{x:1124,y:300,s:0.76}]};
const INTENT_ICON={a:'sword',b:'shield',u:'str',r:'skull',w:'weak',v:'vuln',p:'flask',h:'heart'};
const INTENT_COLOR={a:'#f87171',b:'#7dd3fc',u:'#fb923c',r:'#a3a380',w:'#c4b5fd',v:'#fda4af',p:'#a3e635',h:'#4ade80'};
function statusChips(ctx,list,cx,y){list=list.filter(Boolean);if(!list.length)return;
  const widths=list.map(([,label])=>30+label.length*8.6);
  let x=cx-(widths.reduce((a,b2)=>a+b2,0)+(list.length-1)*6)/2;
  list.forEach(([icon,label,color],i)=>{
    rr(ctx,x,y-13,widths[i],26,8);ctx.fillStyle='rgba(0,0,0,0.72)';ctx.fill();
    ctx.strokeStyle=color;ctx.lineWidth=1.6;ctx.stroke();
    drawIcon(ctx,icon,x+15,y,9.5,color);
    text(ctx,label,x+27,y+0.5,13.5,'#ffffff','left');x+=widths[i]+6;});}
function foeChips(e){return[e.str?['str',`STR ${e.str}`,'#fb923c']:null,
  e.weak?['weak',`Weak ${e.weak}`,'#c4b5fd']:null,e.vuln?['vuln',`Vuln ${e.vuln}`,'#fda4af']:null,
  e.poison?['flask',`Poison ${e.poison}`,'#a3e635']:null].filter(Boolean);}
function drawBattle(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);
  const b=s.battle,slots=SLOTS[b.enemies.length];
  seasonWheel(ctx,s,332,108,0.72);
  drawHero(ctx,212,320,1.0);
  text(ctx,'YOU · the Gardener',250,454,16,'#bef264');
  statusChips(ctx,[b.block?['shield',`Block ${b.block}`,'#7dd3fc']:null,...foeChips(b)],228,420);
  panel(ctx,348,176,296,88,'rgba(0,0,0,0.55)','#365314');
  s.log.slice(-3).forEach((line,i)=>wrap(ctx,line,496,198+i*26,278,13.5,i===2?'#ecfccb':'#94a3b8',16));
  text(ctx,`TURN ${b.turn}`,496,282,17,'#fde68a');
  wrap(ctx,ui.compostMode?'COMPOST: click a card — exhaust it, +1 Energy, returns as Spring'
    :b.enemies.length>1?'Click enemy to target · AoE hits ALL · AUTUMN bonus'
      :'AUTUMN cards = bonus · FORCE SHUFFLE ripens all · compost ROT',456,330,250,13.5,'#a7f3d0',18);
  b.enemies.forEach((e,i)=>{const slot=slots[i];
    const scale=slot.s*(e.def.tier==='boss'?1.14:e.def.tier==='elite'?1.06:1);
    const dead=e.hp<=0;
    drawEnemyArt(ctx,e.def,slot.x,slot.y,scale,{dead,now:Date.now()});
    if(!dead){const pw=b.enemies.length===1?196:158,ph=b.enemies.length===1?58:48;
      const px=Math.min(Math.max(slot.x-pw/2,420),1280-pw-8);
      const py=Math.max(66,slot.y-168*scale-ph-6);
      panel(ctx,px,py,pw,ph,'rgba(69,10,10,0.94)',INTENT_COLOR[e.intent.kind]);
      drawIcon(ctx,INTENT_ICON[e.intent.kind],px+30,py+ph/2,ph*0.3,INTENT_COLOR[e.intent.kind]);
      text(ctx,'NEXT',px+56,py+13,10.5,'#fca5a5','left');
      text(ctx,intentText(e.intent,e.str),px+56,py+ph/2+9,b.enemies.length===1?27:23,'#ffffff','left');
      btn(slot.x-92*scale,slot.y-150*scale,184*scale,268*scale,`target:${i}`,e.def.name);
      if(ui.focusAction===`target:${i}`&&b.target!==i){
        ctx.beginPath();ctx.arc(slot.x,slot.y-10*scale,118*scale,0,7);
        ctx.strokeStyle='rgba(253,230,138,0.85)';ctx.lineWidth=3;
        ctx.setLineDash([10,8]);ctx.stroke();ctx.setLineDash([]);}
      if(b.target===i&&b.enemies.length>1){
        const rx=slot.x-104*scale,ry=slot.y-158*scale,rw=208*scale,rh=282*scale,cl=30;
        ctx.strokeStyle='#facc15';ctx.lineWidth=4.5;ctx.lineCap='round';
        for(const[cx2,cy2,dx,dy]of[[rx,ry,1,1],[rx+rw,ry,-1,1],[rx,ry+rh,1,-1],[rx+rw,ry+rh,-1,-1]]){
          ctx.beginPath();ctx.moveTo(cx2+dx*cl,cy2);ctx.lineTo(cx2,cy2);ctx.lineTo(cx2,cy2+dy*cl);ctx.stroke();}
        const tagX=px-94,tagY=py+ph/2-11;
        poly(ctx,[[tagX+84,tagY+4],[tagX+84,tagY+18],[tagX+94,tagY+11]],'#facc15');
        rr(ctx,tagX,tagY,84,22,7);ctx.fillStyle='#facc15';ctx.fill();
        text(ctx,'TARGET',tagX+42,tagY+12,13,'#422006');}}
    const plateY=slot.y+122*scale;
    const name=e.def.name+(e.def.tier!=='normal'?` · ${e.def.tier.toUpperCase()}`:'');
    let ns=b.enemies.length===1?21:16.5;ctx.font=`800 ${ns}px ${F}`;
    while(ctx.measureText(name).width>236&&ns>11){ns-=1;ctx.font=`800 ${ns}px ${F}`;}
    text(ctx,dead?`${e.def.name} — SLAIN`:name,slot.x,plateY,ns,dead?'#94a3b8':'#ffffff');
    const bw=b.enemies.length===1?280:212;
    rr(ctx,slot.x-bw/2,plateY+14,bw,24,8);ctx.fillStyle='#450a0a';ctx.fill();
    const frac=Math.max(0,e.hp/e.maxHp);
    if(frac>0.01){rr(ctx,slot.x-bw/2,plateY+14,bw*frac,24,8);ctx.fillStyle='#dc2626';ctx.fill();}
    drawIcon(ctx,'heart',slot.x-bw/2+17,plateY+26,9.5,'#fecaca');
    text(ctx,`${Math.max(0,e.hp)}/${e.maxHp}${e.block?`   Block ${e.block}`:''}`,slot.x+8,plateY+27,15.5,'#ffffff');
    statusChips(ctx,foeChips(e),slot.x,plateY+56);});
  const pile=(x,label,n,color)=>{rr(ctx,x,500,82,112,10);
    const g=ctx.createLinearGradient(x,500,x,612);
    g.addColorStop(0,'#292018');g.addColorStop(1,'#14100c');
    ctx.fillStyle=g;ctx.fill();ctx.strokeStyle=color;ctx.lineWidth=3;ctx.stroke();
    drawIcon(ctx,'deck',x+41,540,21,color);
    text(ctx,String(n),x+41,580,22,'#ffffff');text(ctx,label,x+41,626,11.5,color);};
  pile(28,'DRAW',b.draw.length,'#7dd3fc');pile(122,'DISCARD',b.discard.length,'#a3a380');
  ctx.beginPath();ctx.arc(116,442,34,0,7);
  const eg=ctx.createRadialGradient(104,430,4,116,442,36);
  eg.addColorStop(0,'#fef08a');eg.addColorStop(1,'#b45309');
  ctx.fillStyle=eg;ctx.fill();ctx.strokeStyle='#facc15';ctx.lineWidth=4;ctx.stroke();
  drawIcon(ctx,'bolt',100,442,15,'#713f12');
  text(ctx,String(b.energy),130,443,27,'#422006');
  const n=b.hand.length,cw=150,step=n>5?Math.min(158,760/n):158;
  const startX=600-((n-1)*step+cw)/2;
  b.hand.forEach((inst,i)=>{const card=CARDS[inst.cid];
    const playable=card.type!=='curse'&&inst.season<4&&b.energy>=card.cost;
    const hover=ui.hover&&ui.hover.x>=startX+i*step&&ui.hover.x<=startX+i*step+cw&&ui.hover.y>=470;
    const y=hover?462:486;
    drawCard(ctx,inst,startX+i*step,y,cw,214,{num:i+1,dim:!playable&&!ui.compostMode,selected:ui.compostMode});
    btn(startX+i*step,y,cw,214,`card:${i}`,card.name,{num:i+1});});
  drawButton(ctx,btn(1052,486,208,62,'endturn','END TURN',{primary:true}),ui,'#7c2d12','#fb923c',22);
  drawIcon(ctx,'shuffle',1232,517,13,'#fed7aa');
  const forceLimit=(hasRelic(s,'seasonwheel')?2:1)+(hasRelic(s,'secondwind')?1:0);
  const forceCost=hasRelic(s,'seasonwheel')?'FREE':'1 Energy';
  drawButton(ctx,btn(1052,556,208,52,'forceshuffle',
    `FORCE SHUFFLE ${b.forceUsed>=forceLimit?'(used)':`(${forceCost}${forceLimit>1?` · ${forceLimit-b.forceUsed} left`:''})`}`),
    ui,'#713f12','#facc15',15);
  drawButton(ctx,btn(1052,616,208,52,'compostmode',ui.compostMode?'PICK A CARD…':'COMPOST'),
    ui,ui.compostMode?'#4d7c0f':'#26261a','#a3e635',17);
  drawIcon(ctx,'compost',1082,642,13,'#bef264');
  const now=Date.now(); // pops: slot -1 player, -2 center, >=0 enemy
  b.pops=b.pops.filter((p)=>now-p.born<1400);
  for(const p of b.pops){const t=(now-p.born)/1400;
    const px=p.slot===-1?212:p.slot===-2?640:slots[p.slot].x;
    ctx.globalAlpha=Math.max(0,1-t*t);
    text(ctx,p.text,px,p.y-t*55,30,p.color,'center',900);ctx.globalAlpha=1;}
  footer(ctx,'Keys: 1-9 play card · T / click enemy to target · Space end turn · F force shuffle · C compost · Esc deck view');}
function seasonDistPanel(ctx,s,x,y,w,h=250){
  panel(ctx,x,y,w,h);text(ctx,'DECK SEASON MIX',x+w/2,y+24,17,'#bef264');
  const counts=deckSeasonCounts(s),max=Math.max(1,...counts),rowH=(h-55)/5;
  SEASONS.forEach((season,i)=>{const yy=y+52+i*rowH;
    drawSeasonIcon(ctx,i,x+24,yy,12);
    text(ctx,season.name,x+44,yy,14,season.color,'left');
    rr(ctx,x+128,yy-9,(w-175)*(counts[i]/max),18,5);ctx.fillStyle=season.color;ctx.fill();
    text(ctx,String(counts[i]),x+w-18,yy,15,'#ffffff');});}
function drawReward(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);const r=s.reward;
  drawIcon(ctx,'trophy',452,100,24,'#facc15');
  text(ctx,`VICTORY!  +${r.gold} gold`,486,101,38,'#fde68a','left',900);
  if(!r.relicDone){text(ctx,'CHOOSE A RELIC',640,142,22,'#ffffff');
    r.relics.forEach((id,i)=>{const rel=relicDef(id),x=240+i*275;
      const b=btn(x,162,255,150,`relicpick:${id}`,rel.name,{num:i+1,primary:i===0});
      panel(ctx,x,162,255,150,'rgba(24,20,16,0.94)','#f59e0b');focusRing(ctx,b,ui);
      drawRelicArt(ctx,id,x+44,208,30);
      text(ctx,rel.name,x+152,198,18,'#ffffff');
      wrap(ctx,rel.desc,x+128,256,235,14,'#fde68a',18);
      numBadge(ctx,i+1,x+20,182,12);});
    drawButton(ctx,btn(1085,162,150,52,'relicskip','Skip relic'),ui,'#26261a','#a3a380',16);
    text(ctx,'then pick a card below',640,340,16,'#cbd5e1','center',600);}
  else text(ctx,'CHOOSE A CARD FOR YOUR DECK — or skip / remove a card',640,142,21,'#ffffff');
  const cardY=r.relicDone?158:362,cardH=r.relicDone?330:238,cardW=r.relicDone?205:168;
  r.cards.forEach((offer,i)=>{const x=(r.relicDone?150:300)+i*(cardW+38);
    drawCard(ctx,{cid:offer.cid,season:offer.season,up:0},x,cardY,cardW,cardH,{num:r.relicDone?i+1:0,dim:!r.relicDone});
    if(r.relicDone)btn(x,cardY,cardW,cardH,`rewardcard:${i}`,CARDS[offer.cid].name,{num:i+1,primary:i===0});});
  seasonDistPanel(ctx,s,945,cardY,300,cardH);
  if(r.relicDone){
    drawButton(ctx,btn(350,512,230,56,'skipreward','Skip card'),ui,'#26261a','#a3a380',18);
    drawButton(ctx,btn(610,512,300,56,'removemode',r.removed?'Card removed':'Remove a deck card'),ui,'#450a0a','#f87171',18);
    wrap(ctx,'New cards start in Spring/Summer and ripen with every shuffle. A lean deck beats a fat one.',600,612,640,15,'#a7f3d0',20);
    text(ctx,`YOUR RELICS · ${s.relics.length}`,1095,516,15,'#fde68a');
    s.relics.slice(0,18).forEach((id,i)=>drawRelicArt(ctx,id,972+(i%6)*49,552+Math.floor(i/6)*52,20));}
  footer(ctx,'Keys: 1-3 choose · arrows + Enter · Esc deck view');}
function drawShop(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);
  drawIcon(ctx,'shop',452,100,26,'#38bdf8');
  text(ctx,'THE SEED SHOP',488,101,38,'#ffffff','left',900);
  drawIcon(ctx,'coin',578,138,13,'#facc15');
  text(ctx,`you have ${s.gold}`,598,139,19,'#fde68a','left');
  s.shop.cards.forEach((item,i)=>{const x=90+i*235;
    drawCard(ctx,{cid:item.cid,season:item.season,up:0},x,165,205,290,{num:i+1,dim:item.sold||s.gold<item.price});
    if(!item.sold){btn(x,165,205,290,`shopcard:${i}`,CARDS[item.cid].name,{num:i+1});
      drawIcon(ctx,'coin',x+72,482,13,'#facc15');}
    text(ctx,item.sold?'SOLD':String(item.price),x+(item.sold?102:92),483,22,item.sold?'#94a3b8':'#fde68a',item.sold?'center':'left');});
  panel(ctx,1045,165,205,290,'rgba(24,20,16,0.94)','#f59e0b');
  if(s.shop.relic){const rel=relicDef(s.shop.relic.id);
    drawRelicArt(ctx,rel.id,1147,228,40);
    wrap(ctx,rel.name,1147,292,185,19,'#ffffff',23);
    wrap(ctx,rel.desc,1147,352,180,14,'#fde68a',18);
    if(!s.shop.relic.sold)drawIcon(ctx,'coin',1112,482,13,'#facc15');
    text(ctx,s.shop.relic.sold?'SOLD':String(s.shop.relic.price),s.shop.relic.sold?1147:1132,483,22,'#fde68a',s.shop.relic.sold?'center':'left');
    if(!s.shop.relic.sold)btn(1045,165,205,290,'shoprelic',rel.name,{num:5});}
  else text(ctx,'No relics left',1147,300,17,'#cbd5e1');
  drawButton(ctx,btn(330,525,340,58,'shopremovemode',s.shop.removed?'Card removed':`Remove a card — ${s.shop.removePrice} gold`),ui,'#450a0a','#f87171',18);
  drawButton(ctx,btn(700,525,240,58,'leave','Leave shop →'),ui,'#365314','#a3e635',19);
  footer(ctx,'Keys: 1-5 buy · arrows + Enter · Esc deck view');}
function drawRest(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);
  drawIcon(ctx,'fire',500,115,28,'#fb923c');
  text(ctx,'CAMPFIRE',540,116,42,'#ffffff','left',900);
  text(ctx,'rest also rewinds your whole deck one season',640,158,18,'#fde68a','center',600);
  if(!s.rest.done){
    const heal=btn(240,220,360,240,'restheal','',{num:1,primary:true});
    panel(ctx,240,220,360,240,'rgba(20,83,45,0.92)','#4ade80');
    drawIcon(ctx,'heart',420,292,36,'#f87171');
    text(ctx,'REST & HEAL',420,355,27,'#ffffff');
    text(ctx,`heal ${Math.round(s.maxHp*0.35)} HP`,420,392,18,'#bbf7d0');
    const up=btn(680,220,360,240,'restupgrademode','',{num:2});
    panel(ctx,680,220,360,240,'rgba(124,45,18,0.92)','#fb923c');
    drawSeasonIcon(ctx,2,860,292,38);
    text(ctx,'UPGRADE A CARD',860,355,27,'#ffffff');
    wrap(ctx,'+50% value, never younger than Summer',860,395,320,17,'#fed7aa',22);
    for(const[b,n]of[[heal,1],[up,2]]){numBadge(ctx,n,b.x+24,b.y+24,14);focusRing(ctx,b,ui);}}
  else{panel(ctx,340,240,600,130);
    wrap(ctx,s.rest.result,640,290,560,20,'#ecfccb',27);
    drawButton(ctx,btn(520,420,240,62,'leave','Back to map →',{primary:true}),ui,'#365314','#a3e635',20);}
  seasonWheel(ctx,s,640,560,0.9);
  footer(ctx,'Keys: 1 heal · 2 upgrade · Enter confirm');}
function drawEvent(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);const ev=EVENTS[s.event.idx];
  panel(ctx,290,95,700,520,'rgba(30,20,45,0.94)','#c084fc');
  drawEventArt(ctx,ev,640,178,52);
  text(ctx,ev.name,640,258,34,'#ffffff','center',900);
  wrap(ctx,ev.text,640,300,620,19,'#e9d5ff',25);
  if(s.event.outcome===null)ev.choices.forEach((choice,i)=>{
    drawButton(ctx,btn(360,352+i*78,560,64,`event:${i}`,choice[0],{num:i+1,primary:i===0}),ui,'#3b0764','#c084fc',17);});
  else{wrap(ctx,s.event.outcome,640,404,620,21,'#fde68a',28);
    drawButton(ctx,btn(520,490,240,62,'leave','Continue →',{primary:true}),ui,'#365314','#a3e635',20);}
  footer(ctx,'Keys: 1-3 choose · arrows + Enter');}
function drawEnd(ctx,s,ui){
  drawScene(ctx,s.act-1);hud(ctx,s);const e=s.end,st=s.stats;
  drawIcon(ctx,e.win?'trophy':'skull',300,108,30,e.win?'#facc15':'#f87171');
  text(ctx,e.win?'VICTORY — THE CROWN IS YOURS':'THE GARDEN CLAIMS YOU',342,109,42,e.win?'#fde68a':'#f87171','left',900);
  text(ctx,`${e.rank}   ·   ${e.score} pts${ui.newBest?'   ·   NEW BEST!':''}`,640,152,24,'#ffffff');
  const stats=[['mountain','Floor',s.floor,'#a7f3d0'],['sword','Kills',st.kills,'#fca5a5'],
    ['star','Elites',st.elites,'#fcd34d'],['crown','Bosses',st.bosses,'#e879f9'],
    ['leaf','Autumn plays',st.autumnPlayed,'#fdba74'],['shuffle','Shuffles',st.shuffles,'#fde68a'],
    ['deck','Cards played',st.cardsPlayed,'#e2e8f0'],['compost','Rot composted',st.rotComposted,'#a3e635'],
    ['coin','Gold earned',st.goldEarned,'#facc15'],['heart','HP left',Math.max(0,s.hp),'#f87171'],
    ['bolt','Damage dealt',st.damageDealt,'#fde047'],['question','Events',st.events,'#c084fc']];
  stats.forEach(([icon,label,val,color],i)=>{
    const x=70+(i%6)*198,y=205+Math.floor(i/6)*78;
    panel(ctx,x,y,185,64,'rgba(0,0,0,0.6)','#365314');
    drawIcon(ctx,icon,x+30,y+32,15,color);
    text(ctx,label,x+108,y+18,13.5,'#a7f3d0','center',600);
    text(ctx,String(val),x+108,y+44,24,'#ffffff');});
  panel(ctx,120,385,640,185);
  text(ctx,e.win?'YOUR DECK AT THE END':'WHY YOU LOST',440,412,19,e.win?'#bef264':'#fca5a5');
  if(e.win){wrap(ctx,`You surfed the seasons through ${s.floor} floors with a ${e.deckSize}-card deck and ${s.relics.length} relics. `
      +`Autumn carried you ${st.autumnPlayed} times. The garden blooms again — try ENDLESS or a harder difficulty.`,440,468,600,17,'#ecfccb',24);
    s.relics.slice(0,14).forEach((id,i)=>drawRelicArt(ctx,id,190+i*40,540,17));}
  else e.why.slice(0,4).forEach((line,i)=>wrap(ctx,line,150,448+i*32,590,15,'#fecaca',19,'left'));
  seasonDistPanel(ctx,s,800,385,360,200);
  s.deck.slice().sort((a,b)=>b.season-a.season).slice(0,30).forEach((inst,i)=>{
    const sv=CARDS[inst.cid].type==='curse'?4:inst.season;
    rr(ctx,70+i*38,574,33,22,4);ctx.fillStyle=SEASONS[sv].color;ctx.fill();
    text(ctx,sv===4?'X':String(CARDS[inst.cid].cost),86+i*38,585,12,'#111827');});
  drawButton(ctx,btn(240,600,260,62,'again','PLAY AGAIN',{num:1,primary:true}),ui,'#65a30d','#bef264',21);
  drawIcon(ctx,'shuffle',272,631,13,'#ecfccb');
  if(e.win)drawButton(ctx,btn(530,600,300,62,'endless','ENDLESS — KEEP GOING',{num:2}),ui,'#7c2d12','#fb923c',19);
  drawButton(ctx,btn(e.win?860:530,600,200,62,'title','Title',{num:e.win?3:2}),ui,'#26261a','#a3a380',19);
  if(ui.best){drawIcon(ctx,'trophy',492,685,12,'#facc15');
    text(ctx,`Best: ${ui.best.score} pts · floor ${ui.best.floor} · ${ui.best.rank}`,512,686,15,'#fde68a','left');}
  footer(ctx,'Keys: 1 play again · Enter confirm');}
function drawDeckOverlay(ctx,s,ui){
  ctx.fillStyle='rgba(0,0,0,0.86)';ctx.fillRect(0,0,1280,720);
  const titles={remove:'REMOVE WHICH CARD? (forever)',shopremove:'REMOVE WHICH CARD? (forever)',
    upgrade:'UPGRADE WHICH CARD? (+50%, min Summer)',view:`YOUR DECK — ${s.deck.length} cards`};
  drawIcon(ctx,'deck',430,52,17,'#fde68a');
  text(ctx,titles[ui.deckMode]||titles.view,456,53,30,'#ffffff','left',900);
  const sorted=s.deck.slice().sort((a,b)=>b.season-a.season);
  sorted.slice(0,24).forEach((inst,i)=>{
    const x=55+(i%8)*152,y=85+Math.floor(i/8)*208;
    drawCard(ctx,inst,x,y,140,196,{num:ui.deckMode!=='view'&&i<9?i+1:0});
    if(ui.deckMode!=='view')btn(x,y,140,196,`deckpick:${inst.uid}`,CARDS[inst.cid].name,{num:i<9?i+1:0});});
  if(sorted.length>24)text(ctx,`…and ${sorted.length-24} more (oldest seasons shown first)`,640,690,15,'#cbd5e1');
  drawButton(ctx,btn(1090,24,150,48,'closedeck','Close (Esc)'),ui,'#450a0a','#f87171',16);}
export function draw(ctx,s,ui){
  B=[];
  if(!s||ui.screen==='title')drawTitle(ctx,s,ui);
  else if(s.screen==='relic')drawRelicChoice(ctx,s,ui);
  else if(s.screen==='map')drawMap(ctx,s,ui);
  else if(s.screen==='battle')drawBattle(ctx,s,ui);
  else if(s.screen==='reward')drawReward(ctx,s,ui);
  else if(s.screen==='shop')drawShop(ctx,s,ui);
  else if(s.screen==='rest')drawRest(ctx,s,ui);
  else if(s.screen==='event')drawEvent(ctx,s,ui);
  else if(s.screen==='end')drawEnd(ctx,s,ui);
  if(s&&ui.deckMode)drawDeckOverlay(ctx,s,ui);
  return B;}
