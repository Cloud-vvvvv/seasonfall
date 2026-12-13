// SEASONFALL art — illustrated in code: seasonal scenes, hero, 30 enemy body plans, card vignettes, icons. No emoji/assets.
import { ACTS, SEASONS } from './data.js';
const rgb=(hex)=>[1,3,5].map((i)=>parseInt(hex.slice(i,i+2),16));
export function mix(a,b,t){const A=rgb(a),B=rgb(b);
  return `rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')})`;}
export const shade=(hex,f)=>mix(hex,f<1?'#000000':'#ffffff',Math.abs(f-1));
export const alpha=(hex,a)=>{const [r,g,b]=rgb(hex);return `rgba(${r},${g},${b},${a})`;};
export const hash=(n)=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x);};
const TAU=Math.PI*2;
function circ(ctx,x,y,r,fill){ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  if(fill){ctx.fillStyle=fill;ctx.fill();}}
function ell(ctx,x,y,rx,ry,fill,rot=0){ctx.beginPath();ctx.ellipse(x,y,rx,ry,rot,0,TAU);
  if(fill){ctx.fillStyle=fill;ctx.fill();}}
function poly(ctx,pts,fill,stroke,lw=2){ctx.beginPath();
  pts.forEach(([x,y],i)=>(i?ctx.lineTo(x,y):ctx.moveTo(x,y)));ctx.closePath();
  if(fill){ctx.fillStyle=fill;ctx.fill();}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke();}}
function line(ctx,pts,stroke,lw=3){ctx.beginPath();
  pts.forEach(([x,y],i)=>(i?ctx.lineTo(x,y):ctx.moveTo(x,y)));
  ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineCap='round';ctx.lineJoin='round';ctx.stroke();}
function curve(ctx,p0,p1,p2,stroke,lw=3){ctx.beginPath();ctx.moveTo(p0[0],p0[1]);
  ctx.quadraticCurveTo(p1[0],p1[1],p2[0],p2[1]);
  ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.lineCap='round';ctx.stroke();}
function leafPath(ctx,L,W){ctx.beginPath();ctx.moveTo(0,-L);
  ctx.quadraticCurveTo(W,-L*0.35,0,L*0.55);ctx.quadraticCurveTo(-W,-L*0.35,0,-L);ctx.closePath();}
function leaf(ctx,x,y,L,W,rot,fill,vein){ctx.save();ctx.translate(x,y);ctx.rotate(rot);
  leafPath(ctx,L,W);ctx.fillStyle=fill;ctx.fill();
  if(vein)line(ctx,[[0,-L*0.85],[0,L*0.45]],vein,Math.max(1.5,L*0.05));ctx.restore();}
function bodyGrad(ctx,color,x,y,r){
  const g=ctx.createRadialGradient(x-r*0.4,y-r*0.45,r*0.15,x,y,r*1.25);
  g.addColorStop(0,shade(color,1.45));g.addColorStop(0.55,color);g.addColorStop(1,shade(color,0.55));
  return g;}
function outline(ctx,lw=4){ctx.strokeStyle='rgba(8,12,8,0.65)';ctx.lineWidth=lw;ctx.stroke();}
function shadow(ctx,x,y,rx){ell(ctx,x,y,rx,rx*0.16,'rgba(0,0,0,0.45)');}
function angryEyes(ctx,x,y,gap,r,glow='#f87171'){for(const d of[-1,1]){
  ell(ctx,x+d*gap,y,r,r*1.15,'#fff7ed');circ(ctx,x+d*gap-r*0.25,y+r*0.1,r*0.48,glow);
  circ(ctx,x+d*gap-r*0.25,y+r*0.1,r*0.22,'#1c0a0a');
  line(ctx,[[x+d*(gap+r*1.5),y-r*1.9],[x+d*(gap-r*0.7),y-r*1.05]],'#14100c',r*0.55);}}
function speckles(ctx,seed,x,y,rx,ry,n,color,rMax=5){for(let i=0;i<n;i++){
  const a=hash(seed+i*3)*TAU,d=Math.sqrt(hash(seed+i*3+1));
  circ(ctx,x+Math.cos(a)*rx*d,y+Math.sin(a)*ry*d,1.5+hash(seed+i*3+2)*rMax,color);}}
function rr2(ctx,x,y,w,h,r,fill){ctx.beginPath();ctx.roundRect(x,y,w,h,r);
  if(fill){ctx.fillStyle=fill;ctx.fill();}}
// seasonal scene backgrounds, layered depth
function tree(ctx,x,y,h,color,kind,seed){ctx.fillStyle=color;
  if(kind==='pine'){for(let i=0;i<3;i++){const w=h*(0.42-i*0.1),yy=y-h*(0.32+i*0.26);
      poly(ctx,[[x,yy-h*0.42],[x-w/2,yy],[x+w/2,yy]],color);}
    ctx.fillRect(x-h*0.03,y-h*0.1,h*0.06,h*0.1);}
  else if(kind==='bare'){line(ctx,[[x,y],[x+h*0.04,y-h*0.55]],color,h*0.07);
    for(let i=0;i<5;i++){const a=-0.4-i*0.35,bx=x+h*0.04,by=y-h*(0.4+i*0.09);
      curve(ctx,[bx,by],[bx+Math.sin(a)*h*0.3,by-h*0.22],
        [bx+Math.sin(a)*h*0.48,by-h*(0.3+hash(seed+i)*0.2)],color,h*0.035);}}
  else{ctx.fillRect(x-h*0.035,y-h*0.45,h*0.07,h*0.45);
    for(let i=0;i<6;i++){const a=(i/6)*TAU,d=h*0.2;
      circ(ctx,x+Math.cos(a)*d,y-h*0.62+Math.sin(a)*d*0.7,h*(0.2+hash(seed+i)*0.09),color);}
    circ(ctx,x,y-h*0.66,h*0.26,color);}}
export function drawScene(ctx,actIdx,now=Date.now()){
  const act=ACTS[actIdx]||ACTS[0],sky=ctx.createLinearGradient(0,0,0,720);
  sky.addColorStop(0,act.sky[0]);sky.addColorStop(0.55,act.sky[1]);sky.addColorStop(1,act.sky[2]);
  ctx.fillStyle=sky;ctx.fillRect(0,0,1280,720);
  const cx=actIdx===1?1080:150,cy=actIdx===1?300:128,cr=actIdx===1?74:44;
  const halo=ctx.createRadialGradient(cx,cy,cr*0.4,cx,cy,cr*3.4);
  halo.addColorStop(0,alpha(act.glow,0.5));halo.addColorStop(1,alpha(act.glow,0));
  ctx.fillStyle=halo;ctx.fillRect(cx-cr*3.4,cy-cr*3.4,cr*6.8,cr*6.8);
  circ(ctx,cx,cy,cr,act.glow);
  if(actIdx===2){circ(ctx,cx-cr*0.42,cy-cr*0.3,cr*0.86,act.sky[0]);
    speckles(ctx,77,cx+cr*0.35,cy+cr*0.2,cr*0.4,cr*0.5,6,'rgba(120,130,180,0.5)',6);
    for(let i=0;i<90;i++){ctx.globalAlpha=0.35+hash(i*7)*0.65;
      circ(ctx,hash(i*7+1)*1280,hash(i*7+2)*330,hash(i*7+3)*1.8+0.6,'#e0e7ff');}
    ctx.globalAlpha=1;}
  ctx.beginPath();ctx.moveTo(0,470);
  for(let x=0;x<=1280;x+=64)ctx.lineTo(x,400-Math.abs(Math.sin(x*0.006+actIdx*2))*120-hash(x+actIdx)*26);
  ctx.lineTo(1280,720);ctx.lineTo(0,720);ctx.closePath();ctx.fillStyle=alpha(act.far,0.75);ctx.fill();
  if(actIdx===2){for(let i=0;i<7;i++){const x=90+i*185,h=130+hash(i*13)*130;
      poly(ctx,[[x,470-h],[x-34,480],[x+34,480]],alpha('#a5b4fc',0.35));}
    ctx.strokeStyle=alpha('#c7d2fe',0.4);ctx.lineWidth=16;
    ctx.beginPath();ctx.arc(640,470,190,Math.PI,TAU);ctx.stroke();}
  ctx.beginPath();ctx.moveTo(0,720);ctx.lineTo(0,520);
  for(let x=0;x<=1280;x+=80)ctx.lineTo(x,505-Math.abs(Math.sin(x*0.008+1.7+actIdx))*62);
  ctx.lineTo(1280,720);ctx.closePath();ctx.fillStyle=alpha(act.mid,0.8);ctx.fill();
  const kinds=actIdx===0?['oak','pine','oak']:actIdx===1?['bare','oak','bare']:['bare','pine','bare'];
  for(let i=0;i<17;i++){const x=26+i*76+hash(i*31+actIdx)*30;
    tree(ctx,x,545+hash(i*17)*26,92+hash(i*19)*70,shade(act.mid,0.62),kinds[i%3],i*7+actIdx);}
  const gnd=ctx.createLinearGradient(0,520,0,720);
  gnd.addColorStop(0,shade(act.ground,1.25));gnd.addColorStop(1,shade(act.ground,0.5));
  ctx.fillStyle=gnd;ctx.fillRect(0,528,1280,192);
  ell(ctx,640,612,560,86,alpha(act.glow,actIdx===1?0.1:0.13));
  for(let i=0;i<130;i++){
    const x=hash(i*41+actIdx*3)*1280,y=545+hash(i*43)*165,s=0.5+(y-545)/165;
    if(actIdx===0){line(ctx,[[x,y],[x-3*s,y-13*s]],alpha('#4ade80',0.7),2);
      line(ctx,[[x,y],[x+3*s,y-16*s]],alpha('#22c55e',0.7),2);
      if(i%6===0)circ(ctx,x,y-15*s,3.4*s,['#f9a8d4','#fde68a','#ffffff'][i%3]);}
    else if(actIdx===1){if(i%5<2)continue;
      line(ctx,[[x,y],[x+3*s,y-22*s]],alpha('#f59e0b',0.5),2.2);
      ell(ctx,x+4*s,y-25*s,3.4*s,7*s,alpha('#fbbf24',0.65),0.4);}
    else{circ(ctx,x,y,2.2*s,'rgba(224,231,255,0.8)');
      if(i%5===0)line(ctx,[[x,y],[x-5*s,y-12*s]],alpha('#bae6fd',0.8),2);}}
  const pColors=[['#f9a8d4','#bbf7d0'],['#fdba74','#facc15'],['#ffffff','#bae6fd']][actIdx];
  for(let i=0;i<46;i++){
    const speed=actIdx===1?-0.018:0.014;
    const x=((hash(i*53)*1280+now*speed*(0.5+hash(i)))%1280+1280)%1280;
    const y=((hash(i*59)*720+now*0.02*(0.4+hash(i*3)))%720+720)%720;
    ctx.globalAlpha=0.35+hash(i*61)*0.5;
    if(actIdx===2)circ(ctx,x,y,1.6+hash(i)*2.4,pColors[i%2]);
    else leaf(ctx,x,y,7+hash(i)*6,3.4,now/900+i,pColors[i%2]);}
  ctx.globalAlpha=1;
  const vg=ctx.createRadialGradient(640,360,420,640,360,880);
  vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,0.42)');
  ctx.fillStyle=vg;ctx.fillRect(0,0,1280,720);}
// drawn icons
export function drawSeasonIcon(ctx,season,x,y,r){
  if(season===0){line(ctx,[[x,y+r*0.85],[x,y-r*0.1]],'#4ade80',r*0.16);
    leaf(ctx,x-r*0.42,y-r*0.32,r*0.62,r*0.3,-0.8,'#4ade80','#166534');
    leaf(ctx,x+r*0.42,y-r*0.42,r*0.72,r*0.34,0.8,'#86efac','#166534');}
  else if(season===1){for(let i=0;i<8;i++){const a=(i/8)*TAU; // sun
      line(ctx,[[x+Math.cos(a)*r*0.62,y+Math.sin(a)*r*0.62],
        [x+Math.cos(a)*r*0.98,y+Math.sin(a)*r*0.98]],'#facc15',r*0.14);}
    circ(ctx,x,y,r*0.52,'#fde047');circ(ctx,x,y,r*0.52);
    ctx.strokeStyle='#a16207';ctx.lineWidth=r*0.08;ctx.stroke();}
  else if(season===2){leaf(ctx,x,y,r*0.95,r*0.52,0.5,'#fb923c','#9a3412');
    line(ctx,[[x-r*0.3,y+r*0.75],[x-r*0.55,y+r]],'#9a3412',r*0.12);}
  else if(season===3){for(let i=0;i<6;i++){const a=(i/6)*TAU;
      const ex=x+Math.cos(a)*r*0.95,ey=y+Math.sin(a)*r*0.95;
      line(ctx,[[x,y],[ex,ey]],'#bae6fd',r*0.13);
      for(const d of[-0.6,0.6]){const bx=x+Math.cos(a)*r*0.6,by=y+Math.sin(a)*r*0.6;
        line(ctx,[[bx,by],[bx+Math.cos(a+d)*r*0.34,by+Math.sin(a+d)*r*0.34]],'#bae6fd',r*0.1);}}
    circ(ctx,x,y,r*0.16,'#e0f2fe');}
  else{ell(ctx,x,y-r*0.12,r*0.66,r*0.6,'#d6d3c4');
    ctx.fillStyle='#d6d3c4';ctx.fillRect(x-r*0.36,y+r*0.3,r*0.72,r*0.42);
    circ(ctx,x-r*0.3,y-r*0.14,r*0.2,'#26261a');circ(ctx,x+r*0.3,y-r*0.14,r*0.2,'#26261a');
    poly(ctx,[[x,y+r*0.08],[x-r*0.13,y+r*0.34],[x+r*0.13,y+r*0.34]],'#26261a');
    for(let i=-1;i<=1;i++)line(ctx,[[x+i*r*0.24,y+r*0.42],[x+i*r*0.24,y+r*0.68]],'#26261a',r*0.07);}}
