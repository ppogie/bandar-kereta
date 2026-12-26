// Lumba Pantai: empat lorong pasir di tepi laut. Fizik dan peraturan sahaja, tiada grafik.
export const PL=760, LZ=[-4.6,-1.55,1.5,4.55], TEPI=7, MUL=[.9,.96,1.02,1.08];
// kebolehan setiap kereta pantai
export const BOLEH={ombak:['Lompat tinggi','Terbang lebih jauh dari tanjakan'],ketam:['Lincah','Tukar lorong paling pantas'],camar:['Pasir kering','Tidak perlahan di pasir lembut'],pari:['Redah ombak','Air laut tidak memperlahankan'],jerung:['Turbo ganas','Turbo lebih laju dan lama']};
export const PUS=[
 {n:'Pantai Pagi',v:18.4,q:.45,T:7.2,jr:27,ops:[['Pak Ngah Jala','ombak',4],['Mek Kerang','ketam',14],['Awang Dayung','ombak',11]]},
 {n:'Jeti Nelayan',v:19.8,q:.58,T:6.6,jr:25,ops:[['Tok Bilis','ketam',5],['Cik Camar','camar',1],['Abang Pukat','ombak',2]]},
 {n:'Angin Kencang',v:21.5,q:.7,T:6,jr:23,ops:[['Laila Layar','camar',15],['Ucop Umpan','pari',11],['Mek Ketam','ketam',0]]},
 {n:'Air Pasang',v:23.4,q:.8,T:5.2,jr:22,ops:[['Kapten Pari','pari',10],['Si Gigi Emas','jerung',3],['Tengku Tiram','camar',19]]},
 {n:'Raja Pantai',v:25.3,q:.9,T:4.8,jr:21,ops:[['Raja Jerung','jerung',16],['Puteri Karang','pari',8],['Panglima Sepit','ketam',13]]}];
const sm=t=>t<=0?0:t>=1?1:t*t*(3-2*t);
// ombak: tepi air bergerak masuk ke lorong. Setiap ombak ketiga besar dan menutup dua lorong
export function tepi(t,T){ const k=Math.floor(t/T), u=t/T-k, big=k%3===2, a=t<0?0:big?7.4:4.2; return {e:TEPI-a*(sm((u-.42)/.16)-sm((u-.72)/.24)),big,k,awas:u>.2&&u<.44,u}; }
export function bina(lv,seed){ const P=PUS[lv]; let s=(seed*7919+lv*104729+17)%2147483647; const R=()=>(s=s*16807%2147483647)/2147483647, O=[]; let akhir=-1;
  for(let x=58,i=0;x<PL-30;x+=P.jr,i++){ const j=R(), l=R()*4|0, add=(k,dx,l)=>O.push({k,x:x+dx,l,ada:true});
    if(i%5===4){ add('lompat',0,l); for(let q=0;q<3;q++) add('kerang',7+q*2.6,l); add('istana',10,(l+1)%4); add('kayu',10,l); }
    else if(j<.3){ add('kelapa',0,l===akhir?(l+1)%4:l); add(R()<.5?'istana':'kayu',4,(l+2)%4); }
    else if(j<.5){ for(let q=0;q<4;q++) add('kerang',q*2.6,l); add('kayu',4,(l+1)%4); if(lv>1) add('istana',6,(l+3)%4); }
    else { const n=1+(R()<.35+lv*.13?1:0)+(lv>2&&R()<.3?1:0), kosong=l; let c=0; for(let q=1;q<4&&c<n;q++){ add(['istana','kayu','payung'][R()*3|0],R()*3,(kosong+q)%4); c++; } if(R()<.45) add('kerang',1,kosong); }
    akhir=l; }
  return O; }
export function baru(lv,saya,seed){ const P=PUS[lv], M=[2,0,1,3], mk=(q,i)=>({...q,i,l:M[i],z:LZ[M[i]],x:-i*.0,y:0,vy:0,v:0,vz:0,tb:0,tk:1,inv:0,wet:0,hit:0,fin:0,think:i*.07,kr:0,udara:0});
  return {lv,P,O:bina(lv,seed),t:-3.2,ev:[],end:false,r:[mk({...saya,me:true,vm:19.4+4.4*(saya.pow-1)},0),...P.ops.map(([nama,type,paint],i)=>mk({nama,type,paint,vm:P.v*(1-.018*i),q:P.q},i+1))]}; }
