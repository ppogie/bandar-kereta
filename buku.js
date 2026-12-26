// Buku garaj: tahap tanpa had, misi berganti, album pelanggan. Logik sahaja, tiada grafik.
import {COMMON,NPC} from './cars.js';
export const XP={cuci:1,tayar:2,minyak:3,enjin:5,ev:7}, ALBUM=[...COMMON,...NPC], TIER=[1,10,50,200], TW=[1,4,10,30], VIPT=45, SERP=15, SPK={kapsul:15,jentayu:125,harimau:1200};
export const VNAME=['Datuk Enjin','Puan Laju','Tauke Emas','Cik Turbo','Kapten Drift','Prof Piston','Nenek Racer','Tok Penghulu'];
const RANK=[[1,'Bengkel baru'],[5,'Bengkel kampung'],[10,'Bengkel pekan'],[15,'Bengkel bandar'],[20,'Otai bengkel'],[30,'Lagenda bengkel'],[50,'Dewa bengkel']];
export const need=n=>20+12*n, rank=n=>RANK.filter(r=>n>=r[0]).pop()[1];
export const level=xp=>{ let n=1; while(xp>=need(n)){ xp-=need(n); n++; } return {n,xp,of:need(n)}; };
const M={ // teks, asas bilangan, berat hadiah, syarat, lumba?
  cuci:['Cuci {n} kereta',8,4,()=>true],tayar:['Tukar tayar {n} kali',7,5,s=>s.jobs.includes('tayar')],minyak:['Tukar minyak {n} kali',6,5,s=>s.jobs.includes('minyak')],enjin:['Servis {n} enjin',5,6,s=>s.jobs.includes('enjin')],
  ev:['Servis {n} kereta elektrik',4,7,s=>s.jobs.includes('ev')],cas:['Cas {n} kereta elektrik',4,6,s=>s.chg>0],
  layan:['Layan {n} pelanggan',18,6,()=>true],vip:['Layan {n} pelanggan VIP',2,8,s=>s.served>=15],puncak:['Layan {n} pelanggan masa waktu puncak',4,6,s=>s.served>=30],
  drag:['Menang drag race {n} kali',2,6,()=>true,1],drift:['Habiskan {n} pusingan drift',2,6,s=>s.beat>=1,1],gunung:['Sampai puncak gunung {n} kali',1,7,s=>s.beat>=2,1]};
export function buku(s){ // pastikan simpanan lengkap; pemain lama terus dapat tahap ikut pelanggan yang pernah dilayan
  let b=s.bk; if(!b||typeof b!=='object'){ b=s.bk={xp:Math.min(6000,(s.served|0)*2)}; b.lv=level(b.xp).n; } b.xp=Math.max(0,+b.xp||0); b.lv=Math.max(1,b.lv|0); b.sp=Math.max(0,b.sp|0); for(const k of['ct','al','ac']) if(!b[k]||typeof b[k]!=='object') b[k]={}; if(!Array.isArray(b.ms)) b.ms=[]; b.ms=b.ms.filter(m=>m&&M[m.k]).slice(0,3); while(b.ms.length<3) b.ms.push(baru(s,b)); return b; }
function baru(s,b,not){ const has=b.ms.map(m=>m.k), race=b.ms.some(m=>M[m.k][4]), ks=Object.keys(M).filter(k=>k!==not&&!has.includes(k)&&M[k][3](s)&&!(race&&M[k][4])), all=ks.length?ks:['layan'], k=all[Math.random()*all.length|0], f=M[k][4]||k==='vip'?1:1+Math.min(20,level(b.xp).n)*.05; return {k,n:Math.max(1,Math.round(M[k][1]*f)),b:b.ct[k]||0}; }
export const mText=m=>M[m.k][0].replace('{n}',m.n), mVal=(b,m)=>Math.min(m.n,(b.ct[m.k]||0)-m.b), mOk=(b,m)=>mVal(b,m)>=m.n, mPay=(m,best)=>Math.round(best*M[m.k][2]/5)*5;
export const add=(b,k,n=1)=>{ b.ct[k]=(b.ct[k]||0)+n; };
export const swap=(s,i)=>{ const b=s.bk, m=b.ms.splice(i,1)[0]; b.ms.splice(i,0,baru(s,b,m.k)); };
export const tier=n=>TIER.filter(t=>n>=t).length;
export const lvPay=(n,best)=>Math.round(best*Math.min(20,5+n*.5)/5)*5;
export const aPay=(b,k,best)=>{ let v=0; for(let i=b.ac[k]||0;i<tier(b.al[k]||0);i++) v+=TW[i]*best; return Math.round(v/5)*5; };
export const ready=b=>Math.max(0,level(b.xp).n-b.lv)+b.ms.filter(m=>mOk(b,m)).length+ALBUM.filter(k=>tier(b.al[k]||0)>(b.ac[k]||0)).length;