export function seasonBadgeArt(ctx,season,x,y,r){const s=SEASONS[season];
  circ(ctx,x,y,r,s.dark);ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  ctx.strokeStyle=s.color;ctx.lineWidth=Math.max(2,r*0.13);ctx.stroke();
  drawSeasonIcon(ctx,season,x,y,r*0.72);}
// motif icons in a 2r box at x,y
export function drawIcon(ctx,name,x,y,r,color='#f8fafc'){
  ctx.save();ctx.translate(x,y);
  const dk=shade(color.startsWith('#')?color:'#f8fafc',0.55);
  switch(name){
  case 'heart':ctx.beginPath();ctx.moveTo(0,r*0.85);
    ctx.bezierCurveTo(-r*1.25,-r*0.1,-r*0.62,-r*1.05,0,-r*0.38);
    ctx.bezierCurveTo(r*0.62,-r*1.05,r*1.25,-r*0.1,0,r*0.85);ctx.fillStyle=color;ctx.fill();
    ell(ctx,-r*0.36,-r*0.42,r*0.2,r*0.13,'rgba(255,255,255,0.55)',-0.6);break;
  case 'coin':circ(ctx,0,0,r*0.92,color);
    ctx.beginPath();ctx.arc(0,0,r*0.92,0,TAU);ctx.strokeStyle=dk;ctx.lineWidth=r*0.12;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,r*0.62,0,TAU);ctx.lineWidth=r*0.09;ctx.stroke();
    leaf(ctx,0,0,r*0.44,r*0.22,0.4,dk);break;
  case 'bolt':poly(ctx,[[r*0.28,-r],[-r*0.5,r*0.18],[-r*0.02,r*0.18],[-r*0.28,r],
    [r*0.55,-r*0.2],[r*0.05,-r*0.2]],color,dk,r*0.08);break;
  case 'shield':ctx.beginPath();ctx.moveTo(0,-r);
    ctx.quadraticCurveTo(r*0.85,-r*0.8,r*0.8,-r*0.2);
    ctx.quadraticCurveTo(r*0.75,r*0.55,0,r);ctx.quadraticCurveTo(-r*0.75,r*0.55,-r*0.8,-r*0.2);
    ctx.quadraticCurveTo(-r*0.85,-r*0.8,0,-r);ctx.fillStyle=color;ctx.fill();outline(ctx,r*0.1);
    leaf(ctx,0,0,r*0.5,r*0.26,0.3,'rgba(255,255,255,0.75)');break;
  case 'sword':ctx.rotate(0.7);
    poly(ctx,[[0,-r*1.05],[r*0.16,-r*0.55],[r*0.13,r*0.45],[-r*0.13,r*0.45],[-r*0.16,-r*0.55]],color,dk,r*0.07);
    ctx.fillStyle='#92400e';ctx.fillRect(-r*0.42,r*0.45,r*0.84,r*0.16);
    ctx.fillRect(-r*0.09,r*0.61,r*0.18,r*0.34);circ(ctx,0,r,r*0.14,'#f59e0b');break;
  case 'flask':ctx.beginPath();ctx.moveTo(-r*0.28,-r);ctx.lineTo(r*0.28,-r);ctx.lineTo(r*0.28,-r*0.35);
    ctx.quadraticCurveTo(r*0.95,r*0.25,r*0.72,r*0.78);ctx.quadraticCurveTo(r*0.55,r,0,r);
    ctx.quadraticCurveTo(-r*0.55,r,-r*0.72,r*0.78);
    ctx.quadraticCurveTo(-r*0.95,r*0.25,-r*0.28,-r*0.35);ctx.closePath();
    ctx.fillStyle=alpha('#a3e635',0.9);ctx.fill();outline(ctx,r*0.09);
    ctx.fillStyle='#365314';ctx.fillRect(-r*0.36,-r*1.08,r*0.72,r*0.2);
    circ(ctx,-r*0.25,r*0.45,r*0.16,'rgba(255,255,255,0.65)');
    circ(ctx,r*0.28,r*0.68,r*0.12,'rgba(255,255,255,0.65)');
    circ(ctx,r*0.05,r*0.15,r*0.1,'rgba(255,255,255,0.65)');break;
  case 'weak':for(let i=0;i<2;i++){const yy=-r*0.45+i*r*0.62;
      poly(ctx,[[-r*0.7,yy],[0,yy+r*0.55],[r*0.7,yy],[r*0.7,yy+r*0.3],[0,yy+r*0.85],[-r*0.7,yy+r*0.3]],color);}break;
  case 'vuln':for(const [rr,col] of[[0.95,color],[0.64,'#fff7ed'],[0.34,color]])circ(ctx,0,0,r*rr,col);
    line(ctx,[[r*0.95,-r*0.95],[r*0.12,-r*0.12]],'#e7e5e4',r*0.13);
    poly(ctx,[[r*0.95,-r*0.95],[r*0.55,-r*0.92],[r*0.92,-r*0.55]],'#facc15');break;
  case 'str':for(let i=0;i<2;i++){const yy=r*0.45-i*r*0.62;
      poly(ctx,[[-r*0.7,yy],[0,yy-r*0.55],[r*0.7,yy],[r*0.7,yy-r*0.3],[0,yy-r*0.85],[-r*0.7,yy-r*0.3]],color);}break;
  case 'deck':ctx.save();ctx.rotate(-0.18);ctx.fillStyle=dk;
    ctx.fillRect(-r*0.62,-r*0.85,r*1.1,r*1.6);ctx.restore();ctx.save();ctx.rotate(0.1);
    ctx.fillStyle=color;ctx.fillRect(-r*0.5,-r*0.85,r*1.1,r*1.6);
    ctx.strokeStyle=dk;ctx.lineWidth=r*0.08;ctx.strokeRect(-r*0.5,-r*0.85,r*1.1,r*1.6);
    leaf(ctx,r*0.05,0,r*0.42,r*0.22,0.4,dk);ctx.restore();break;
  case 'skull':drawSeasonIcon(ctx,4,0,0,r);break;
  case 'star':ctx.beginPath();
    for(let i=0;i<10;i++){const a=-Math.PI/2+(i/10)*TAU,d=i%2?r*0.45:r;
      const px=Math.cos(a)*d,py=Math.sin(a)*d;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
    ctx.closePath();ctx.fillStyle=color;ctx.fill();outline(ctx,r*0.08);break;
  case 'crown':poly(ctx,[[-r,r*0.7],[-r,-r*0.45],[-r*0.45,r*0.05],[0,-r*0.85],
      [r*0.45,r*0.05],[r,-r*0.45],[r,r*0.7]],color,dk,r*0.09);
    ctx.fillStyle=dk;ctx.fillRect(-r,r*0.7,r*2,r*0.24);
    circ(ctx,0,r*0.32,r*0.17,'#e879f9');circ(ctx,-r*0.55,r*0.36,r*0.12,'#38bdf8');
    circ(ctx,r*0.55,r*0.36,r*0.12,'#4ade80');break;
  case 'shop':for(let i=0;i<4;i++){ctx.fillStyle=i%2?'#f8fafc':color;ctx.beginPath();
      ctx.moveTo(-r+i*r*0.5,-r*0.55);ctx.lineTo(-r+(i+1)*r*0.5,-r*0.55);
      ctx.lineTo(-r+(i+1)*r*0.5,-r*0.05);
      ctx.arc(-r+(i+0.5)*r*0.5,-r*0.05,r*0.25,0,Math.PI);ctx.closePath();ctx.fill();}
    ctx.fillStyle='#78350f';ctx.fillRect(-r*0.8,r*0.15,r*1.6,r*0.8);
    ctx.fillStyle='#fde68a';ctx.fillRect(-r*0.55,r*0.35,r*0.45,r*0.6);
    circ(ctx,r*0.45,r*0.5,r*0.2,'#facc15');break;
  case 'fire':ctx.beginPath();ctx.moveTo(0,-r*1.05);
    ctx.bezierCurveTo(r*0.75,-r*0.25,r*0.85,r*0.35,r*0.5,r*0.8);
    ctx.bezierCurveTo(r*0.25,r*1.05,-r*0.25,r*1.05,-r*0.5,r*0.8);
    ctx.bezierCurveTo(-r*0.85,r*0.35,-r*0.55,-r*0.3,0,-r*1.05);
    ctx.fillStyle=color;ctx.fill();ctx.beginPath();ctx.moveTo(0,-r*0.25);
    ctx.bezierCurveTo(r*0.42,r*0.25,r*0.4,r*0.7,0,r*0.88);
    ctx.bezierCurveTo(-r*0.4,r*0.7,-r*0.42,r*0.25,0,-r*0.25);
    ctx.fillStyle='#fde68a';ctx.fill();
    line(ctx,[[-r*0.7,r*0.95],[r*0.7,r*0.8]],'#78350f',r*0.22);
    line(ctx,[[-r*0.65,r*0.78],[r*0.65,r*0.98]],'#92400e',r*0.22);break;
  case 'question':ctx.font=`900 ${r*1.9}px "Segoe UI",system-ui,sans-serif`;
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.fillStyle=color;ctx.fillText('?',0,r*0.06);break;
  case 'check':line(ctx,[[-r*0.8,r*0.05],[-r*0.25,r*0.65],[r*0.85,-r*0.7]],color,r*0.3);break;
  case 'mountain':poly(ctx,[[-r,r*0.85],[-r*0.25,-r*0.75],[r*0.25,r*0.1],[r*0.55,-r*0.45],[r,r*0.85]],color,dk,r*0.07);
    poly(ctx,[[-r*0.42,-r*0.38],[-r*0.25,-r*0.75],[-r*0.08,-r*0.38],[-r*0.2,-r*0.28],[-r*0.3,-r*0.42]],'#ffffff');break;
  case 'compost':for(let i=0;i<3;i++){const a0=(i/3)*TAU-0.5;
      ctx.beginPath();ctx.arc(0,0,r*0.72,a0,a0+1.5);
      ctx.strokeStyle=color;ctx.lineWidth=r*0.24;ctx.stroke();
      const ex=Math.cos(a0+1.5)*r*0.72,ey=Math.sin(a0+1.5)*r*0.72;
      poly(ctx,[[ex+Math.cos(a0+2.2)*r*0.34,ey+Math.sin(a0+2.2)*r*0.34],
        [ex+Math.cos(a0+0.9)*r*0.3,ey+Math.sin(a0+0.9)*r*0.3],
        [ex-Math.cos(a0+1.5)*r*0.3,ey-Math.sin(a0+1.5)*r*0.3]],color);}break;
  case 'shuffle':for(const d of[-1,1]){ctx.beginPath();
      ctx.arc(0,0,r*0.74,d>0?-0.4:Math.PI-0.4,d>0?2.2:Math.PI+2.2);
      ctx.strokeStyle=color;ctx.lineWidth=r*0.22;ctx.stroke();}
    poly(ctx,[[r*0.95,r*0.55],[r*0.35,r*0.75],[r*0.62,r*0.15]],color);
    poly(ctx,[[-r*0.95,-r*0.55],[-r*0.35,-r*0.75],[-r*0.62,-r*0.15]],color);break;
  case 'moon':circ(ctx,0,0,r*0.92,color);circ(ctx,-r*0.42,-r*0.3,r*0.78,'rgba(10,16,12,0.92)');break;
  case 'leaf':leaf(ctx,0,0,r,r*0.52,0.45,color,dk);break;
  case 'trophy':ctx.beginPath();ctx.moveTo(-r*0.62,-r*0.9);ctx.lineTo(r*0.62,-r*0.9);
    ctx.quadraticCurveTo(r*0.6,r*0.25,0,r*0.35);ctx.quadraticCurveTo(-r*0.6,r*0.25,-r*0.62,-r*0.9);
    ctx.fillStyle=color;ctx.fill();outline(ctx,r*0.08);
    for(const d of[-1,1]){ctx.beginPath();ctx.arc(d*r*0.78,-r*0.45,r*0.3,0,TAU);
      ctx.strokeStyle=color;ctx.lineWidth=r*0.16;ctx.stroke();}
    ctx.fillStyle=dk;ctx.fillRect(-r*0.14,r*0.35,r*0.28,r*0.4);
    ctx.fillRect(-r*0.5,r*0.75,r,r*0.22);break;
  default:circ(ctx,0,0,r*0.7,color);}
  ctx.restore();}
