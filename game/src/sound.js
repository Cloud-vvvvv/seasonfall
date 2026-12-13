// Synthesized WebAudio sfx — no assets, silent until first gesture.
let ctx=null,muted=false;
export function setMuted(m){muted=m;}
export function isMuted(){return muted;}
function tone(freq,dur,type='sine',vol=0.12,slide=0){if(muted)return;
  try{ctx=ctx||new(window.AudioContext||window.webkitAudioContext)();
    if(ctx.state==='suspended')ctx.resume();
    const o=ctx.createOscillator(),g=ctx.createGain(),t=ctx.currentTime;
    o.type=type;o.frequency.setValueAtTime(freq,t);
    if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,freq+slide),t+dur);
    g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(0.001,t+dur);
    o.connect(g).connect(ctx.destination);o.start(t);o.stop(t+dur);
  }catch{/* audio is decoration */}}
const later=(fn,ms)=>setTimeout(fn,ms);
export const sfx={
  click:()=>tone(620,0.07,'triangle',0.08),
  play:()=>tone(440,0.12,'triangle',0.12,220),
  hit:()=>tone(160,0.16,'sawtooth',0.14,-90),
  autumn:()=>{tone(660,0.14,'triangle',0.13);later(()=>tone(990,0.2,'triangle',0.13),70);},
  block:()=>tone(240,0.12,'square',0.07),
  hurt:()=>tone(110,0.22,'sawtooth',0.15,-50),
  shuffle:()=>{tone(330,0.1,'triangle',0.1,330);later(()=>tone(495,0.12,'triangle',0.1,330),80);},
  coin:()=>{tone(880,0.09,'square',0.06);later(()=>tone(1320,0.14,'square',0.06),60);},
  win:()=>[523,659,784,1046].forEach((f,i)=>later(()=>tone(f,0.3,'triangle',0.13),i*130)),
  lose:()=>[392,330,262,196].forEach((f,i)=>later(()=>tone(f,0.32,'triangle',0.12),i*160))};
