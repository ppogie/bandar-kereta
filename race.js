// Fizik drag race: dikongsi oleh pemain dan lawan. Tiada grafik di sini.
export const DIST=402, TOP=[13,22,32,43,56,71], TOP7=[13,21,30,40,51,63,80]; // TOP7: kotak 7 gear, jarak lebih rapat
export const G7={matahari:1,gerhana:1,harimau:1}, gT=r=>r.tu?.k7?TOP7:TOP;
// kereta dengan gear 6: nilai = tarikan gear itu. Gagak dikawal supaya tidak terlalu jauh di depan
export const G6={chef:.88,amuk:.85,cengkerik:.8,kilas:.85,kabus:.8,badai:.8,kapak:.85,matahari:.76,gerhana:.92,kenanga:.7,seroja:.7,panglima:1,harimau:.92,jebat:.7,rancak:1,cendera:.7,tedung:.7,geroda:.7,lipan:.7,naga:.7,benua:1,gagak:.68,jentayu:1,taring:1,halilintar:1,daulat:1,mawar:1,taufan:1,otai:1,helang:1,coupe:1,senja:.7,belalang:1,kubik:1,pelanduk:1,comel:1,bara:1};
export const BASE={chef:1.46,amuk:1.44,cengkerik:1.2667,kilas:1.45,kabus:1.22,badai:1.36,kapak:1.4,semut:.95,matahari:1.69,gerhana:1.7333,kenanga:1.5667,seroja:1.5,panglima:1.3,harimau:1.6667,jebat:1.768,rancak:1.3,cendera:1.6667,tedung:1.6667,geroda:1.6667,lipan:1.6667,naga:1.6667,krazy:1.6,ombak:1.26,ketam:1.28,camar:1.34,pari:1.31,jerung:1.46,benua:1.275,hatch:1,sedan:1.05,wagon:1.09,coupe:1.2,helang:1.22,volta:1.225,daulat:1.27,belalang:1.185,cili:.95,van:.97,rimba:1.06,pikap:1.12,otai:1.24,bara:1.16,pelanduk:1.255,kubik:1.28,senja:1.6,kapsul:1.23,halilintar:1.29,taufan:1.24,mawar:1.27,taring:1.3,comel:1.24,gagak:1.6667,jentayu:1.28};
export const PERF={enj:{name:'Enjin',desc:'Kuasa bertambah banyak',base:120},tur:{name:'Turbo',desc:'Kuasa tambahan',base:180},wgt:{name:'Ringankan badan',desc:'Lebih ringan, lebih cepat',base:100},gear:{name:'Kotak gear',desc:'Tukar gear lebih cepat',base:90},tyr:{name:'Tayar lumba',desc:'Lebih cengkaman ketika mula',base:70},nos:{name:'NOS',desc:'Butang pecutan sekali setiap lumba',base:300}};
// tuning: 3 slot (d drag, r drift, g gunung), nilai 0..10 disimpan terus dalam kereta. 5 = tengah
export const TUNE={g:['Nisbah gear','Pecut cepat','Laju di hujung'],b:['Boost turbo','Stabil','Lebih kuasa'],t:['Tekanan tayar','Cengkam','Licin'],n:['Masa NOS','Pendek, kuat','Panjang, lembut'],s:['Suspensi','Lembut','Keras'],l:['RPM mula','Cengkam ketika mula','Tolakan kuat ketika mula'],w:['Sudut sayap','Laju di hujung','Lebih cengkam'],k:['Sudut stereng','Kekal laju','Lebih lincah'],e:['Kunci diferensial','Mudah membelok','Tarikan padu'],h:['Tinggi badan','Laju dan stabil','Lepas lubang dan air'],...Object.fromEntries([1,2,3,4,5,6,7].map(i=>[i,['Gear '+i,'Pecut cepat','Tarik lebih lama']]))};
// kit khas (kit 9): fungsi ikut kereta. g = cengkaman, p = kuasa, ud = kurang rintangan angin
const KHF={chef:'litar',amuk:'drift',cengkerik:'ringan',kilas:'drift',kabus:'ringan',badai:'drift',kapak:'drift',semut:'ringan',matahari:'litar',gerhana:'laju',kenanga:'laju',seroja:'litar',panglima:'laju',harimau:'laju',jebat:'drift',rancak:'ringan',cendera:'laju',tedung:'laju',geroda:'laju',lipan:'laju',naga:'litar',ombak:'lasak',ketam:'lasak',camar:'laju',pari:'ringan',jerung:'laju',benua:'laju',hatch:'ringan',sedan:'litar',wagon:'niaga',coupe:'drift',cili:'ringan',pikap:'lasak',van:'niaga',belalang:'litar',rimba:'lasak',otai:'laju',bara:'drift',helang:'litar',volta:'laju',pelanduk:'niaga',daulat:'laju',kubik:'lasak',mawar:'litar',taring:'litar',senja:'drift',taufan:'litar',kapsul:'niaga',halilintar:'laju',comel:'ringan',gagak:'drift',jentayu:'laju'};
export const KF={litar:{g:1.15,t:'Litar',d:'Cengkaman paling kuat. Mula drag lebih padu, drift dan 4x4 lebih stabil.'},laju:{g:.45,ud:.12,t:'Aero',d:'Rintangan angin kurang 12%. Lebih laju di hujung dan kelajuan maksimum naik.'},ringan:{g:.5,p:.035,t:'Ringan',d:'Badan lebih ringan: kuasa +3.5% dan mula lebih cepat.'},drift:{g:.55,dr:.25,t:'Drift',d:'Mata drift +25% dan mula drag lebih kemas.'},lasak:{g:.6,cl:.12,t:'Lasak',d:'Lebih tinggi dalam 4x4: lubang kurang terasa dan enjin lambat basah.'},niaga:{g:.35,by:.08,t:'Niaga',d:'Bayaran pelanggan +8% selagi ini kereta utama awak.'}};
export const kf=(k,o)=>o?.kit===9?KF[KHF[k]]||KF.litar:null;
export const TSLOT={d:['Drag','gbtnslw1234567'],r:['Drift','gbtske'],g:['Gunung','gbtshe']}, tuneOf=(o,l)=>{ const q={}; for(const p of TSLOT[l][1]){ const v=o?.['t'+l+p]; q[p]=(Math.min(10,Math.max(0,Number.isFinite(v)?v:5))-5)/5; } return q; };
// had laju gear g selepas ditala. u[1]..u[7] = nisbah setiap gear
export const gR=(r,g)=>gT(r)[g]*r.tk*(1+.06*(r.tu?.[g+1]||0));
export const zon=r=>{ const b=r.tu?.b||0; return [.88+(b>0?.024:.012)*b,.965-(b>0?.016:.008)*b]; };
// statistik kereta: kuasa, gear, cengkaman (kit dan sayap besar tambah cengkaman)
const GRIP={chef:.85,amuk:.72,cengkerik:.7,kilas:.7,kabus:.6,badai:.6,kapak:.6,matahari:1,gerhana:.45,kenanga:0,seroja:0,panglima:.6,harimau:.5,jebat:.4,rancak:.6,cendera:.5,tedung:.5,geroda:.5,lipan:.5,naga:.5,ombak:.6,ketam:.8,camar:.5,pari:.6,jerung:.5,benua:.9,jentayu:.5,belalang:.35,daulat:.8,volta:1.5,helang:.9,halilintar:.9,taufan:.9,kubik:.7,rimba:.5}; // pacuan semua roda
const TGB={chef:.05,amuk:.14,cengkerik:.04,kilas:.115,kabus:.125,badai:.1,kapak:.105};
const TBK={matahari:.0163};
export const stats=(k,o)=>{ const s=base(k,o); s.grip+=GRIP[k]||0; s.tu=tuneOf(o,'d'); s.td=tuneOf(o,'r'); s.tgb=o?.tgx?0:TGB[k]||0; if(G7[k]) s.tu.k7=1; if(TBK[k]) s.tu.kb=TBK[k]; s.g6=G6[k]||0; const q=kf(k,o); if(q){ s.grip+=q.g; s.pow*=1+(q.p||0); s.ud=q.ud||0; } return s; };
// kesan naik taraf kuasa bagi kereta tertentu. Gagak: 250 HP asal, 477 HP bila penuh
const NAIK={chef:1.56,amuk:1.54,cengkerik:1.25,kilas:1.55,kabus:1.4,badai:1.5,kapak:1.52,semut:1.25,matahari:1.7612,gagak:1.121,gerhana:1.6619,harimau:1.679};
const base=(k,o)=>({pow:BASE[k]*(1+(NAIK[k]||1)*(.085*(o.enj||0)+.03*(o.tur||0)+.02*(o.wgt||0))),gear:o.gear||0,grip:(o.tyr||0)+(o.sk?.1:0)+([0,.15,.3,.7,.5,.2,.45,.7,.7][o.kit||0]||0)+([0,.15,.2,.5,.08,.18,.15,.45,.5,.5,.55,.12,.3,.08,.3,.45,.4,.3,.35][o.sp||0]||0)});
export const nos=(r,l)=>{ if(!r.on||r.fin||r.used||!l) return false; r.used=true; r.nt=(.9+.45*l)*(1+.4*(r.tu?.n||0)); return true; };
// tahap 5 dan 6 ialah tahap lumba: jauh lebih mahal, untuk kejar masa bawah 10.5 saat
export const PMAX=6, perfLama=(k,l)=>Math.round(PERF[k].base*Math.pow(1.75,l)*(l>3?2.5:1)/5)*5, perfCost=(k,l)=>Math.round(perfLama(k,l)*1.25/5)*5;
// jejak lawan dengan masa tepat: dikira dengan fizik yang sama, kemudian masanya diskala. tr = kedudukan setiap 0.2 saat
export function jejak(best){ const r=runner(Math.max(1,3.1-(best-9.6)*.75),3,3.6), P=[]; let t=0; while(r.x<DIST&&t<30){ if(t>=.12) launch(r,.2); if(rpm(r)>.92&&r.g<r.last&&r.sh<=0) shift(r); P.push([t,r.x]); stepRunner(r,1/120); t+=1/120; } P.push([t,DIST]); const k=best/t, tr=[]; let i=0; for(let q=0;q<=best+.2;q+=.2){ while(i<P.length-1&&P[i+1][0]*k<q) i++; const a=P[i], b=P[Math.min(i+1,P.length-1)], w=b[0]>a[0]?Math.min(1,Math.max(0,(q/k-a[0])/(b[0]-a[0]))):0; tr.push(Math.round((a[1]+(b[1]-a[1])*w)*10)/10); } return tr; }
export const RIVALS=[
 {name:'Si Comel',type:'hatch',paint:6,rim:2,st:0,pow:1,q:0.4,ty:1,prize:30},
 {name:'Abang Teh Tarik',type:'sedan',paint:3,rim:1,st:2,pow:1.11,q:0.5,ty:1.5,prize:60},
 {name:'Kak Wagon',type:'wagon',paint:4,rim:2,st:0,pow:1.27,q:0.55,ty:2,prize:100,kit:1},
 {name:'Budak Rempit',type:'hatch',paint:5,rim:0,st:3,pow:1.43,q:0.6,ty:2.5,prize:180,sp:1},
 {name:'Tauke Rim',type:'sedan',paint:7,rim:1,st:1,pow:1.46,q:0.65,ty:3,prize:300,kit:1,gl:1},
 {name:'Cikgu Drift',type:'coupe',paint:1,rim:3,st:4,pow:1.63,q:0.7,ty:3.5,prize:500,sp:1},
 {name:'Ribut Petang',type:'wagon',paint:2,rim:0,st:1,pow:1.84,q:0.75,ty:4,prize:900,kit:2,sp:1},
 {name:'Hantu Highway',type:'sedan',paint:1,rim:3,st:2,pow:2.1,q:0.8,ty:4.5,prize:1600,kit:2,gl:4},
 {name:'Puteri Nitro',type:'coupe',paint:6,rim:2,st:1,pow:2.35,q:0.85,ty:5,prize:2800,kit:1,sp:2,gl:2},
 {name:'Raja Bandar',type:'coupe',paint:7,rim:0,st:3,pow:2.74,q:0.9,ty:6,prize:5000,kit:2,sp:2,gl:1}];