// relic medallions
const RELIC_MOTIF={sunstone:'sun',sproutling:'sprout',frostbell:'snow',compostbin:'compost',
  oakheart:'heart',emberboots:'fire',whetstone:'sword',harvestmoon:'moon',gildedseed:'coin',
  satchel:'deck',kettle:'bolt',scale:'coin',campkettle:'fire',venomvial:'flask',firstleaf:'leaf',
  shufflechime:'shuffle',shuffleaegis:'shield',elitebanner:'star',bossward:'shield',rotlens:'skull',
  weakroot:'weak',vulnthorn:'vuln',killbloom:'heart',seasonwheel:'shuffle',springrain:'sprout',
  gildedleaf:'leaf',wintercoat:'snow',rothound:'skull',shufflestr:'str',bossbane:'sword',
  everpoison:'flask',pruningshears:'sword',restfulroots:'sprout',secondwind:'shuffle',
  autumnarmor:'shield',seedvault:'coin'};
export function drawRelicArt(ctx,id,x,y,r){
  const g=ctx.createRadialGradient(x-r*0.35,y-r*0.4,r*0.15,x,y,r);
  g.addColorStop(0,'#78350f');g.addColorStop(1,'#292018');circ(ctx,x,y,r,g);
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  ctx.strokeStyle='#f59e0b';ctx.lineWidth=Math.max(2,r*0.11);ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,r*0.8,0,TAU);
  ctx.strokeStyle='rgba(245,158,11,0.45)';ctx.lineWidth=Math.max(1.2,r*0.05);ctx.stroke();
  const motif=RELIC_MOTIF[id]||'star';
  if(motif==='sun')drawSeasonIcon(ctx,1,x,y,r*0.58);
  else if(motif==='sprout')drawSeasonIcon(ctx,0,x,y,r*0.58);
  else if(motif==='snow')drawSeasonIcon(ctx,3,x,y,r*0.58);
  else drawIcon(ctx,motif,x,y,r*0.56,'#fde68a');}
// the gardener hero
export function drawHero(ctx,x,y,s=1){
  ctx.save();ctx.translate(x,y);ctx.scale(s,s);shadow(ctx,0,118,92);
  line(ctx,[[92,118],[76,-108]],'#7c4a21',9);
  line(ctx,[[92,118],[76,-108]],'#a16207',4);
  const glow=ctx.createRadialGradient(76,-122,4,76,-122,54);
  glow.addColorStop(0,'rgba(190,242,100,0.85)');glow.addColorStop(1,'rgba(190,242,100,0)');
  ctx.fillStyle=glow;ctx.fillRect(22,-176,108,108);
  circ(ctx,76,-122,17,'#bef264');outline(ctx,3);
  leaf(ctx,66,-140,26,12,-0.7,'#4ade80','#166534');
  leaf(ctx,88,-142,30,14,0.7,'#86efac','#166534');
  const cloak=ctx.createLinearGradient(-70,-70,70,120);
  cloak.addColorStop(0,'#22c55e');cloak.addColorStop(0.5,'#15803d');cloak.addColorStop(1,'#052e16');
  ctx.beginPath();ctx.moveTo(0,-78);
  ctx.bezierCurveTo(-58,-60,-78,30,-88,112);
  ctx.quadraticCurveTo(-44,96,-22,114);ctx.quadraticCurveTo(0,98,24,114);
  ctx.quadraticCurveTo(48,96,84,112);ctx.bezierCurveTo(72,26,54,-58,0,-78);
  ctx.closePath();ctx.fillStyle=cloak;ctx.fill();outline(ctx,4);
  for(const fx of[-46,-18,14,44])
    curve(ctx,[fx*0.55,-34],[fx,40],[fx*1.25,104],'rgba(5,46,22,0.55)',4);
  curve(ctx,[40,-58],[66,10],[76,100],'rgba(187,247,208,0.65)',5);
  poly(ctx,[[-26,-46],[30,-46],[38,44],[-34,44]],'#fef3c7');
  ctx.fillStyle='#92400e';ctx.fillRect(-36,30,76,15);
  ctx.strokeStyle='#f59e0b';ctx.lineWidth=3;ctx.strokeRect(-9,31,18,13);
  rr2(ctx,-72,44,40,36,8,'#b45309');outline(ctx,3);
  ctx.fillStyle='#92400e';ctx.fillRect(-72,44,40,13);
  leaf(ctx,-52,68,13,7,0.4,'#fde68a');
  curve(ctx,[30,-30],[62,-6],[72,26],'#15803d',17);
  circ(ctx,73,30,11,'#f2c49b');outline(ctx,2.5);
  ctx.beginPath();ctx.moveTo(-30,-58);ctx.quadraticCurveTo(0,-42,34,-58); // scarf
  ctx.quadraticCurveTo(44,-34,30,-26);ctx.quadraticCurveTo(0,-38,-32,-28);
  ctx.quadraticCurveTo(-42,-42,-30,-58);ctx.closePath();
  ctx.fillStyle='#f59e0b';ctx.fill();outline(ctx,3);
  poly(ctx,[[26,-34],[58,-6],[40,26],[22,-8]],'#d97706','rgba(8,12,8,0.5)',2.5);
  circ(ctx,2,-82,34,'#f2c49b');outline(ctx,3);
  ell(ctx,-16,-68,9,6,'rgba(244,114,182,0.5)');ell(ctx,22,-68,9,6,'rgba(244,114,182,0.5)');
  for(const dx of[-12,16]){ell(ctx,dx,-84,5.5,7.5,'#ffffff');
    circ(ctx,dx+2,-83,3.4,'#1c1917');circ(ctx,dx+3.4,-85.5,1.3,'#ffffff');}
  curve(ctx,[[-6,-66],[4,-60],[14,-66]],'#9a3412',3.5);
  line(ctx,[[-18,-96],[-6,-98]],'#57534e',3.5);line(ctx,[[12,-98],[24,-96]],'#57534e',3.5);
  ell(ctx,0,-106,62,15,'#a16207');outline(ctx,3);
  ctx.beginPath();ctx.moveTo(-36,-106);ctx.quadraticCurveTo(-30,-152,2,-154);
  ctx.quadraticCurveTo(34,-152,38,-106);ctx.closePath();
  ctx.fillStyle='#ca8a04';ctx.fill();outline(ctx,3);
  ctx.fillStyle='#166534';ctx.fillRect(-37,-120,76,13);
  leaf(ctx,34,-128,24,11,0.9,'#4ade80','#166534');circ(ctx,30,-116,6,'#f472b6');
  ell(ctx,-34,116,20,9,'#451a03');ell(ctx,38,116,20,9,'#451a03'); // boots
  ctx.restore();}
// enemy body plans: origin at body center, ~200px at scale 1, facing left; P = palette
function pal(color){return{main:color,light:shade(color,1.5),dark:shade(color,0.52),deep:shade(color,0.34)};}
function blobBody(ctx,P,rx,ry,y=0){ctx.beginPath();ctx.ellipse(0,y,rx,ry,0,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,0,y,Math.max(rx,ry));ctx.fill();outline(ctx,4.5);
  ell(ctx,0,y+ry*0.42,rx*0.58,ry*0.48,'rgba(255,255,255,0.26)');}
