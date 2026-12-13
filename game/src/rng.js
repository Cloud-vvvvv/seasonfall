// Deterministic seeded RNG (mulberry32): same seed = same run.
export function hashSeed(str){let h=2166136261>>>0;
  for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619);}
  return h>>>0;}
export class Rng{
  constructor(seed){this.s=(typeof seed==='string'?hashSeed(seed):seed>>>0)||1;}
  next(){this.s=(this.s+0x6D2B79F5)>>>0;let t=this.s;
    t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);
    return((t^(t>>>14))>>>0)/4294967296;}
  int(n){return Math.floor(this.next()*n);}
  range(a,b){return a+this.int(b-a+1);}
  pick(arr){return arr[this.int(arr.length)];}
  shuffle(arr){const a=arr.slice();
    for(let i=a.length-1;i>0;i--){const j=this.int(i+1);[a[i],a[j]]=[a[j],a[i]];}
    return a;}
  sample(arr,n){return this.shuffle(arr).slice(0,n);}}
export function dailySeed(date=new Date()){
  const p=(n)=>String(n).padStart(2,'0');
  return `seasonfall-${date.getFullYear()}-${p(date.getMonth()+1)}-${p(date.getDate())}`;}