// trek khas. k = [jarak, kecerunan] (positif naik, bertukar licin antara titik). sel = [mula, tamat, jejari] selekoh ke kiri
export const TREK={
 lereng:{n:'Lereng Bukit',d:'Turun bukit. RPM naik cepat, tukar gear lebih awal.',tod:'petang',k:[[-200,0],[24,0],[64,-.2],[300,-.2],[372,-.04],[420,0],[800,0]]},
 puncak:{n:'Naik Puncak',d:'Mendaki dalam salji. Turun gear bila enjin lemah.',tod:'siang',k:[[-200,0],[36,0],[84,.17],[176,.17],[214,.29],[316,.29],[376,.05],[420,0],[800,0]]},
 selekoh:{n:'Selekoh Lereng',d:'Selekoh tajam tepi gaung. Lepas minyak tepat pada masa.',tod:'malam',k:[[-200,0],[20,0],[60,-.05],[380,-.05],[420,0],[800,0]],sel:[214,248,24]}};
// trek boss: tiga trek bersambung. zon = [mula, trek] untuk rupa jalan
export const TBOSS={n:'Trek Panjang',d:'',tod:'malam',len:900,k:[[-200,0],[36,0],[90,.2],[290,.27],[344,0],[540,0],[600,-.18],[820,-.18],[880,0],[1400,0]],sel:[430,466,24],zon:[[-999,'puncak'],[328,'selekoh'],[592,'lereng']]};
// Trek Panjang: satu gelung 600 m, 3 pusingan. Setiap pusingan ada titik sendiri (naik = turun, jadi garisan sentiasa rata). lepas = pusingan seterusnya
export const LAP=600, PUS3=3, TLAP=Array.from({length:PUS3},(_,n)=>({n:'Trek Panjang',tod:'pesta',len:LAP*PUS3,pus:n,habis:(n+1)*LAP,k:[[-200,0],[60,0],[110,.11],[200,.11],[250,0],[380,0],[420,-.12833],[500,-.12833],[540,0],[800,0]].map(([a,b])=>[a+n*LAP,b]),sel:[330+n*LAP,372+n*LAP,26]})); TLAP.forEach((j,n)=>j.lepas=TLAP[n+1]);
// Turun Gunung: 8 bahagian menurun yang bersambung. [panjang, mula selekoh, panjang selekoh, jejari (+ kiri, - kanan), had laju, cerun, NOS penuh semula]
const TGS=[[300,190,40,26,1,-.1],[280,185,38,-26,1,-.13],[290,190,44,15,.72,-.12],[270,175,40,-28,1.05,-.14,1],[290,190,46,15,.7,-.12],[330,235,34,-40,1.4,-.16],[290,190,42,24,.95,-.13,1],[350,170,40,-27,1,-.14]], TGC=-.12;
export const TGL=TGS.reduce((a,q)=>a+q[0],0), TGN=TGS.length, TTG=(()=>{ let x=0; const l=TGS.map(([L,a,w,R,lim,c,isi],n)=>{ const s=x, e=x+=L; return {n:'Turun Gunung',tod:'malam',len:TGL,tg:n,isi:!!isi,lim,habis:e,k:[[s-90,TGC],[s+50,TGC],[s+100,c],[s+a-25,c],[s+a,-.08],[s+a+w,-.08],[e-46,TGC],[e+400,TGC]],sel:[s+a,s+a+w,R],zon:[[-999,'tgA'],[96,'tgB'],[816,'tgC'],[1776,'tgD']]}; }); l.forEach((j,n)=>{ j.lepas=l[n+1]; j.kv=j.k.map(([x,c])=>[x,c*1.8]); }); return l; })(); // kv = cerun yang dilukis, lebih curam supaya rasa menurun
export const jalanOf=id=>id==='boss'?TBOSS:id==='lap'?TLAP[0]:id==='bukit'?TTG[0]:TREK[id];
const kLandai=(k,x)=>{ let i=0; while(i<k.length-2&&x>k[i+1][0]) i++; const [a,p]=k[i],[b,q]=k[i+1]; return p+(q-p)*Math.min(1,Math.max(0,(x-a)/(b-a))); };
export const landai=(j,x)=>kLandai(j.k,x);
export function tinggi(j,x){ if(j.kv) j={k:j.kv}; let y=0; for(let i=0;i<j.k.length-1;i++){ const [a,p]=j.k[i],[b,q]=j.k[i+1], e=Math.min(1,Math.max(0,(x-a)/(b-a)))*(b-a); y+=p*e+(q-p)*e*e/(2*(b-a)); } return y; }
// had laju dalam selekoh ikut cengkaman, dan jarak brek yang diperlukan
// tune drift di Turun Gunung. k stereng: + laju dalam selekoh, - laju di jalan lurus. e diferensial: + tolakan keluar selekoh, - laju dalam selekoh. t tayar: + senang masuk laju, - lebih cengkam. s suspensi: + lebih cengkam, - zon sempurna lebih panjang
const TD0={k:0,e:0,t:0,s:0}, tdr=r=>r.td&&r.jl?.tg!=null?r.td:TD0;
export const sudutDrift=r=>{ const u=tdr(r); return Math.min(.95,Math.max(.42,.64+.1*u.t+.12*u.k+.07*u.e)); };
export const hadSel=r=>{ const u=tdr(r); return (20+1.15*Math.min(8,r.tyr))*(r.jl?.lim||1)*(1+(r.jl?.tg!=null&&r.tgb||0)+.05*u.k-.03*u.k*u.k-.008*u.e-.012*u.e*u.e-.018*u.t-.018*u.t*u.t+.016*u.s-.016*u.s*u.s); }, jarakBrek=r=>{ const v=hadSel(r); return Math.max(0,(r.v*r.v-v*v)/26); };
export function brek(r){ const c=r.jl?.sel; if(!c||!r.on||r.fin||r.sp||r.x<c[0]-Math.max(150,r.jl.pus==null&&r.jl.tg==null?0:jarakBrek(r)+45)) return false; r.sp=1; r.sx=0; r.sh=0; return true; }
// tarikan enjin tanpa boost pada gear g, untuk petunjuk dan lawan komputer
export const tarik=(r,g)=>{ const n=r.v/gR(r,g); if(n>=1) return 0; return Math.min(7.4*r.pow*(g>4?r.g6:1)*Math.max(.35,1-1.7*(n-.78)**2)*Math.pow(TOP[0]/gR(r,g),.75),5.6+1.1*r.tyr); };
// turun gear: 2 tepat, 1 biasa, 0 terlalu laju (enjin menjerit, hilang laju sedikit), -1 tak boleh
export const rpmTurun=r=>r.g>0?r.v/gR(r,r.g-1):9;
export function turun(r){ if(!r.on||r.fin||r.sh>0||r.g<1) return -1; const n=rpmTurun(r); if(n>1.03){ r.sh=.3; r.v*=.975; return 0; } r.g--; const q=n>=.66&&n<=.95?2:1; r.sh=(q===2?.12:.2)*(1-.12*r.gear); r.bt=0; return q; }
export const patutTurun=(r,h=.8)=>r.on&&!r.fin&&r.sh<=0&&r.g>0&&rpmTurun(r)<=h&&tarik(r,r.g-1)>tarik(r,r.g)*1.2;
export const patutNaik=r=>r.g<r.last&&(!r.jl||tarik(r,r.g+1)-.0011*r.v*r.v-9.8*landai(r.jl,r.x)>-.35);
// pemandu automatik: untuk lawan komputer dan masa terbaik. er = berapa meter terlalu awal dia brek
export function pandu(r,up=.92,er=6){ if(!r.on||r.fin) return 0; const c=r.jl?.sel; if(c&&!r.sp&&r.x<c[0]&&r.x>=c[0]-jarakBrek(r)-er) return brek(r)?3:0; if(r.sh>0) return 0; if(r.jl&&patutTurun(r,Math.min(.8,up-.11))) return turun(r)>0?2:0; if(rpm(r)>=up&&r.sp!==1&&patutNaik(r)){ shift(r); return 1; } return 0; }
export function masaTrek(k,o,id){ const s=stats(k,o), r=runner(s.pow,s.gear,s.grip,s.tu,s.g6,s.ud); r.td=s.td; r.tgb=s.tgb; r.jl=jalanOf(id); const D=r.jl.len||DIST; let t=0; while(r.x<D&&t<200){ if(t>=.1&&!r.on) launch(r,.1); pandu(r); if(r.v>14&&(!r.jl.sel||r.sp===3)) nos(r,o.nos); stepRunner(r,1/120); t+=1/120; } return t; }
// jejak boss di trek: pilih kuasa supaya masanya hampir dengan best, kemudian skala tepat. kp > 0: guna NOS di hujung
export function jejakTrek(id,best,kp=0){ const J=jalanOf(id), D=J.len||DIST; const jalan=pow=>{ const r=runner(pow,3,3.6), P=[]; r.jl=J; let t=0; while(r.x<D&&t<200){ if(t>=.12) launch(r,.2); pandu(r); if(kp&&r.x>D*.7) nos(r,kp); P.push([t,r.x]); stepRunner(r,1/60); t+=1/60; } P.push([t,D]); return [t,P]; }; let a=.7,b=4.5,w; for(let i=0;i<12;i++){ const m=(a+b)/2; w=jalan(m); w[0]>best?a=m:b=m; } const [t,P]=w,k=best/t,tr=[]; let i=0; for(let q=0;q<=best+.2;q+=.2){ while(i<P.length-1&&P[i+1][0]*k<q) i++; const A=P[i],B=P[Math.min(i+1,P.length-1)],u=B[0]>A[0]?Math.min(1,Math.max(0,(q/k-A[0])/(B[0]-A[0]))):0; tr.push(Math.round((A[1]+(B[1]-A[1])*u)*100)/100); } return tr; }
export const runner=(pow,gear=0,tyr=0,tu=null,g6=0,ud=0)=>({g6,ud,last:g6?tu?.k7?6:5:4,tu,tk:1+.085*(tu?.g||0),pow,gear,tyr,x:0,v:0,g:0,sh:0,boost:0,bt:0,on:false,t:0,a:0});
export const rpm=r=>r.v/gR(r,r.g);
export function launch(r,react){ if(r.on) return; r.on=true; const q=react<.28?2:react<.6?1:0; r.bt=(q===2?.9:q?.5:0)*(1-.35*(r.tu?.s||0)); r.boost=(q===2?1.25:1.1)+.06*(r.tu?.l||0); return q; }
export function shift(r){ if(!r.on||r.sh>0||r.g>=r.last) return -1; const n=rpm(r), z=zon(r), q=n>=z[0]&&n<=z[1]?2:n>=.78?1:0; r.g++; r.sh=(.3-.045*r.gear)*(1-.16*(r.tu?.s||0)); { const baru=r.g>(r.mx||0); if(baru) r.mx=r.g; r.bt=!baru?0:q===2?.8:q?.4:0; } r.boost=q===2?1.24:1.07; return q; }
// angka untuk dipaparkan: dikira dengan fizik lumba yang sama, tukar gear pada masa terbaik
const SPEC=new Map();
export function spec(k,o){ const q=specG(k,o,true); if(!G6[k]) return q; const p=specG(k,o,false); return p.top>q.top?p:q; }
function specG(k,o,enam){ const s=stats(k,o); if(!enam) s.g6=0; const key=[s.ud||0,s.g6,s.pow.toFixed(4),s.gear,s.grip.toFixed(2),...Object.values(s.tu)].join(); let q=SPEC.get(key); if(q) return q; const r=runner(s.pow,s.gear,s.grip,s.tu,s.g6,s.ud); launch(r,0); let h=0; for(let i=0;i<4200;i++){ if(rpm(r)>.93) shift(r); stepRunner(r,1/60); if(!h&&r.v*3.6>=100) h=r.t; } q={hp:Math.round(s.pow*150),top:Math.round(r.v*3.6),h}; SPEC.set(key,q); return q; }
const NOL={g:0,b:0,t:0,n:0,s:0};
export function stepRunner(r,dt){ if(!r.on) return; const n=rpm(r), u=r.tu||NOL; let a;
  if(r.sh>0){ r.sh-=dt; a=-.6; } else { const tq=n>=1?0:Math.max(.35,1-1.7*(n-.78)**2)*(1+(u.kb||.024)*u.b)*(1-.16*Math.max(0,u.b)*Math.max(0,.72-n)); a=7.4*r.pow*(r.g>4?r.g6:1)*tq*Math.pow(TOP[0]/gR(r,r.g),.75); if(r.bt>0){ r.bt-=dt; a*=r.boost; } if(r.nt>0){ r.nt-=dt; a*=1.32-.09*u.n; } a=Math.min(a,5.6+1.1*r.tyr-.7*u.t+.3*(u.w||0)-(r.g?0:.45*(u.l||0))+(r.bt>0?.8:0)+(r.nt>0?1.2:0)); }
  a-=.0011*(1-.2*u.t)*(1+.16*(u.w||0))*(1-(r.ud||0))*r.v*r.v; if(r.jl) a=stepJalan(r,a,n); r.a=a; r.v=Math.max(0,r.v+a*dt); r.x+=r.v*dt; r.t+=dt; if(r.jl?.lepas&&r.x>=r.jl.habis){ r.jl=r.jl.lepas; r.sp=0; r.sx=0; if(r.jl.isi!==false) r.used=false; } }