const SHAPES={
sprout(ctx,P){blobBody(ctx,P,74,82,18);
  leaf(ctx,-34,-72,66,30,-0.75,P.light,P.dark);leaf(ctx,30,-82,78,36,0.65,P.main,P.dark);
  line(ctx,[[0,-52],[0,-30]],P.dark,7);angryEyes(ctx,-6,-6,30,13);
  curve(ctx,[[-22,34],[-4,26],[16,34]],'#14100c',5);
  for(const dx of[-16,2,20])poly(ctx,[[dx-6,30],[dx+6,30],[dx,44]],'#fff7ed');
  ell(ctx,-52,22,13,8,'rgba(244,114,182,0.45)');
  for(const d of[-1,1]){curve(ctx,[d*34,92],[d*52,104],[d*66,100],P.dark,9);
    curve(ctx,[d*20,96],[d*30,110],[d*44,108],P.dark,7);}
  speckles(ctx,5,0,30,58,55,10,alpha(P.dark,0.35),4);},
drifter(ctx,P){for(let i=0;i<42;i++){const a=(i/42)*TAU,len=78+hash(i*3)*22;
    const ex=Math.cos(a)*len,ey=-38+Math.sin(a)*len*0.92;
    line(ctx,[[0,-38],[ex,ey]],'rgba(254,249,195,0.75)',2);circ(ctx,ex,ey,3.6,'#fef9c3');}
  blobBody(ctx,P,40,52,34);angryEyes(ctx,-4,22,19,10);
  curve(ctx,[[-16,52],[0,45],[14,52]],'#14100c',4);
  for(let i=0;i<7;i++){const x=-105+hash(i*11)*210,y=-95+hash(i*13)*150;
    line(ctx,[[x,y],[x,y+13]],'rgba(254,249,195,0.8)',1.8);circ(ctx,x,y-3,3,'#ffffff');}},
beast(ctx,P){curve(ctx,[[78,-6],[122,-34],[116,26]],P.dark,20);
  ell(ctx,112,2,24,40,P.main,0.5);
  for(const [lx,front] of[[-52,1],[-30,1],[52,0],[74,0]]){
    ctx.fillStyle=front?P.dark:P.deep;ctx.fillRect(lx-10,38,20,62);ell(ctx,lx-4,102,15,8,P.deep);}
  ctx.beginPath();ctx.ellipse(8,4,88,56,-0.06,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,8,4,88);ctx.fill();outline(ctx,4.5);
  for(let i=0;i<6;i++)poly(ctx,[[-58+i*24,-42],[-46+i*24,-72-hash(i)*14],[-34+i*24,-40]],P.dark);
  speckles(ctx,9,16,6,70,40,14,alpha(P.dark,0.4),6);
  ctx.beginPath();ctx.ellipse(-84,-26,44,38,0.25,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,-84,-26,46);ctx.fill();outline(ctx,4);
  poly(ctx,[[-108,-58],[-96,-92],[-76,-62]],P.dark);
  poly(ctx,[[-72,-64],[-54,-92],[-44,-58]],P.dark);
  ell(ctx,-118,-8,26,19,P.light,0.2);circ(ctx,-138,-14,8,'#1c1917');
  curve(ctx,[[-136,2],[-112,10],[-88,4]],'#14100c',4.5);
  for(const dx of[-122,-104,-88])poly(ctx,[[dx-5,6],[dx+5,6],[dx,20]],'#fff7ed');
  ell(ctx,-84,-38,10,12,'#fff7ed');circ(ctx,-88,-36,5.5,'#dc2626');circ(ctx,-88,-36,2.6,'#1c0a0a');
  line(ctx,[[-100,-54],[-76,-46]],'#14100c',6);},
boar(ctx,P){for(const lx of[-46,44]){ctx.fillStyle=P.deep;ctx.fillRect(lx-11,44,22,56);
    ell(ctx,lx-4,102,16,8,P.deep);}
  ctx.beginPath();ctx.ellipse(10,6,92,66,0,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,10,6,92);ctx.fill();outline(ctx,4.5);
  for(let i=0;i<9;i++)line(ctx,[[-66+i*17,-52],[-72+i*17,-84-hash(i*3)*16]],P.deep,6);
  speckles(ctx,21,24,12,66,44,12,alpha(P.dark,0.45),6);
  ctx.beginPath();ctx.ellipse(-80,-8,50,46,0.15,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,-80,-8,52);ctx.fill();outline(ctx,4);
  poly(ctx,[[-104,-44],[-112,-76],[-84,-54]],P.dark);
  ell(ctx,-124,8,24,27,shade(P.main,1.25));outline(ctx,3.5);
  circ(ctx,-132,0,5.5,P.deep);circ(ctx,-118,2,5.5,P.deep);
  curve(ctx,[[-116,34],[-88,22],[-70,30]],'#fff7ed',8); // tusks
  curve(ctx,[[-104,40],[-84,32],[-72,38]],'#e7e5e4',6);
  ell(ctx,-80,-26,10,12,'#fff7ed');circ(ctx,-84,-24,5.5,'#dc2626');circ(ctx,-84,-24,2.6,'#1c0a0a');
  line(ctx,[[-96,-42],[-72,-34]],'#14100c',6);
  curve(ctx,[[98,-18],[126,-4],[118,22]],P.dark,6);},
elk(ctx,P){for(const [lx,front] of[[-40,1],[-18,1],[56,0],[76,0]]){
    ctx.fillStyle=front?P.dark:P.deep;ctx.fillRect(lx-8,34,16,68);ell(ctx,lx-3,104,13,7,P.deep);}
  ctx.beginPath();ctx.ellipse(14,0,86,54,-0.04,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,14,0,86);ctx.fill();outline(ctx,4.5);
  ell(ctx,20,18,52,30,'rgba(255,255,255,0.35)');
  curve(ctx,[[-58,-30],[-84,-66],[-88,-96]],P.main,30);
  ctx.beginPath();ctx.ellipse(-92,-102,34,26,0.5,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,-92,-102,36);ctx.fill();outline(ctx,4);
  ell(ctx,-118,-88,17,13,P.light,0.5);circ(ctx,-130,-92,6,'#1c1917');
  ell(ctx,-88,-110,9,11,'#fff7ed');circ(ctx,-92,-108,5,'#38bdf8');circ(ctx,-92,-108,2.4,'#0c1a2e');
  for(const d of[-1,1]){const bx=-84+d*14;
    curve(ctx,[[bx,-122],[bx+d*34,-158],[bx+d*30,-196]],'#e7e5e4',7);
    for(let i=0;i<3;i++){const t=0.3+i*0.28,px=bx+d*(30*t+8),py=-122-66*t;
      curve(ctx,[[px,py],[px+d*20,py-16],[px+d*24,py-34]],'#e7e5e4',5);}}
  speckles(ctx,31,20,-6,64,36,16,'rgba(255,255,255,0.75)',4);},
toad(ctx,P){ell(ctx,-62,88,34,17,P.dark);ell(ctx,62,88,34,17,P.dark);
  blobBody(ctx,P,96,74,22);speckles(ctx,41,0,6,80,58,18,alpha(P.dark,0.5),8);
  ell(ctx,0,52,58,40,'rgba(255,255,255,0.3)');
  for(const d of[-1,1]){line(ctx,[[d*40,-34],[d*48,-72]],P.main,17);
    circ(ctx,d*50,-82,21,'#fef9c3');outline(ctx,3.5);
    circ(ctx,d*44,-80,9.5,'#1c1917');circ(ctx,d*41,-85,3.4,'#ffffff');
    line(ctx,[[d*74,-100],[d*34,-92]],'#14100c',6);}
  curve(ctx,[[-58,26],[0,48],[58,26]],'#14100c',6);
  for(const dx of[-38,-12,16,40])poly(ctx,[[dx-6,36],[dx+6,36],[dx,50]],'#fff7ed');
  ctx.beginPath();ctx.arc(6,-46,52,Math.PI,TAU);ctx.closePath();
  ctx.fillStyle='#c084fc';ctx.fill();outline(ctx,4);
  speckles(ctx,43,6,-66,40,18,7,'rgba(255,255,255,0.85)',6);
  ctx.fillStyle='#f5f0e1';ctx.fillRect(-8,-50,28,16);},
sprite(ctx,P){for(const d of[-1,1]){ctx.save();ctx.translate(d*26,-34);ctx.rotate(d*0.85);
    ell(ctx,d*52,0,58,24,'rgba(186,230,253,0.5)');
    ell(ctx,d*44,30,42,17,'rgba(249,168,212,0.45)');ctx.restore();}
  poly(ctx,[[-30,96],[0,-18],[30,96],[14,78],[0,100],[-14,78]],P.main,P.dark,3);
  circ(ctx,0,-52,34,'#fde8d7');outline(ctx,3.5);
  for(let i=0;i<7;i++){const a=Math.PI*(0.08+i*0.14);
    leaf(ctx,Math.cos(a)*-34,-58-Math.sin(a)*26,34,15,a+2.2,P.main,P.dark);}
  angryEyes(ctx,-2,-50,15,8.5,'#db2777');
  curve(ctx,[[-10,-30],[0,-36],[10,-30]],'#9d174d',3.5);
  for(const d of[-1,1])curve(ctx,[[d*10,-82],[d*26,-108],[d*40,-104]],P.dark,4);
  circ(ctx,-42,-104,7,'#fde047');circ(ctx,42,-104,7,'#fde047');
  curve(ctx,[[24,-6],[58,16],[84,8]],'#fde8d7',11);
  line(ctx,[[80,10],[112,-34]],'#365314',6);
  poly(ctx,[[112,-52],[104,-28],[122,-30]],'#a3e635',P.dark,2);
  speckles(ctx,51,0,40,22,48,8,'rgba(255,255,255,0.6)',3.5);},
wisp(ctx,P){const g=ctx.createRadialGradient(0,-20,8,0,-10,130);
  g.addColorStop(0,alpha(P.light,0.95));g.addColorStop(0.45,alpha(P.main,0.75));g.addColorStop(1,alpha(P.main,0));
  ctx.fillStyle=g;ctx.fillRect(-135,-150,270,280);
  ctx.beginPath();ctx.moveTo(0,-118);
  ctx.bezierCurveTo(58,-52,66,6,40,52);ctx.bezierCurveTo(24,82,-24,82,-40,52);
  ctx.bezierCurveTo(-66,6,-52,-58,0,-118);
  ctx.fillStyle=bodyGrad(ctx,P.main,0,-10,84);ctx.fill();outline(ctx,3.5);
  ctx.beginPath();ctx.moveTo(0,-66);
  ctx.bezierCurveTo(30,-26,32,22,0,52);ctx.bezierCurveTo(-32,22,-28,-28,0,-66);
  ctx.fillStyle='rgba(255,251,235,0.9)';ctx.fill();
  angryEyes(ctx,-2,-22,21,10.5,'#b45309');ell(ctx,0,16,11,15,'#78350f');
  for(let i=0;i<9;i++)circ(ctx,-96+hash(i*17)*192,-105+hash(i*19)*190,2.4+hash(i)*3,alpha(P.light,0.9));
  for(const d of[-1,1])curve(ctx,[[d*30,66],[d*52,96],[d*34,116]],alpha(P.main,0.7),11);},
golem(ctx,P){for(const d of[-1,1]){curve(ctx,[[d*66,-28],[d*104,26],[d*96,74]],P.dark,34);
    circ(ctx,d*96,84,27,P.main);outline(ctx,4);
    for(let i=0;i<3;i++)line(ctx,[[d*(82+i*13),66],[d*(82+i*13),88]],P.deep,4);}
  poly(ctx,[[-72,104],[-80,-30],[-44,-78],[44,-78],[80,-30],[72,104],[30,88],[0,106],[-30,88]],
    bodyGrad(ctx,P.main,0,0,95),'rgba(8,12,8,0.65)',4.5);
  poly(ctx,[[-44,-78],[44,-78],[58,-30],[-58,-30]],shade(P.main,1.18));
  for(const [x1,y1,x2,y2] of[[-58,-6,-30,30],[-30,30,-44,62],[40,2,58,40],[12,-24,26,14]])
    line(ctx,[[x1,y1],[x2,y2]],'rgba(20,16,12,0.55)',3.5);
  circ(ctx,0,34,17,'#fde047');outline(ctx,3);circ(ctx,0,34,8,'#fff7ed');
  poly(ctx,[[-38,-128],[38,-128],[46,-76],[-46,-76]],bodyGrad(ctx,P.main,0,-102,48),'rgba(8,12,8,0.65)',4);
  for(const d of[-1,1]){circ(ctx,d*18,-104,7.5,'#fde047');circ(ctx,d*18,-104,3.4,'#451a03');}
  line(ctx,[[-30,-118],[-8,-110]],'#14100c',6);line(ctx,[[30,-118],[8,-110]],'#14100c',6);
  ctx.fillStyle='#292018';ctx.fillRect(-20,-88,40,9);
  for(let i=0;i<4;i++)poly(ctx,[[-18+i*12,-88],[-12+i*12,-88],[-15+i*12,-78]],'#e7e5e4');
  leaf(ctx,-34,-134,30,14,-0.7,'#4ade80','#166534');
  speckles(ctx,61,0,16,62,74,14,alpha(P.dark,0.45),6);},
bird(ctx,P){for(const [ox,oy,sc] of[[86,-72,0.55],[104,6,0.42]]){ // flock mates
    ctx.save();ctx.translate(ox,oy);ctx.scale(sc,sc);
    ell(ctx,0,0,52,36,P.dark,-0.3);circ(ctx,-46,-22,24,P.dark);
    poly(ctx,[[-66,-26],[-96,-16],[-64,-8]],'#f59e0b');
    poly(ctx,[[-6,-16],[44,-66],[58,-8]],shade(P.main,0.8));
    circ(ctx,-52,-28,5,'#f87171');ctx.restore();}
  poly(ctx,[[52,26],[118,66],[128,34],[76,4]],P.deep);
  poly(ctx,[[48,40],[104,92],[122,58],[70,18]],P.dark);
  ctx.beginPath();ctx.ellipse(0,8,76,58,-0.35,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,0,8,76);ctx.fill();outline(ctx,4.5);
  ctx.beginPath();ctx.moveTo(-16,-18);
  ctx.quadraticCurveTo(38,-108,104,-118);ctx.quadraticCurveTo(66,-52,40,6);
  ctx.quadraticCurveTo(6,26,-16,-18);
  ctx.fillStyle=shade(P.main,0.78);ctx.fill();outline(ctx,4);
  for(let i=0;i<4;i++)curve(ctx,[[2+i*14,-24-i*8],[44+i*13,-72-i*9],[88-i*4,-104+i*16]],'rgba(255,255,255,0.28)',4);
  circ(ctx,-66,-38,36,bodyGrad(ctx,P.main,-66,-38,38));outline(ctx,4);
  poly(ctx,[[-94,-48],[-142,-30],[-92,-18]],'#f59e0b','#92400e',3);
  ell(ctx,-74,-48,10,12,'#fff7ed');circ(ctx,-78,-46,5.5,'#dc2626');circ(ctx,-78,-46,2.6,'#1c0a0a');
  line(ctx,[[-90,-62],[-64,-54]],'#14100c',6);
  for(const d of[-14,16]){line(ctx,[[d,58],[d-4,92]],'#f59e0b',6);
    line(ctx,[[d-4,92],[d-18,100]],'#f59e0b',5);line(ctx,[[d-4,92],[d+8,100]],'#f59e0b',5);}},
serpent(ctx,P){for(let i=0;i<3;i++){ // coils
    ell(ctx,6-i*8,84-i*26,88-i*17,30-i*4,i%2?P.dark:P.main);outline(ctx,4);
    for(let j=0;j<7;j++){const x=-66+j*22+i*8;
      curve(ctx,[[x,66-i*26],[x+10,82-i*26],[x+20,66-i*26]],alpha(P.deep,0.6),3.5);}}
  curve(ctx,[[-24,30],[-58,-30],[-44,-84]],P.main,40);
  curve(ctx,[[-24,30],[-58,-30],[-44,-84]],P.light,15);
  ell(ctx,-30,-78,52,62,alpha(P.main,0.85),0.25);outline(ctx,4); // hood
  ell(ctx,-30,-78,36,46,alpha(P.light,0.55),0.25);
  ctx.beginPath();ctx.ellipse(-52,-96,36,27,0.35,0,TAU);
  ctx.fillStyle=bodyGrad(ctx,P.main,-52,-96,38);ctx.fill();outline(ctx,4);
  ell(ctx,-62,-106,9,11,'#fef9c3');circ(ctx,-66,-104,4.6,'#1c1917');
  line(ctx,[[-78,-120],[-54,-112]],'#14100c',6);
  curve(ctx,[[-84,-82],[-108,-76],[-126,-84]],'#e11d48',5);
  curve(ctx,[[-126,-84],[-140,-94],[-146,-88]],'#e11d48',4);
  curve(ctx,[[-126,-84],[-138,-72],[-146,-78]],'#e11d48',4);
  for(const dx of[-78,-62])poly(ctx,[[dx-5,-76],[dx+5,-76],[dx,-58]],'#fff7ed');
  speckles(ctx,71,-30,-78,34,48,9,alpha(P.dark,0.5),5);},
};
Object.assign(SHAPES,{
knight(ctx,P){poly(ctx,[[30,-70],[96,-34],[88,104],[38,84]],shade(P.main,0.6)); // cape
  for(const d of[-1,1]){ctx.fillStyle=P.deep;ctx.fillRect(d*34-13,52,26,52);
    ell(ctx,d*34-4,106,18,8,'#1c1917');}
  poly(ctx,[[-52,62],[-58,-38],[-30,-66],[34,-66],[58,-38],[52,62],[0,78]],
    bodyGrad(ctx,P.main,0,0,80),'rgba(8,12,8,0.65)',4.5);
  line(ctx,[[0,-62],[0,66]],alpha(P.deep,0.7),4);
  leaf(ctx,0,-6,34,17,0.3,'rgba(255,255,255,0.8)');
  ctx.fillStyle='#451a03';ctx.fillRect(-50,44,102,14);
  ctx.save();ctx.translate(-78,6);ctx.rotate(0.08);
  ctx.beginPath();ctx.moveTo(0,-62);ctx.quadraticCurveTo(52,-50,48,-6);
  ctx.quadraticCurveTo(44,44,0,72);ctx.quadraticCurveTo(-44,44,-48,-6);
  ctx.quadraticCurveTo(-52,-50,0,-62);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,P.main,0,0,66);ctx.fill();outline(ctx,4.5);
  leaf(ctx,0,2,40,20,0.3,'#fde68a',P.dark);ctx.restore();
  curve(ctx,[[48,-34],[84,-8],[96,26]],P.dark,19);
  ctx.save();ctx.translate(98,30);ctx.rotate(0.85);
  poly(ctx,[[0,-96],[9,-62],[7,0],[-7,0],[-9,-62]],'#e2e8f0','#64748b',2.5);
  ctx.fillStyle='#92400e';ctx.fillRect(-24,0,48,9);ctx.fillRect(-5,9,10,24);
  circ(ctx,0,38,7,'#f59e0b');ctx.restore();
  ctx.beginPath();ctx.arc(0,-92,42,Math.PI,TAU);ctx.lineTo(42,-58);ctx.lineTo(-42,-58);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,P.main,0,-92,46);ctx.fill();outline(ctx,4);
  for(let i=0;i<5;i++)leaf(ctx,-6+i*7,-140+Math.abs(i-2)*7,40,13,0.5+i*0.22,i%2?'#dc2626':'#f59e0b');
  ctx.fillStyle='#14100c';ctx.fillRect(-34,-92,68,15);
  for(const d of[-1,1])circ(ctx,d*17,-84,5.5,'#f87171');
  for(let i=0;i<5;i++)line(ctx,[[-24+i*12,-70],[-24+i*12,-58]],P.deep,4);},