export function tukar(d,r,a){ if(d.t<0||r.fin) return false; const l=r.l+a; if(l<0||l>3) return false; if(d.r.some(o=>o!==r&&!o.fin&&o.l===l&&Math.abs(o.x-r.x)<3.5&&Math.abs(o.y-r.y)<.8)){ d.ev.push({k:'gesel',r}); r.v*=.97; r.vz+=a*4; return false; } r.l=l; d.ev.push({k:'tukar',r}); return true; }
export function turbo(d,r){ if(d.t<0||r.fin||r.tb>0||r.tk<1) return false; r.tk--; r.tb=r.type==='jerung'?1.75:1.35; d.ev.push({k:'turbo',r}); return true; }
function fikir(d,r){ // lawan: pilih lorong paling elok di depan
  const w=tepi(d.t+.7,d.P.T), nx=l=>{ let s=r.type==='camar'?1.03:MUL[l]; s*=6; if(w.e<LZ[l]+1.1&&r.type!=='pari') s-=5; for(const o of d.O){ const a=o.x-r.x; if(!o.ada||o.l!==l||a<-1||a>r.v*1.25) continue; if(['istana','kayu','payung'].includes(o.k)) s-=6; else if(o.k==='kelapa') s+=1.6; else if(o.k==='kerang') s+=.15; else if(o.k==='lompat') s+=.5; } for(const o of d.r) if(o!==r&&!o.fin&&o.l===l&&o.x>r.x-3&&o.x<r.x+7) s-=1.4; return s; };
  if(Math.random()>r.q) return; let b=r.l, bs=nx(r.l)+.25; for(const l of[r.l-1,r.l+1]) if(l>=0&&l<4&&nx(l)>bs){ b=l; bs=nx(l); } if(b!==r.l) tukar(d,r,b-r.l); if(r.tk>0&&r.tb<=0&&bs>5&&Math.random()<.12) turbo(d,r); }
export function langkah(d,dt){ d.ev=[]; const a=Math.ceil(d.t); d.t+=dt; if(d.t<0){ if(Math.ceil(d.t)!==a) d.ev.push({k:'kira',n:-Math.ceil(d.t)+1}); return d.ev; } if(d.t-dt<0) d.ev.push({k:'mula'});
  const w=tepi(d.t,d.P.T), me=d.r[0]; if(w.awas&&d.awas!==w.k){ d.awas=w.k; d.ev.push({k:'awas',big:w.big}); }
  for(const r of d.r){ if(!r.me&&!r.fin&&(r.think-=dt)<=0){ r.think=.16; fikir(d,r); }
    const wet=r.y<.35&&r.z+.75>w.e; if(wet&&r.wet<=0) d.ev.push({k:'air',r}); r.wet=wet?.25:Math.max(0,r.wet-dt); r.basah=wet;
    let m=r.type==='camar'?Math.max(1.03,MUL[r.l]):MUL[r.l]; if(wet) m=r.type==='pari'?1.06:.56; if(r.y>.05) m=1.08; if(r.tb>0){ r.tb-=dt; m*=r.type==='jerung'?1.5:1.34; } if(!r.me) m*=1+Math.max(-.05,Math.min(.05,(me.x-r.x)/420));
    const vt=r.fin?r.vm*.45:r.vm*m; r.v+=(vt-r.v)*(1-Math.exp(-dt*(r.v<vt?1.25:2.8)));
    // jangan tembus kereta di depan
    for(const o of d.r) if(o!==r&&o.l===r.l&&o.x>r.x&&o.x-r.x<4&&Math.abs(o.z-r.z)<1.6&&Math.abs(o.y-r.y)<.8&&r.v>o.v){ r.v=o.v*.99; if(r.me&&!(d.tol>d.t)){ d.tol=d.t+.8; d.ev.push({k:'gesel',r}); } }
    r.x+=r.v*dt; const cz=(r.type==='ketam'?17:11)+(r.grip||0)*.35, dz=LZ[r.l]-r.z; r.vz=Math.max(-cz,Math.min(cz,dz*9)); r.z+=r.vz*dt;
    if(r.y>0||r.vy>0){ r.vy-=14*dt; r.y+=r.vy*dt; r.udara+=dt; if(r.y<=0){ r.y=0; r.vy=0; d.ev.push({k:'mendarat',r}); r.udara=0; } } r.inv=Math.max(0,r.inv-dt); r.hit=Math.max(0,r.hit-dt);
    if(!r.fin) for(const o of d.O){ if(!o.ada||Math.abs(o.x-r.x)>2.1||Math.abs(LZ[o.l]-r.z)>1.45) continue;
      if(o.k==='kerang'||o.k==='kelapa'){ if(!r.me&&o.k==='kerang') continue; if(r.y>1.9) continue; o.ada=false; if(o.k==='kerang') r.kr++; else r.tk=Math.min(3,r.tk+1); d.ev.push({k:o.k,r,o}); }
      else if(o.k==='lompat'){ if(r.y<=0&&Math.abs(o.x-r.x)<1.2){ r.vy=r.type==='ombak'?7.8:6.1; r.y=.02; d.ev.push({k:'lompat',r}); } }
      else if(r.y<.75&&r.inv<=0&&Math.abs(o.x-r.x)<1.8){ o.ada=false; r.v*=.34; r.inv=1; r.hit=.5; d.ev.push({k:'langgar',r,o}); } }
    if(!r.fin&&r.x>=PL){ r.fin=d.t-(r.x-PL)/Math.max(1,r.v); d.ev.push({k:'tamat',r}); if(r.me){ d.end=true; d.masa=r.fin; } } }
  return d.ev; }
export const ranking=d=>[...d.r].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||b.x-a.x);
