// Event Sabtu: tema, pemarkahan dan hadiah. Tiada grafik di sini.
export const DAYS=['Ahad','Isnin','Selasa','Rabu','Khamis','Jumaat','Sabtu'], DAYLEN=70, SATLEN=240;
// setiap tema: petunjuk dan syarat [teks, berat, semakan(kereta, jenis)]; jumlah berat = 1
export const THEMES=[
 {name:'Malam Neon',tips:[['Lampu bawah',.4,o=>o.gl>0],['Lampu bawah Pelangi',.15,o=>o.gl===5],['Warna lampu depan',.25,o=>o.hl>0],['Warna rim',.2,o=>o.rc>0]]},
 {name:'Raja Rendah',tips:[['Ketinggian Cecah jalan',.45,o=>o.ht===2],['Tayar condong',.3,o=>o.cb>0],['Widebody atau Kit Trek',.25,o=>o.kit>=2]]},
 {name:'Garang Trek',tips:[['Kit Trek',.35,o=>o.kit===3],['Sayap Trek atau GT',.3,(o,k)=>k==='taring'||k==='helang'||o.sp===3||o.sp===1],['Bonet bukan asal',.2,o=>o.bn>0],['Tinted',.15,o=>o.tn>0]]},
 {name:'Warna Gula',tips:[['Kemasan Mutiara atau Metalik',.4,o=>o.fin===2||o.fin===3],['Warna pink, hijau epal atau biru laut',.35,o=>[8,11,12,15].includes(o.paint)],['Sticker',.25,o=>o.st>0]]},
 {name:'Rali Kampung',tips:[['Ketinggian Tinggi',.35,o=>o.ht===1||o.ht===3],['Lampu rali atau papan luncur',.35,o=>o.rf===3||o.rf===2],['Petir R4, Rimba 4x4 atau Kerbau',.3,(o,k)=>['helang','rimba','pikap','kubik'].includes(k)]]},
 {name:'Otai Klasik',tips:[['Kereta gaya lama',.35,(o,k)=>['otai','bara','pelanduk','hatch','sedan','wagon','coupe'].includes(k)],['Jalur lumba atau dua tona',.35,o=>o.st===1||o.st===2],['Ekzos bukan asal',.3,o=>o.ex>0]]}];
export const theme=w=>THEMES[((w|0)%THEMES.length+THEMES.length)%THEMES.length];
export const themeScore=(w,o,k)=>theme(w).tips.reduce((s,[,b,f])=>s+(f(o,k)?b:0),0);
export const marks=(w,o,k,modVal,hype)=>({gaya:Math.round(6+24*Math.min(1,modVal/3200)),tema:Math.round(40*themeScore(w,o,k)),sorak:Math.round(30*Math.min(1,hype))});
export const rivalMarks=n=>[40,31,22].map((b,i)=>Math.min([90,82,72][i],b+n*4.5)+Math.round(Math.random()*6-3)|0);
export const PRIZE=[0,150,380,900,2200,4800,9500], SHARE=[1,.6,.35,.12], TOKEN=[3,2,1,0];
export const SHOP={bola:4,sabtu:6,pembesar:9};
export const NAMES=['Geng Rendah','Abang Neon','Kak Mutiara','Pak Karbon','Budak Trek','Mak Chrome','Tok Rim','Cik Turbo','Wak Ekzos'];

// Drag Sabtu: kejohanan kalah mati 8 kereta. a[p] = senarai yang masih ada pada pusingan p; pemain sentiasa 0
export const ROUND=['Suku akhir','Separuh akhir','Final'], CPAY=[.1,.35,.7,1.5], CTOK=[0,1,2,4];
export const cupFoe=(won,rd)=>({pow:Math.min(2.3,1.02+.1*won)+.1*rd,q:.5+.1*rd+Math.min(.25,.03*won),ty:Math.min(6,1.5+.3*won+.5*rd)});
export const CNAMES=[...NAMES,'Si Lipas','Raja Hijau','Kilat','Mat Gear','Nek Pecut','Pak Tayar'];
export function cupStep(c,win){ const go=me=>{ const n=[],l=c.a[c.a.length-1]; for(let i=0;i<l.length;i+=2) n.push(l[i]===0?(me?0:l[i+1]):l[i+(Math.random()<.5?0:1)]); c.a.push(n); }; go(win); c.rd++; if(!win) while(c.a[c.a.length-1].length>1) go(false); }