treant(ctx,P){for(const d of[-1,1]){ // root feet + branch arms
    curve(ctx,[d*30,78],[d*58,100],[d*82,96],P.deep,15);
    curve(ctx,[d*16,84],[d*34,108],[d*56,106],P.deep,11);
    curve(ctx,[d*44,-34],[d*92,-58],[d*118,-30],P.dark,19);
    for(let i=0;i<3;i++)curve(ctx,[[d*118,-30],[d*(132+i*8),-52+i*16],[d*(146+i*6),-40+i*20]],P.dark,8);
    leaf(ctx,d*104,-72,34,16,d*0.8,P.main,P.dark);
    leaf(ctx,d*128,-38,28,13,d*1.2,P.light,P.dark);}
  ctx.beginPath();ctx.moveTo(-52,104);ctx.quadraticCurveTo(-62,0,-40,-78); // trunk
  ctx.quadraticCurveTo(0,-96,40,-78);ctx.quadraticCurveTo(62,0,52,104);
  ctx.quadraticCurveTo(0,88,-52,104);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,shade(P.main,0.72),0,0,100);ctx.fill();outline(ctx,4.5);
  for(const fx of[-34,-14,10,32])curve(ctx,[[fx,-70],[fx*1.25,0],[fx*1.4,92]],'rgba(20,12,6,0.5)',4.5);
  for(let i=0;i<9;i++){const a=(i/9)*TAU;
    circ(ctx,Math.cos(a)*62,-118+Math.sin(a)*34,40+hash(i*7)*16,i%2?P.main:shade(P.main,1.22));}
  circ(ctx,0,-124,52,shade(P.main,1.12));
  speckles(ctx,83,0,-118,84,44,22,alpha(P.dark,0.4),7);
  for(let i=0;i<6;i++)leaf(ctx,-70+i*28,-88+hash(i*3)*22,26,12,hash(i)*2,P.light,P.dark);
  for(const d of[-1,1]){ell(ctx,d*22,-34,11,14,'#1c1206');
    circ(ctx,d*20,-32,5,'#facc15');line(ctx,[[d*40,-56],[d*12,-46]],'#1c1206',7);}
  ell(ctx,0,16,17,24,'#1c1206');
  for(const dx of[-11,0,11])poly(ctx,[[dx-5,-2],[dx+5,-2],[dx,10]],'#e7e5e4');
  circ(ctx,30,52,12,alpha(P.dark,0.7));circ(ctx,30,52,6,alpha(P.deep,0.8));},
insect(ctx,P){for(const d of[-1,1]){ctx.save();ctx.translate(d*18,-52);ctx.rotate(d*-0.55);
    ell(ctx,d*62,0,68,25,'rgba(224,242,254,0.55)');
    ell(ctx,d*48,34,48,18,'rgba(224,242,254,0.4)');ctx.restore();
    for(let i=0;i<3;i++)curve(ctx,[[d*30,6+i*22],[d*78,34+i*24],[d*92,78+i*14]],P.deep,7-i);}
  ell(ctx,46,26,62,52,bodyGrad(ctx,P.main,46,26,64),0.5);outline(ctx,4.5);
  for(let i=0;i<4;i++)curve(ctx,[[18+i*22,-14+i*8],[30+i*22,26],[16+i*22,66-i*4]],'#1c1917',13);
  poly(ctx,[[98,52],[138,76],[94,78]],'#292018');
  circ(ctx,-6,-8,42,bodyGrad(ctx,P.main,-6,-8,44));outline(ctx,4);
  circ(ctx,-56,-30,34,bodyGrad(ctx,P.main,-56,-30,36));outline(ctx,4);
  ell(ctx,-70,-40,15,19,'#7f1d1d');ell(ctx,-38,-44,12,16,'#991b1b');
  speckles(ctx,91,-56,-42,22,15,10,'rgba(255,255,255,0.5)',2.6);
  for(const d of[-1,1])curve(ctx,[[-62+d*12,-60],[-78+d*20,-92],[-96+d*24,-88]],P.deep,5);
  curve(ctx,[[-84,-12],[-66,-2],[-48,-10]],'#14100c',5);
  for(const dx of[-76,-60])poly(ctx,[[dx-5,-8],[dx+5,-8],[dx,6]],'#fff7ed');},
hedge(ctx,P){poly(ctx,[[-96,104],[-104,-52],[-58,-102],[58,-102],[104,-52],[96,104]],
    bodyGrad(ctx,P.main,0,0,110),'rgba(8,12,8,0.65)',4.5);
  speckles(ctx,97,0,-6,88,92,90,alpha(P.dark,0.55),7);
  speckles(ctx,101,0,-20,80,80,40,alpha(P.light,0.5),5);
  ctx.strokeStyle='rgba(254,249,195,0.85)';ctx.lineWidth=11;ctx.lineJoin='round';
  ctx.beginPath();ctx.moveTo(-78,78);ctx.lineTo(-78,-66);ctx.lineTo(58,-66);ctx.lineTo(58,6);
  ctx.lineTo(-34,6);ctx.lineTo(-34,52);ctx.lineTo(24,52);ctx.stroke();
  ctx.beginPath();ctx.moveTo(-30,104);ctx.lineTo(-30,38);ctx.arc(0,38,30,Math.PI,TAU);
  ctx.lineTo(30,104);ctx.closePath();ctx.fillStyle='#04120a';ctx.fill();outline(ctx,4);
  circ(ctx,-12,52,5.5,'#f87171');circ(ctx,12,52,5.5,'#f87171');
  for(let i=0;i<8;i++)circ(ctx,-84+hash(i*23)*168,-84+hash(i*29)*150,6,i%2?'#f472b6':'#fda4af');
  for(const d of[-1,1])curve(ctx,[[d*96,30],[d*126,6],[d*118,-34]],P.dark,13);},
gardener(ctx,P){poly(ctx,[[-34,-60],[40,-60],[96,108],[-92,108]],shade(P.main,0.42));
  ctx.beginPath();ctx.moveTo(0,-84);
  ctx.bezierCurveTo(-64,-64,-86,30,-96,110);
  ctx.quadraticCurveTo(-60,88,-38,112);ctx.quadraticCurveTo(-14,90,6,112);
  ctx.quadraticCurveTo(30,88,54,110);ctx.quadraticCurveTo(76,90,94,108);
  ctx.bezierCurveTo(80,24,60,-62,0,-84);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,shade(P.main,0.62),0,0,105);ctx.fill();outline(ctx,4.5);
  for(const fx of[-48,-16,18,50])curve(ctx,[[fx*0.5,-40],[fx,36],[fx*1.3,100]],'rgba(0,0,0,0.5)',4.5);
  for(const d of[-1,1])curve(ctx,[[d*40,100],[d*78,112],[d*104,100]],P.deep,9);
  ctx.save();ctx.translate(-72,6);ctx.rotate(0.5);
  poly(ctx,[[0,0],[-14,-84],[10,-88],[12,0]],'#cbd5e1','#475569',2.5);
  poly(ctx,[[0,0],[26,-78],[44,-66],[12,4]],'#e2e8f0','#475569',2.5);
  circ(ctx,4,2,7,'#f59e0b');
  ctx.beginPath();ctx.arc(-12,30,15,0,TAU);ctx.strokeStyle='#92400e';ctx.lineWidth=7;ctx.stroke();
  ctx.beginPath();ctx.arc(24,26,15,0,TAU);ctx.stroke();ctx.restore();
  curve(ctx,[[-38,-24],[-66,-2],[-72,6]],shade(P.main,0.62),17);
  circ(ctx,-74,8,11,'#c9b8a3');outline(ctx,2.5);
  circ(ctx,0,-88,36,'#241a12');outline(ctx,3.5);
  circ(ctx,-14,-90,6,'#f87171');circ(ctx,15,-90,6,'#f87171');
  curve(ctx,[[-16,-66],[0,-74],[17,-66]],'#a3a380',4);
  for(const dx of[-12,0,12])poly(ctx,[[dx-4,-69],[dx+4,-69],[dx,-58]],'#e7e5e4');
  ell(ctx,0,-114,70,16,shade(P.main,0.5));outline(ctx,3.5);
  ctx.beginPath();ctx.moveTo(-40,-114);ctx.quadraticCurveTo(-34,-164,2,-166);
  ctx.quadraticCurveTo(38,-164,42,-114);ctx.closePath();
  ctx.fillStyle=shade(P.main,0.58);ctx.fill();outline(ctx,3.5);
  leaf(ctx,38,-138,26,12,0.9,'#a3a380',P.deep);circ(ctx,34,-124,6,'#78716c');},
vine(ctx,P){for(let i=0;i<7;i++){const a=(i/7)*TAU;
    curve(ctx,[[Math.cos(a)*30,84],[Math.cos(a)*92,10],[Math.cos(a+0.7)*62,-64]],
      i%2?P.dark:P.main,15);
    leaf(ctx,Math.cos(a)*84,-6+hash(i*3)*40,30,14,a,P.light,P.dark);}
  blobBody(ctx,P,56,78,6);
  for(const d of[-1,1]){curve(ctx,[[d*44,-16],[d*104,-44],[d*122,-96]],P.main,14);
    curve(ctx,[[d*122,-96],[d*96,-118],[d*82,-96]],P.main,9);
    for(let i=0;i<4;i++)poly(ctx,[[d*(66+i*16),-30-i*14],[d*(80+i*16),-52-i*14],
      [d*(82+i*16),-22-i*14]],'#e7e5e4');}
  for(let i=0;i<8;i++){const a=(i/8)*TAU;
    leaf(ctx,Math.cos(a)*40,-104+Math.sin(a)*34,52,24,a+Math.PI/2,i%2?'#f9a8d4':'#f472b6','#9d174d');}
  circ(ctx,0,-104,36,bodyGrad(ctx,'#fbbf24',0,-104,38));outline(ctx,4);
  angryEyes(ctx,-2,-112,17,9.5,'#9d174d');ell(ctx,0,-84,15,11,'#7f1d1d');
  for(const dx of[-11,0,11])poly(ctx,[[dx-5,-92],[dx+5,-92],[dx,-78]],'#fff7ed');
  speckles(ctx,103,0,26,44,58,12,alpha(P.dark,0.45),5);},
wraith(ctx,P){const g=ctx.createRadialGradient(0,-30,10,0,0,140);
  g.addColorStop(0,alpha(P.light,0.55));g.addColorStop(1,alpha(P.main,0));
  ctx.fillStyle=g;ctx.fillRect(-140,-160,280,300);
  ctx.beginPath();ctx.moveTo(0,-128);
  ctx.bezierCurveTo(-62,-104,-80,-10,-72,66);
  ctx.quadraticCurveTo(-52,40,-38,88);ctx.quadraticCurveTo(-22,52,-8,104);
  ctx.quadraticCurveTo(6,58,20,98);ctx.quadraticCurveTo(36,48,50,84);
  ctx.quadraticCurveTo(66,40,74,62);ctx.bezierCurveTo(82,-16,60,-106,0,-128);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,P.main,0,-10,110);ctx.fill();outline(ctx,4);
  for(const fx of[-40,-12,18,44])curve(ctx,[[fx*0.6,-70],[fx,0],[fx*1.15,66]],'rgba(0,0,0,0.35)',4);
  ell(ctx,0,-84,34,42,'#0b0f1a');
  circ(ctx,-13,-88,6.5,'#bae6fd');circ(ctx,13,-88,6.5,'#bae6fd');ell(ctx,0,-58,9,14,'#0b0f1a');
  for(const d of[-1,1]){curve(ctx,[[d*52,-26],[d*96,-2],[d*104,34]],shade(P.main,0.8),15);
    for(let i=0;i<3;i++)curve(ctx,[[d*104,34],[d*(112+i*9),58],[d*(104+i*11),76]],'#e2e8f0',5);}
  speckles(ctx,107,0,6,56,74,14,'rgba(255,255,255,0.35)',3.5);},