// cerun dan selekoh. sp: 0 belum, 1 brek, 2 dalam selekoh, 3 dah lepas. cq: 2 sempurna, 1 bagus, -1 terlalu awal, 0 langgar rel
function stepJalan(r,a,n){ const c=r.jl.sel; a-=9.8*landai(r.jl,r.x); if(n>1.01) a-=Math.min(9,(n-1.01)*70); if(!c) return a; const v=hadSel(r), u=tdr(r), sz=18-5*u.s; if(u.k) a-=.0011*.07*u.k*r.v*r.v;
  if(!r.sp&&r.x>=c[0]||r.sp===1&&r.x>=c[0]){ const ok=r.v<=v*(1.24+.07*u.t); r.cq=!ok?0:r.v>v*1.07?1:!r.sx||c[0]-r.sx<=sz?2:c[0]-r.sx<=45?1:-1; if(!r.sp&&ok) r.cq=1; r.sp=2; r.cev=true; if(!ok){ r.v=v*.35; r.sh=.8; } }
  if(r.sp===1){ if(r.v>v){ a=-13; } else { if(!r.sx) r.sx=r.x; r.v=v; a=0; } }
  if(r.sp===2){ const h=v*(r.cq===2?1.08:r.cq?1:.85); if(r.v>=h){ a=Math.min(a,Math.max(-16,(h-r.v)*5)); } if(r.x>=c[1]){ r.sp=3; r.mx=r.g; if(r.cq===2){ r.bt=1+.9*u.e; r.boost=1.22; } } }
  return a; }

// masa 402 m terbaik yang kereta ini boleh capai: mula tepat, gear tepat, NOS digunakan
const MSA=new Map();
export function masa402(k,o){ return G6[k]?Math.min(masaG(k,o,true),masaG(k,o,false)):masaG(k,o,true); }
function masaG(k,o,enam){ const s=stats(k,o); if(!enam) s.g6=0; const key=[s.ud||0,s.g6,s.pow.toFixed(4),s.gear,s.grip.toFixed(2),o.nos||0,...Object.values(s.tu)].join(); if(MSA.has(key)) return MSA.get(key); const r=runner(s.pow,s.gear,s.grip,s.tu,s.g6,s.ud); let t=0; while(r.x<DIST&&t<40){ if(t>=.1&&!r.on) launch(r,.1); if(rpm(r)>=.92&&r.g<r.last&&r.sh<=0) shift(r); if(r.v>14) nos(r,o.nos); stepRunner(r,1/120); t+=1/120; } MSA.set(key,t); return t; }
