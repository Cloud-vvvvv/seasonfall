// SEASONFALL entry: letterboxed 1280x720 canvas, mouse + keyboard.
import * as E from './engine.js';
import {draw} from './render.js';
import {makeShot,WINDOW_SHOTS} from './shots.js';
import {dailySeed} from './rng.js';
import {sfx,setMuted,isMuted} from './sound.js';
const canvas=document.getElementById('game'),ctx=canvas.getContext('2d');
const status=document.getElementById('status');
const params=new URLSearchParams(location.search);
function loadBest(){try{return JSON.parse(localStorage.getItem('seasonfall-best'));}catch{return null;}}
const ui={screen:'title',mode:'standard',diff:1,best:loadBest(),newBest:false,
  hover:null,focusAction:null,compostMode:false,deckMode:null};
let state=null,buttons=[],savedEnd=null;
const shotName=params.get('shot')||WINDOW_SHOTS[params.get('window')];
if(shotName){state=makeShot(shotName);ui.screen='game';}
function fit(){const scale=Math.min(innerWidth/1280,innerHeight/720);
  canvas.style.width=`${Math.floor(1280*scale)}px`;canvas.style.height=`${Math.floor(720*scale)}px`;}
addEventListener('resize',fit);fit();
function startRun(){
  const seed=ui.mode==='daily'?dailySeed():`seasonfall-${Date.now()}-${Math.random()}`;
  state=E.newRun({seed,mode:ui.mode,diff:ui.diff});
  ui.screen='game';ui.compostMode=false;ui.deckMode=null;ui.newBest=false;savedEnd=null;
  status.textContent='Run started. Choose a starting relic with keys 1 to 3.';}
function afterAction(){if(!state)return;
  for(const fx of state.fx.splice(0))if(sfx[fx])sfx[fx]();
  if(state.screen==='end'&&savedEnd!==state.end){savedEnd=state.end;
    const record={score:state.end.score,floor:state.floor,win:state.end.win,rank:state.end.rank};
    if(!ui.best||record.score>ui.best.score){ui.best=record;ui.newBest=true;
      try{localStorage.setItem('seasonfall-best',JSON.stringify(record));}catch{}}
    status.textContent=state.end.win?`Victory. ${state.end.rank}, ${state.end.score} points.`
      :`Defeat on floor ${state.floor}. ${state.end.score} points.`;}
  const primary=buttons.find((b)=>b.primary);
  if(!buttons.some((b)=>b.action===ui.focusAction))ui.focusAction=primary?primary.action:null;}
function dispatch(action){if(!action)return;
  const[kind,arg]=action.split(':');sfx.click();
  if(kind==='mode')ui.mode=arg;
  else if(kind==='diff')ui.diff=Number(arg);
  else if(kind==='start'||kind==='again')startRun();
  else if(kind==='title'){ui.screen='title';state=null;}
  else if(!state)return;
  else if(kind==='relic')E.chooseRelic(state,arg);
  else if(kind==='node')E.enterNode(state,Number(arg));
  else if(kind==='target')E.setTarget(state,Number(arg));
  else if(kind==='card'){
    if(ui.compostMode){E.compost(state,Number(arg));ui.compostMode=false;}
    else E.playCard(state,Number(arg));}
  else if(kind==='endturn')E.endTurn(state);
  else if(kind==='forceshuffle')E.forceShuffle(state);
  else if(kind==='compostmode')ui.compostMode=!ui.compostMode;
  else if(kind==='relicpick')E.rewardPickRelic(state,arg);
  else if(kind==='relicskip')E.rewardPickRelic(state,null);
  else if(kind==='rewardcard')E.rewardPick(state,Number(arg));
  else if(kind==='skipreward')E.rewardPick(state,null);
  else if(kind==='removemode')ui.deckMode='remove';
  else if(kind==='shopcard')E.shopBuyCard(state,Number(arg));
  else if(kind==='shoprelic')E.shopBuyRelic(state);
  else if(kind==='shopremovemode')ui.deckMode='shopremove';
  else if(kind==='restheal')E.restHeal(state);
  else if(kind==='restupgrademode')ui.deckMode='upgrade';
  else if(kind==='event')E.eventChoose(state,Number(arg));
  else if(kind==='endless'){E.continueEndless(state);savedEnd=null;}
  else if(kind==='leave'){
    if(state.screen==='shop')E.leaveShop(state);
    else if(state.screen==='rest')E.leaveRest(state);
    else if(state.screen==='event')E.leaveEvent(state);}
  else if(kind==='deckpick'){const uid=Number(arg);
    if(ui.deckMode==='remove')E.rewardRemove(state,uid);
    else if(ui.deckMode==='shopremove')E.shopRemove(state,uid);
    else if(ui.deckMode==='upgrade')E.restUpgrade(state,uid);
    ui.deckMode=null;}
  else if(kind==='closedeck')ui.deckMode=null;
  buttons=draw(ctx,state,ui); // refresh buttons even if rAF is throttled
  afterAction();}
function toGameCoords(event){const rect=canvas.getBoundingClientRect();
  return{x:(event.clientX-rect.left)*1280/rect.width,y:(event.clientY-rect.top)*720/rect.height};}
canvas.addEventListener('pointermove',(e)=>{ui.hover=toGameCoords(e);});
canvas.addEventListener('pointerdown',(e)=>{const p=toGameCoords(e);
  const hit=[...buttons].reverse().find((b)=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h);
  if(hit){ui.focusAction=hit.action;dispatch(hit.action);}});
addEventListener('keydown',(e)=>{const key=e.key;
  if(key==='Escape'){
    if(ui.deckMode)ui.deckMode=null;
    else if(state&&ui.screen==='game')ui.deckMode='view';
    e.preventDefault();return;}
  if(key==='m'||key==='M'){setMuted(!isMuted());return;}
  if(/^[1-9]$/.test(key)){
    const hit=buttons.find((b)=>b.num===Number(key));
    if(hit){ui.focusAction=hit.action;dispatch(hit.action);}
    return;}
  if(key===' '||key==='Enter'){e.preventDefault();
    const target=buttons.find((b)=>b.action==='endturn')
      ||buttons.find((b)=>b.action===ui.focusAction)||buttons.find((b)=>b.primary);
    if(target)dispatch(target.action);return;}
  if(['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].includes(key)){
    e.preventDefault();if(!buttons.length)return;
    const idx=Math.max(0,buttons.findIndex((b)=>b.action===ui.focusAction));
    const delta=(key==='ArrowRight'||key==='ArrowDown')?1:-1;
    ui.focusAction=buttons[(idx+delta+buttons.length)%buttons.length].action;return;}
  if((key==='f'||key==='F')&&state?.screen==='battle')dispatch('forceshuffle');
  if((key==='c'||key==='C')&&state?.screen==='battle')dispatch('compostmode');
  if((key==='t'||key==='T')&&state?.screen==='battle')E.cycleTarget(state);});
function frame(){buttons=draw(ctx,state,ui);afterAction();requestAnimationFrame(frame);}
requestAnimationFrame(frame);
window.__seasonfall={get state(){return state;},get ui(){return ui;},buttons:()=>buttons,dispatch,
  summary:()=>state?{screen:state.screen,hp:state.hp,gold:state.gold,floor:state.floor,act:state.act,
    deck:state.deck.length,relics:state.relics.length,hand:state.battle?state.battle.hand.length:0,
    enemies:state.battle?state.battle.enemies.map((e)=>e.hp):[],
    target:state.battle?state.battle.target:null,
    enemyHp:state.battle?state.battle.enemies[state.battle.target]?.hp??null:null}:{screen:'title'}};