reaper(ctx,P){ctx.save();ctx.translate(78,-6);ctx.rotate(0.32);
    line(ctx,[[0,116],[0,-128]],'#57534e',9);
    ctx.beginPath();ctx.moveTo(0,-128);ctx.quadraticCurveTo(-96,-142,-128,-72);
    ctx.quadraticCurveTo(-76,-96,0,-104);ctx.closePath();
    ctx.fillStyle='#e2e8f0';ctx.fill();outline(ctx,3.5);ctx.restore();
  ctx.beginPath();ctx.moveTo(0,-96); // robe
  ctx.bezierCurveTo(-58,-72,-76,26,-84,108);
  ctx.quadraticCurveTo(-42,90,-18,110);ctx.quadraticCurveTo(8,90,34,110);
  ctx.quadraticCurveTo(60,88,82,106);ctx.bezierCurveTo(72,20,54,-70,0,-96);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,P.main,0,0,105);ctx.fill();outline(ctx,4.5);
  for(const fx of[-42,-14,16,46])curve(ctx,[[fx*0.55,-50],[fx,30],[fx*1.3,100]],'rgba(0,0,0,0.45)',4.5);
  curve(ctx,[[40,-40],[72,-16],[84,22]],shade(P.main,0.8),16);
  circ(ctx,86,26,10,'#e7e5e4');outline(ctx,2.5);
  ell(ctx,0,-88,40,46,shade(P.main,0.55));
  drawSeasonIcon(ctx,4,0,-84,30);
  circ(ctx,-14,-90,5,'#f87171');circ(ctx,14,-90,5,'#f87171');
  for(let i=0;i<5;i++){const x=-72+i*36;
    line(ctx,[[x,108],[x+6,62]],'#d97706',4);ell(ctx,x+7,54,6,13,'#fbbf24',0.35);}},
scarecrow(ctx,P){line(ctx,[[0,112],[0,-66]],'#78350f',11);
  line(ctx,[[-96,-34],[96,-44]],'#78350f',10);
  for(const d of[-1,1]){
    for(let i=0;i<5;i++)line(ctx,[[d*96,-40],[d*(116+hash(i*3+d)*14),-58+i*11]],'#facc15',4.5);
    poly(ctx,[[d*34,-52],[d*96,-44],[d*92,-12],[d*38,-6]],P.main,P.dark,3);}
  poly(ctx,[[-46,66],[-40,-58],[40,-58],[46,66],[16,48],[0,70],[-18,48]],
    bodyGrad(ctx,P.main,0,0,78),'rgba(8,12,8,0.65)',4.5);
  for(const fx of[-28,0,28])line(ctx,[[fx,-56],[fx*1.15,58]],alpha(P.deep,0.65),5);
  for(const fy of[-30,2,34])line(ctx,[[-44,fy],[44,fy]],alpha(P.deep,0.65),5);
  for(let i=0;i<8;i++)line(ctx,[[-38+i*11,60],[-44+i*12,86+hash(i)*14]],'#facc15',4);
  circ(ctx,0,-92,38,'#f59e0b');outline(ctx,4);
  for(const dx of[-22,0,22])curve(ctx,[[dx,-126],[dx*1.25,-92],[dx,-58]],alpha('#92400e',0.7),4);
  poly(ctx,[[-24,-102],[-8,-102],[-16,-86]],'#451a03');
  poly(ctx,[[8,-102],[24,-102],[16,-86]],'#451a03');
  circ(ctx,-16,-94,4,'#fde047');circ(ctx,16,-94,4,'#fde047');
  ctx.beginPath();ctx.moveTo(-26,-72);ctx.quadraticCurveTo(0,-56,26,-72);
  ctx.strokeStyle='#451a03';ctx.lineWidth=5;ctx.stroke();
  for(let i=0;i<5;i++)line(ctx,[[-20+i*10,-76+Math.abs(i-2)*-2],[-20+i*10,-62]],'#451a03',3.5);
  ell(ctx,0,-124,56,13,'#a16207');outline(ctx,3);
  poly(ctx,[[-30,-124],[-24,-158],[26,-158],[32,-124]],'#ca8a04',P.dark,3);
  ell(ctx,74,-62,22,16,'#1f2937',-0.3);circ(ctx,56,-74,12,'#1f2937');
  poly(ctx,[[46,-76],[30,-70],[46,-66]],'#f59e0b');circ(ctx,53,-77,3,'#f87171');
  poly(ctx,[[92,-56],[116,-42],[94,-40]],'#111827');},
spider(ctx,P){for(const d of[-1,1])for(let i=0;i<4;i++){ // 8 bent legs
    const hipY=-18+i*20,kneeX=d*(86+i*10),kneeY=-64+i*30;
    curve(ctx,[[d*34,hipY],[kneeX,kneeY],[d*(104+i*8),96]],P.deep,10-i);
    circ(ctx,kneeX,kneeY,8,P.dark);}
  ell(ctx,38,6,66,60,bodyGrad(ctx,P.main,38,6,68),0.25);outline(ctx,4.5);
  ell(ctx,52,-6,30,38,alpha(P.light,0.5),0.25);
  drawSeasonIcon(ctx,4,46,10,24);
  circ(ctx,-38,-14,42,bodyGrad(ctx,P.main,-38,-14,44));outline(ctx,4.5);
  for(const [ex,ey,er] of[[-62,-30,10],[-40,-38,8],[-20,-32,7],[-56,-8,6.5],[-30,-12,5.5]]){
    circ(ctx,ex,ey,er,'#7f1d1d');circ(ctx,ex-er*0.3,ey-er*0.3,er*0.32,'#fecaca');}
  for(const d of[-1,1])curve(ctx,[[-66+d*14,16],[-84+d*16,40],[-72+d*14,58]],'#e7e5e4',7);
  curve(ctx,[[-72,12],[-44,26],[-16,12]],'#14100c',5);
  speckles(ctx,109,38,6,50,46,12,alpha(P.dark,0.5),5);},
ogre(ctx,P){for(const d of[-1,1]){
    ctx.fillStyle=P.dark;ctx.fillRect(d*42-15,58,30,44);ell(ctx,d*42-6,104,21,9,P.deep);
    curve(ctx,[[d*62,-34],[d*102,6],[d*96,52]],P.main,26);
    circ(ctx,d*96,58,19,P.main);outline(ctx,3.5);}
  ctx.save();ctx.translate(102,44);ctx.rotate(0.5); // club
  poly(ctx,[[-11,62],[-20,-66],[0,-84],[20,-66],[11,62]],'#92400e','#451a03',3.5);
  speckles(ctx,113,0,-30,13,44,8,'rgba(69,26,3,0.7)',5);ctx.restore();
  blobBody(ctx,P,82,88,6);ell(ctx,0,34,54,52,'rgba(255,255,255,0.3)');
  circ(ctx,0,44,7,P.dark);
  poly(ctx,[[-56,74],[56,74],[44,104],[12,88],[-8,106],[-34,88]],'#365314',P.deep,3);
  circ(ctx,0,-96,40,bodyGrad(ctx,P.main,0,-96,42));outline(ctx,4);
  for(const d of[-1,1]){curve(ctx,[[d*30,-122],[d*58,-142],[d*52,-108]],'#e7e5e4',11);
    poly(ctx,[[d*38,-92],[d*66,-104],[d*44,-72]],P.main,P.dark,3);}
  angryEyes(ctx,-2,-104,19,10.5);ell(ctx,0,-88,13,9,P.dark);
  curve(ctx,[[-26,-66],[0,-56],[26,-66]],'#14100c',6);
  for(const dx of[-20,20])poly(ctx,[[dx-7,-62],[dx+7,-62],[dx,-82]],'#fff7ed');
  speckles(ctx,127,0,0,66,70,12,alpha(P.dark,0.4),6);},
barrel(ctx,P){for(const d of[-1,1]){
    ctx.fillStyle=P.deep;ctx.fillRect(d*36-13,66,26,36);ell(ctx,d*36-5,104,19,8,'#1c1917');
    curve(ctx,[[d*68,-24],[d*104,8],[d*98,48]],'#92400e',22);
    circ(ctx,d*98,54,17,'#b45309');outline(ctx,3.5);}
  ctx.beginPath();ctx.moveTo(-66,-72);ctx.quadraticCurveTo(-88,0,-66,78);
  ctx.quadraticCurveTo(0,96,66,78);ctx.quadraticCurveTo(88,0,66,-72);
  ctx.quadraticCurveTo(0,-88,-66,-72);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,'#b45309',0,0,95);ctx.fill();outline(ctx,4.5);
  for(const fx of[-44,-22,0,22,44])curve(ctx,[[fx,-76],[fx*1.28,0],[fx,80]],'rgba(69,26,3,0.55)',4);
  for(const fy of[-52,0,52]){ctx.beginPath();ctx.ellipse(0,fy,82-Math.abs(fy)*0.22,15,0,0,Math.PI);
    ctx.strokeStyle='#374151';ctx.lineWidth=11;ctx.stroke();}
  circ(ctx,0,-84,34,'#f2c49b');outline(ctx,3.5);
  angryEyes(ctx,-2,-90,16,9.5);ell(ctx,0,-74,12,8,'#e8a87c');
  curve(ctx,[[-18,-58],[0,-66],[18,-58]],'#7c2d12',5);
  for(const dx of[-13,13])poly(ctx,[[dx-5,-62],[dx+5,-62],[dx,-48]],'#fff7ed');
  ctx.fillStyle='#d6c7a8';ctx.fillRect(-17,-130,34,22);outline(ctx,3);
  ell(ctx,0,-130,20,7,'#e8dcc0');
  circ(ctx,-34,30,9,'#374151');line(ctx,[[-34,30],[-52,44]],'#374151',8);
  circ(ctx,-56,58,5,'#fbbf24');circ(ctx,-50,74,4,'#fbbf24');
  ell(ctx,30,-34,20,12,'rgba(255,251,235,0.75)');circ(ctx,48,-44,11,'rgba(255,251,235,0.75)');},
imp(ctx,P){for(const d of[-1,1]){ctx.beginPath();
    ctx.moveTo(d*30,-34);ctx.quadraticCurveTo(d*96,-96,d*128,-78);
    ctx.quadraticCurveTo(d*104,-44,d*118,-16);ctx.quadraticCurveTo(d*84,-30,d*76,6);
    ctx.quadraticCurveTo(d*48,-12,d*30,-34);ctx.closePath();
    ctx.fillStyle=shade(P.main,0.62);ctx.fill();outline(ctx,3.5);}
  curve(ctx,[[36,62],[92,84],[112,40]],P.dark,9);
  poly(ctx,[[112,18],[96,44],[126,46]],P.main,P.dark,2.5);
  blobBody(ctx,P,54,64,18);
  for(const d of[-1,1]){curve(ctx,[[d*44,-6],[d*80,22],[d*88,52]],P.main,15);
    for(let i=0;i<3;i++)line(ctx,[[d*88,52],[d*(96+i*7),70]],'#e7e5e4',4.5);
    ell(ctx,d*30,102,17,8,P.deep);}
  circ(ctx,0,-66,40,bodyGrad(ctx,P.main,0,-66,42));outline(ctx,4);
  for(const d of[-1,1]){curve(ctx,[[d*26,-96],[d*56,-126],[d*44,-88]],'#e7e5e4',11);
    poly(ctx,[[d*38,-66],[d*68,-80],[d*46,-44]],P.main,P.dark,3);}
  angryEyes(ctx,-2,-72,18,11,'#facc15');
  curve(ctx,[[-24,-42],[0,-30],[24,-42]],'#450a0a',6);
  for(const dx of[-18,-6,8,19])poly(ctx,[[dx-4.5,-40],[dx+4.5,-40],[dx,-26]],'#fff7ed');
  drawIcon(ctx,'fire',-92,30,26,'#f97316');},
pumpkin(ctx,P){for(const d of[-1,1]){
    curve(ctx,[[d*62,-6],[d*104,22],[d*98,64]],'#365314',15);
    for(let i=0;i<3;i++)curve(ctx,[[d*98,64],[d*(110+i*8),84],[d*(100+i*10),98]],'#365314',6);
    ell(ctx,d*38,104,20,9,'#365314');}
  ell(ctx,0,8,88,84,bodyGrad(ctx,P.main,0,8,90));outline(ctx,4.5);
  for(const fx of[-58,-30,0,30,58])
    curve(ctx,[[fx*0.72,-66],[fx*1.18,8],[fx*0.72,82]],alpha('#7c2d12',0.65),5);
  curve(ctx,[[0,-72],[8,-104],[30,-112]],'#365314',13);
  leaf(ctx,44,-104,34,16,0.9,'#4ade80','#166534');
  for(const d of[-1,1]){poly(ctx,[[d*44,-34],[d*14,-34],[d*30,-8]],'#451a03');
    circ(ctx,d*29,-24,6,'#fde047');}
  poly(ctx,[[0,-2],[-10,16],[10,16]],'#451a03');
  ctx.beginPath();ctx.moveTo(-52,30);
  for(let i=0;i<6;i++){ctx.lineTo(-52+(i+0.5)*17.3,52);ctx.lineTo(-52+(i+1)*17.3,30);}
  ctx.quadraticCurveTo(0,66,-52,30);ctx.closePath();ctx.fillStyle='#451a03';ctx.fill();
  ctx.beginPath();ctx.moveTo(-44,36);
  for(let i=0;i<5;i++){ctx.lineTo(-44+(i+0.5)*17.6,50);ctx.lineTo(-44+(i+1)*17.6,36);}
  ctx.closePath();ctx.fillStyle=alpha('#fde047',0.85);ctx.fill();
  speckles(ctx,131,0,20,70,62,12,alpha(P.dark,0.45),6);},
witch(ctx,P){ctx.save();ctx.translate(84,10);ctx.rotate(0.62);
    line(ctx,[[0,104],[0,-88]],'#78350f',8);
    for(let i=0;i<7;i++)line(ctx,[[0,96],[-26+i*9,148]],i%2?'#d97706':'#f59e0b',6);
    ctx.restore();
  ctx.beginPath();ctx.moveTo(0,-72);
  ctx.bezierCurveTo(-52,-48,-72,40,-84,108);
  ctx.quadraticCurveTo(-40,88,-14,110);ctx.quadraticCurveTo(14,88,42,110);
  ctx.quadraticCurveTo(66,88,84,106);ctx.bezierCurveTo(70,30,50,-50,0,-72);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,P.main,0,0,100);ctx.fill();outline(ctx,4.5);
  for(const fx of[-40,-12,18,46])curve(ctx,[[fx*0.55,-36],[fx,36],[fx*1.3,100]],'rgba(0,0,0,0.4)',4.5);
  curve(ctx,[[38,-34],[70,-8],[82,26]],shade(P.main,0.8),16);
  circ(ctx,84,30,10,'#d8c7a8');outline(ctx,2.5);
  curve(ctx,[[-38,-30],[-72,-6],[-88,30]],shade(P.main,0.8),16);
  line(ctx,[[-88,30],[-96,-16]],'#365314',6);
  for(let i=0;i<9;i++){const a=(i/9)*TAU;
    line(ctx,[[-96,-24],[-96+Math.cos(a)*17,-24+Math.sin(a)*17]],'#e879f9',4);}
  circ(ctx,-96,-24,10,'#a21caf');
  circ(ctx,0,-92,34,'#d8c7a8');outline(ctx,3.5);
  poly(ctx,[[-6,-88],[-34,-74],[-4,-72]],'#c9b18c','rgba(8,12,8,0.4)',2.5);
  angryEyes(ctx,2,-100,15,8.5,'#a21caf');
  curve(ctx,[[-12,-64],[2,-58],[16,-64]],'#7c2d12',4);circ(ctx,18,-70,4,'#57534e');
  for(const d of[-1,1])curve(ctx,[[d*28,-78],[d*44,-30],[d*38,16]],'#e7e5e4',9);
  ell(ctx,0,-118,62,14,shade(P.main,0.55));outline(ctx,3.5);
  ctx.beginPath();ctx.moveTo(-34,-118);ctx.quadraticCurveTo(-26,-178,16,-196);
  ctx.quadraticCurveTo(30,-164,36,-118);ctx.closePath();
  ctx.fillStyle=shade(P.main,0.66);ctx.fill();outline(ctx,3.5);
  ctx.fillStyle='#f59e0b';ctx.fillRect(-35,-132,72,12);
  ctx.strokeStyle='#92400e';ctx.lineWidth=3;ctx.strokeRect(-9,-132,18,12);},
machine(ctx,P){for(const d of[-1,1]){rr2(ctx,d*62-34,66,68,38,16,'#1f2937');outline(ctx,3.5);
    for(let i=0;i<3;i++)circ(ctx,d*62-20+i*20,85,9,'#4b5563');}
  poly(ctx,[[-78,72],[-86,-44],[-40,-84],[52,-84],[86,-40],[78,72]],
    bodyGrad(ctx,P.main,0,0,95),'rgba(8,12,8,0.65)',4.5);
  for(const [rx,ry] of[[-64,-58],[64,-58],[-70,52],[70,52],[0,-72]])circ(ctx,rx,ry,5.5,'#d1d5db');
  rr2(ctx,-52,6,104,52,10,'#1c0a06');outline(ctx,4);
  const fg=ctx.createRadialGradient(0,32,6,0,32,52);
  fg.addColorStop(0,'#fde047');fg.addColorStop(0.6,'#f97316');fg.addColorStop(1,'rgba(220,38,38,0)');
  ctx.fillStyle=fg;ctx.fillRect(-52,6,104,52);
  for(let i=0;i<6;i++){poly(ctx,[[-48+i*17,8],[-40+i*17,8],[-44+i*17,24]],'#d1d5db');
    poly(ctx,[[-48+i*17,56],[-40+i*17,56],[-44+i*17,42]],'#d1d5db');}
  circ(ctx,-26,-44,13,'#fde047');outline(ctx,3.5);
  circ(ctx,26,-44,13,'#fde047');outline(ctx,3.5);
  circ(ctx,-29,-44,5.5,'#7f1d1d');circ(ctx,23,-44,5.5,'#7f1d1d');
  line(ctx,[[-44,-62],[-12,-54]],'#14100c',7);line(ctx,[[44,-62],[12,-54]],'#14100c',7);
  for(const d of[-1,1]){ctx.fillStyle='#374151';ctx.fillRect(d*58-11,-128,22,52);
    ell(ctx,d*58,-128,13,6,'#6b7280');
    for(let i=0;i<3;i++)circ(ctx,d*58+(i-1)*13,-148-i*22,13+i*6,`rgba(156,163,175,${0.5-i*0.13})`);}
  curve(ctx,[[-72,-20],[-104,6],[-108,34]],P.dark,18);
  ctx.save();ctx.translate(-112,44);ctx.beginPath();
  for(let i=0;i<28;i++){const a=(i/28)*TAU,d=i%2?40:50;
    const px=Math.cos(a)*d,py=Math.sin(a)*d;i?ctx.lineTo(px,py):ctx.moveTo(px,py);}
  ctx.closePath();ctx.fillStyle='#d1d5db';ctx.fill();outline(ctx,3.5);
  circ(ctx,0,0,13,'#6b7280');circ(ctx,0,0,5.5,'#1f2937');ctx.restore();
  curve(ctx,[[76,-16],[108,14],[102,52]],P.dark,18);
  for(let i=0;i<3;i++)curve(ctx,[[102,52],[118+i*8,72],[108+i*10,88]],'#d1d5db',6);},
bloom(ctx,P){for(const d of[-1,1]){
    curve(ctx,[[d*26,40],[d*84,30],[d*104,-14]],'#365314',14);
    leaf(ctx,d*104,-26,40,18,d*0.7,P.main,P.dark);
    curve(ctx,[[d*18,84],[d*52,104],[d*78,98]],P.deep,11);}
  curve(ctx,[[0,104],[-8,30],[0,-30]],'#365314',26);
  leaf(ctx,-34,58,44,20,-1.1,'#4ade80','#166534');
  leaf(ctx,36,74,40,18,1.1,'#22c55e','#166534');
  for(let i=0;i<9;i++){const a=(i/9)*TAU;
    leaf(ctx,Math.cos(a)*58,-72+Math.sin(a)*50,66,30,a+Math.PI/2,
      i%2?shade(P.main,1.25):P.main,P.dark);}
  circ(ctx,0,-72,50,bodyGrad(ctx,shade(P.main,0.8),0,-72,52));outline(ctx,4.5);
  speckles(ctx,137,0,-72,38,38,14,alpha(P.dark,0.55),5);
  angryEyes(ctx,-2,-92,21,11,'#fde047');ell(ctx,0,-48,26,17,'#450a0a');
  for(let i=0;i<5;i++){poly(ctx,[[-22+i*11,-62],[-16+i*11,-62],[-19+i*11,-48]],'#fff7ed');
    poly(ctx,[[-22+i*11,-34],[-16+i*11,-34],[-19+i*11,-46]],'#fff7ed');}
  for(let i=0;i<8;i++)circ(ctx,-96+hash(i*29)*192,-140+hash(i*31)*170,3.4,alpha(P.light,0.85));},
crown(ctx,P){poly(ctx,[[-40,-64],[44,-64],[104,110],[-100,110]],shade('#7f1d1d',0.9));
  for(let i=0;i<8;i++)circ(ctx,-70+hash(i*37)*140,-20+hash(i*41)*110,5,'rgba(255,255,255,0.5)');
  ctx.beginPath();ctx.moveTo(0,-78);
  ctx.bezierCurveTo(-56,-56,-72,30,-80,108);ctx.quadraticCurveTo(0,88,80,108);
  ctx.bezierCurveTo(70,26,54,-54,0,-78);ctx.closePath();
  ctx.fillStyle=bodyGrad(ctx,P.main,0,0,100);ctx.fill();outline(ctx,4.5);
  poly(ctx,[[-30,-62],[30,-62],[44,96],[-44,96]],'rgba(254,243,199,0.92)');
  speckles(ctx,139,0,20,30,66,10,'rgba(69,26,3,0.55)',4);
  curve(ctx,[[42,-36],[78,-10],[92,30]],shade(P.main,0.8),17);
  circ(ctx,94,34,11,'#e8c39e');outline(ctx,2.5);
  line(ctx,[[94,34],[104,-62]],'#92400e',7);
  circ(ctx,106,-76,17,'#e879f9');outline(ctx,3.5);circ(ctx,100,-82,5.5,'rgba(255,255,255,0.8)');
  curve(ctx,[[-42,-32],[-76,-4],[-84,34]],shade(P.main,0.8),17);
  circ(ctx,-86,38,17,'#f59e0b');outline(ctx,3.5);leaf(ctx,-86,38,15,8,0.4,'#92400e');
  circ(ctx,0,-96,38,'#e8c39e');outline(ctx,3.5);
  ctx.beginPath();ctx.moveTo(-32,-78);ctx.quadraticCurveTo(-26,-18,0,6);
  ctx.quadraticCurveTo(26,-18,32,-78);ctx.quadraticCurveTo(0,-62,-32,-78);ctx.closePath();
  ctx.fillStyle='#78716c';ctx.fill();outline(ctx,3);
  for(const fx of[-18,-6,8,20])curve(ctx,[[fx,-66],[fx*0.7,-30],[fx*0.4,-6]],'rgba(41,37,36,0.6)',3.5);
  leaf(ctx,-20,-34,20,9,-0.8,'#a3a380',P.deep);leaf(ctx,22,-26,18,8,0.9,'#65a30d',P.deep);
  angryEyes(ctx,-2,-104,17,9.5);ell(ctx,0,-90,10,7,'#d8a97e');
  drawIcon(ctx,'crown',0,-146,46,'#f59e0b');},
vortex(ctx,P){const seasonCols=['#4ade80','#facc15','#fb923c','#7dd3fc'];
  for(let ring=0;ring<3;ring++){const R=104-ring*30;
    for(let i=0;i<14;i++){const a=(i/14)*TAU+ring*0.55;
      const x=Math.cos(a)*R,y=-18+Math.sin(a)*R*0.94,col=seasonCols[(i+ring)%4];
      if(ring===0)leaf(ctx,x,y,30,14,a+2.2,col,shade(col,0.55));
      else if(ring===1)circ(ctx,x,y,8.5,col);
      else drawSeasonIcon(ctx,(i+ring)%4,x,y,13);}
    ctx.beginPath();ctx.arc(0,-18,R,0,TAU);
    ctx.strokeStyle=alpha(seasonCols[ring],0.4);ctx.lineWidth=5;ctx.stroke();}
  const g=ctx.createRadialGradient(0,-18,4,0,-18,58);
  g.addColorStop(0,'#ffffff');g.addColorStop(0.5,'#e0e7ff');g.addColorStop(1,'rgba(165,180,252,0)');
  circ(ctx,0,-18,58,g);
  ell(ctx,0,-18,30,38,'#f8fafc');outline(ctx,4);
  circ(ctx,-4,-18,16,'#312e81');circ(ctx,-4,-18,7.5,'#0b1026');circ(ctx,-9,-25,3.6,'#ffffff');
  line(ctx,[[-34,-58],[-10,-48]],'#312e81',7);line(ctx,[[34,-58],[10,-48]],'#312e81',7);
  for(let i=0;i<10;i++){const a=hash(i*43)*TAU,R=118+hash(i*47)*26;
    circ(ctx,Math.cos(a)*R,-18+Math.sin(a)*R*0.9,3+hash(i)*4,seasonCols[i%4]);}
  void P;},
});
// one enemy + elite/boss aura
export function drawEnemyArt(ctx,def,x,y,scale=1,opts={}){
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  shadow(ctx,0,112,def.tier==='boss'?112:92);
  if(def.tier!=='normal'){const aura=def.tier==='boss'?'#e879f9':'#f59e0b';
    const g=ctx.createRadialGradient(0,-20,30,0,-20,158);
    g.addColorStop(0,alpha(aura,0.34));g.addColorStop(1,alpha(aura,0));
    ctx.fillStyle=g;ctx.fillRect(-160,-180,320,320);
    ctx.beginPath();ctx.arc(0,-14,132,0,TAU);
    ctx.strokeStyle=alpha(aura,0.85);ctx.lineWidth=5;ctx.setLineDash([16,11]);
    ctx.lineDashOffset=-(opts.now||0)/40;ctx.stroke();ctx.setLineDash([]);}
  if(opts.dead)ctx.globalAlpha=0.32;
  (SHAPES[def.shape]||SHAPES.golem)(ctx,pal(def.color));
  ctx.restore();}
export const SHAPE_NAMES=Object.keys(SHAPES);
export {poly};
// card vignette art
const SEASON_SKY=[['#0c4a3e','#4ade80'],['#7c4a03','#facc15'],['#7c2d12','#fb923c'],
  ['#0c2d48','#7dd3fc'],['#26261a','#78716c']];
function nameSeed(name){let h=0;for(const ch of name)h=(h*31+ch.charCodeAt(0))%9973;return h;}
export function drawCardArt(ctx,card,season,x,y,w,h){
  const seed=nameSeed(card.name);
  ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.clip();
  const [deep,bright]=SEASON_SKY[season];
  const sky=ctx.createLinearGradient(x,y,x,y+h);
  sky.addColorStop(0,deep);sky.addColorStop(1,shade(bright,0.72));
  ctx.fillStyle=sky;ctx.fillRect(x,y,w,h);
  const sx=x+w*(0.24+hash(seed)*0.5),sy=y+h*0.3;
  const halo=ctx.createRadialGradient(sx,sy,2,sx,sy,h*0.75);
  halo.addColorStop(0,alpha('#fef9c3',0.8));halo.addColorStop(1,alpha('#fef9c3',0));
  ctx.fillStyle=halo;ctx.fillRect(x,y,w,h);
  circ(ctx,sx,sy,h*0.17,season===3||season===4?'#e0f2fe':'#fef08a');
  ctx.beginPath();ctx.moveTo(x,y+h);
  for(let i=0;i<=6;i++)ctx.lineTo(x+(w/6)*i,y+h*(0.72-Math.abs(Math.sin(i*1.4+seed))*0.16));
  ctx.lineTo(x+w,y+h);ctx.closePath();ctx.fillStyle=alpha(deep,0.75);ctx.fill();
  ctx.fillStyle=shade(deep,0.62);ctx.fillRect(x,y+h*0.84,w,h*0.16);
  tree(ctx,x+w*0.1,y+h*0.88,h*0.52,alpha(deep,0.9),season===3?'pine':'oak',seed);
  tree(ctx,x+w*0.92,y+h*0.9,h*0.44,alpha(deep,0.9),season===4?'bare':'pine',seed+4);
  const cx=x+w/2,cy=y+h*0.52,u=h/64,kind=card.kind;
  const slash=(ox,oy,sc,col)=>{
    ctx.save();ctx.translate(cx+ox*u,cy+oy*u);ctx.scale(sc*u,sc*u);ctx.rotate(0.72);
    poly(ctx,[[0,-34],[6,-16],[4.5,14],[-4.5,14],[-6,-16]],col,'rgba(8,12,8,0.55)',1.6);
    ctx.fillStyle='#92400e';ctx.fillRect(-13,14,26,5);ctx.fillRect(-3,19,6,11);
    circ(ctx,0,33,4.5,'#f59e0b');ctx.restore();
    ctx.beginPath();ctx.arc(cx+ox*u,cy+oy*u,30*sc*u,-2.4,-0.7);
    ctx.strokeStyle='rgba(255,255,255,0.75)';ctx.lineWidth=3.4*u;ctx.stroke();};
  if(card.type==='curse'||season===4){
    drawSeasonIcon(ctx,4,cx,cy-4*u,24*u);
    for(const d of[-1,1]){ctx.fillStyle='#e7e5e4';
      ctx.fillRect(cx+d*34*u-3*u,cy+16*u,6*u,13*u);
      ctx.beginPath();ctx.arc(cx+d*34*u,cy+17*u,13*u,Math.PI,TAU);ctx.closePath();
      ctx.fillStyle='#a78bfa';ctx.fill();outline(ctx,2);
      speckles(ctx,seed+d,cx+d*34*u,cy+10*u,9*u,5*u,4,'rgba(255,255,255,0.85)',2.4*u);}}
  else if(kind==='dmgMulti'){slash(-24,-4,0.82,'#e2e8f0');slash(2,-12,1.05,'#f8fafc');
    slash(27,-2,0.82,'#cbd5e1');
    if(card.aoe)for(let i=0;i<5;i++)leaf(ctx,x+w*(0.14+i*0.18),y+h*0.8,11*u,5*u,i*1.3,bright,deep);}
  else if(kind.startsWith('dmg')){slash(0,-6,1.18,'#f8fafc');
    if(kind==='dmgPoison')drawIcon(ctx,'flask',cx+30*u,cy+16*u,15*u);
    else if(kind==='dmgHeal')drawIcon(ctx,'heart',cx+31*u,cy+15*u,14*u,'#f87171');
    else if(kind==='dmgEnergy')drawIcon(ctx,'bolt',cx+31*u,cy+14*u,15*u,'#fde047');
    else if(kind==='dmgWeak')drawIcon(ctx,'weak',cx+31*u,cy+15*u,13*u,'#c4b5fd');
    else if(kind==='dmgVuln')drawIcon(ctx,'vuln',cx+31*u,cy+15*u,14*u,'#fda4af');
    else if(kind==='dmgBlk')drawIcon(ctx,'shield',cx+31*u,cy+15*u,14*u,'#7dd3fc');
    else if(kind==='dmgDraw')drawIcon(ctx,'deck',cx+31*u,cy+15*u,14*u,'#fde68a');
    if(card.aoe){ell(ctx,cx,y+h*0.88,w*0.42,h*0.07,'rgba(255,255,255,0.35)');
      ell(ctx,cx,y+h*0.88,w*0.3,h*0.045,'rgba(255,255,255,0.4)');}}
  else if(kind.startsWith('blk')){drawIcon(ctx,'shield',cx,cy-2*u,30*u,'#38bdf8');
    if(kind==='blkPoison')drawIcon(ctx,'flask',cx+32*u,cy+16*u,14*u);
    else if(kind==='blkStr')drawIcon(ctx,'str',cx+32*u,cy+15*u,13*u,'#fb923c');
    else if(kind==='blkDraw')drawIcon(ctx,'deck',cx+32*u,cy+15*u,14*u,'#fde68a');}
  else if(kind==='poison'||kind==='poisonDraw'){drawIcon(ctx,'flask',cx,cy,30*u);
    for(let i=0;i<6;i++)circ(ctx,cx-34*u+hash(seed+i)*68*u,cy-26*u+hash(seed+i*3)*30*u,3.4*u,'rgba(163,230,53,0.8)');}
  else if(kind==='weak'||kind==='weakVuln'){
    leaf(ctx,cx,cy-8*u,34*u,16*u,2.6,'#a78bfa','#4c1d95');
    drawIcon(ctx,'weak',cx+30*u,cy+18*u,14*u,'#c4b5fd');
    if(kind==='weakVuln')drawIcon(ctx,'vuln',cx-32*u,cy+18*u,14*u,'#fda4af');}
  else if(kind==='vuln')drawIcon(ctx,'vuln',cx,cy,30*u,'#fb7185');
  else if(kind==='draw'||kind==='energyDraw'||kind==='healDraw'){
    for(let i=-1;i<=1;i++){ctx.save();ctx.translate(cx+i*21*u,cy+Math.abs(i)*5*u);ctx.rotate(i*0.32);
      rr2(ctx,-15*u,-24*u,30*u,46*u,4*u,i===0?'#fef3c7':'#fde68a');outline(ctx,2);
      leaf(ctx,0,-2*u,13*u,6*u,0.4,bright,deep);ctx.restore();}
    if(kind==='energyDraw')drawIcon(ctx,'bolt',cx+34*u,cy+18*u,13*u,'#fde047');
    if(kind==='healDraw')drawIcon(ctx,'heart',cx+34*u,cy+18*u,13*u,'#f87171');}
  else if(kind==='energy'){drawSeasonIcon(ctx,1,cx,cy,30*u);
    drawIcon(ctx,'bolt',cx+32*u,cy+18*u,14*u,'#fde047');}
  else if(kind==='heal'){drawIcon(ctx,'heart',cx,cy-4*u,27*u,'#f87171');
    leaf(ctx,cx-30*u,cy+18*u,20*u,9*u,-0.9,'#4ade80','#166534');
    leaf(ctx,cx+30*u,cy+18*u,20*u,9*u,0.9,'#86efac','#166534');}
  else if(kind==='str'){drawSeasonIcon(ctx,0,cx,cy-6*u,28*u);
    drawIcon(ctx,'str',cx+33*u,cy+16*u,14*u,'#fb923c');
    drawIcon(ctx,'str',cx-33*u,cy+16*u,14*u,'#fb923c');}
  else if(card.type==='power'){
    ctx.beginPath();ctx.arc(cx,cy,34*u,0,TAU);
    ctx.strokeStyle=alpha('#fde68a',0.9);ctx.lineWidth=4*u;ctx.stroke();
    ctx.beginPath();ctx.arc(cx,cy,27*u,0,TAU);
    ctx.strokeStyle=alpha('#fde68a',0.45);ctx.lineWidth=2.4*u;ctx.stroke();
    const motif={pStr:'str',pBlock:'shield',pDraw:'deck',pAutumn:'leaf',pThorns:'weak',
      pEnergy:'bolt',pPoison:'flask',pHeal:'heart',pCompost:'compost',pShuffle:'shuffle'}[kind]||'star';
    if(motif==='leaf')drawSeasonIcon(ctx,2,cx,cy,22*u);
    else drawIcon(ctx,motif,cx,cy,20*u,'#fde68a');
    for(let i=0;i<8;i++){const a=(i/8)*TAU+hash(seed)*2;
      circ(ctx,cx+Math.cos(a)*34*u,cy+Math.sin(a)*34*u,2.6*u,'#fde68a');}}
  else drawIcon(ctx,'star',cx,cy,26*u,'#fde68a');
  for(let i=0;i<9;i++){const px=x+hash(seed+i*7)*w,py=y+hash(seed+i*11)*h*0.8;
    if(season===3)circ(ctx,px,py,2.2,'rgba(255,255,255,0.9)');
    else leaf(ctx,px,py,8,3.6,hash(seed+i)*3,alpha(bright,0.85));}
  ctx.restore();ctx.beginPath();ctx.roundRect(x,y,w,h,9);
  ctx.strokeStyle='rgba(0,0,0,0.55)';ctx.lineWidth=2;ctx.stroke();}
// event medallion art
const EVENT_MOTIF=[[/Well/,'moon'],[/Merchant|Market|Shop/,'shop'],[/Oak|Orchard|Tree/,'sprout'],
  [/Pond|Conservatory|Spring|Rain|Thunder/,'heart'],[/Mushroom|Rot|Compost|Gravedigger/,'skull'],
  [/Greenhouse|Beehive|Beekeeper|Firefly/,'star'],[/Oracle|Rift|Sundial/,'shuffle'],
  [/Scarecrow|Duel/,'sword'],[/Starfruit|Meteor/,'star'],[/Monk|Pruning/,'sword'],
  [/Vault|Crown|Amber/,'crown'],[/Grafting/,'sprout'],[/Winter/,'snow'],
  [/Elderberry/,'flask'],[/Hot/,'fire']];
export function drawEventArt(ctx,ev,x,y,r){
  const g=ctx.createRadialGradient(x-r*0.3,y-r*0.35,r*0.15,x,y,r);
  g.addColorStop(0,'#4c1d95');g.addColorStop(1,'#1e1033');circ(ctx,x,y,r,g);
  ctx.beginPath();ctx.arc(x,y,r,0,TAU);
  ctx.strokeStyle='#c084fc';ctx.lineWidth=Math.max(2.5,r*0.07);ctx.stroke();
  ctx.beginPath();ctx.arc(x,y,r*0.84,0,TAU);
  ctx.strokeStyle='rgba(192,132,252,0.45)';ctx.lineWidth=Math.max(1.4,r*0.035);ctx.stroke();
  const motif=(EVENT_MOTIF.find(([re])=>re.test(ev.name))||[null,'question'])[1];
  if(motif==='sprout')drawSeasonIcon(ctx,0,x,y,r*0.55);
  else if(motif==='snow')drawSeasonIcon(ctx,3,x,y,r*0.55);
  else drawIcon(ctx,motif,x,y,r*0.52,'#e9d5ff');
  for(let i=0;i<7;i++){const a=(i/7)*TAU+0.4;
    circ(ctx,x+Math.cos(a)*r*0.84,y+Math.sin(a)*r*0.84,r*0.045,'#e9d5ff');}}
