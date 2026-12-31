// Bandar: rumah kedai, garaj, jalan, lampu dan langit bandar.
import * as T from 'three';
import {Builder} from './cars.js';
import {path,TRACKS,HW,near} from './drift.js';
export const FONT={A:'01110 10001 11111 10001 10001',B:'11110 10001 11110 10001 11110',C:'01111 10000 10000 10000 01111',D:'11110 10001 10001 10001 11110',E:'11111 10000 11110 10000 11111',G:'01111 10000 10011 10001 01111',H:'10001 10001 11111 10001 10001',I:'01110 00100 00100 00100 01110',J:'00111 00001 00001 10001 01110',K:'10001 10010 11100 10010 10001',L:'10000 10000 10000 10000 11111',M:'10001 11011 10101 10001 10001',N:'10001 11001 10101 10011 10001',O:'01110 10001 10001 10001 01110',P:'11110 10001 11110 10000 10000',R:'11110 10001 11110 10010 10001',S:'01111 10000 01110 00001 11110',T:'11111 00100 00100 00100 00100',U:'10001 10001 10001 10001 01110',Y:'10001 01010 00100 00100 00100',F:'11111 10000 11110 10000 10000',Q:'01110 10001 10101 10010 01101',V:'10001 10001 10001 01010 00100',W:'10001 10001 10101 11011 10001',X:'10001 01010 00100 01010 10001',Z:'11111 00010 00100 01000 11111',
0:'01110 10011 10101 11001 01110',1:'00100 01100 00100 00100 01110',2:'11110 00001 01110 10000 11111',3:'11110 00001 01110 00001 11110',4:'10010 10010 11111 00010 00010',5:'11111 10000 11110 00001 11110',6:'01110 10000 11110 10001 01110',7:'11111 00001 00010 00100 00100',8:'01110 10001 01110 10001 01110',9:'01110 10001 01111 00001 01110',
'-':'000 000 111 000 000',_:'0000 0000 0000 0000 1111',' ':'000 000 000 000 000'};
// Petak 1-2 asal; petak 3-4 dibina ke kiri bila garaj dibesarkan. n = bilangan petak.
export const BAYS=[4.3,-4.3,-12.8,-21.3,-29.8,-38.3,-46.8,-55.3], BZ=-3.4, AZ=-3.9, ANG=Math.PI/3, LOTX=13.7, STEP=8.5, ROW=4, F2=4.4;
// n = tahap kedai (petak kerja). Tingkat 1: bengkel. Tingkat 2: showroom, hanya bila sr dibina.
// petak servis menyerong 60 darjah: lorong (z=3) > selekoh jejari 4 > garis lurus ke tengah petak
const AR=4, AS=(3-AZ-AR*(1-Math.cos(ANG)))/Math.sin(ANG), AC=AR*ANG; export const AP=AC+AS, AX=AR*Math.sin(ANG)+AS*Math.cos(ANG); // panjang laluan, jarak x dari mula selekoh ke petak
// garaj besar (3 petak ke atas): laluan dipanjangkan supaya kereta masuk jauh ke tengah bangunan. D = tambahan ke dalam, geser = anjakan ke kanan supaya tak kena tiang
export const dalam=n=>n<3?0:n<5?3:n<7?5.2:7.6, geser=n=>n<3?0:n<5?.8:n<7?1.4:2.1, APd=D=>AP+D/Math.sin(ANG), AXd=D=>AX+D/Math.tan(ANG);
export const slant=(bx,s,D=0)=>{ const x0=bx-AXd(D); if(s<=0) return [x0+s,3,0]; if(s<AC){ const a=s/AR; return [x0+AR*Math.sin(a),3-AR*(1-Math.cos(a)),a]; } const r=s-AC; return [x0+AR*Math.sin(ANG)+r*Math.cos(ANG),3-AR*(1-Math.cos(ANG))-r*Math.sin(ANG),ANG]; };
// kedudukan lengan robot di sekeliling petak: [sepanjang kereta, ke sisi]
export const TAPAK=[[-1.7,-2.75],[1.5,-2.75],[3.35,0],[-1.7,2.75]];
export const backWall=n=>-5-ROW*Math.ceil(n/2);
export const leftEdge=n=>-9-STEP*(n-2);
// zon: petak paling kanan untuk cuci, selebihnya servis. wallX = kedudukan dinding pembahagi.
// jalur stor di sepanjang dinding belakang, dan pejabat di hujung kiri (mulai 3 petak)
export const backRoom=n=>n<2?null:{z:backWall(n)+(n===2?1.2:1.75),ox:n<3?null:leftEdge(n)+4.75,oz:backWall(n)+3.15};
export const washN=n=>n<2?1:n<5?1:2, wallX=n=>n<2?null:(BAYS[washN(n)-1]+BAYS[washN(n)])/2;
export const upRows=n=>Math.ceil(n/2)+1, slotZ=(n,r)=>-1.6+(backWall(n)+1.6)/upRows(n)*(r+.5), slotX=c=>9-STEP*(c+.5);
export const pod=(n,sr)=>sr?{x:slotX(0),y:F2+.23,z:slotZ(n,0)}:{x:LOTX,y:.05,z:-3.2};
// kereta lain di tempat letak: [x, z, arah]
export const PARKED=[[13.7,-9.2,0],[27.5,-10,Math.PI],[27.5,-12.2,Math.PI],[13.7,-12.2,0]];
const street=n=>{ const L=leftEdge(n); return [L-11.2,L-20,21.5,33].slice(0,Math.max(0,7-n)); };
export const lamps=(n,sr)=>{ const pd=pod(n,sr); const a=[...BAYS.slice(0,n).map(x=>[x+geser(n),3.6,-4-dalam(n),n>2?6.2:5.6]),[pd.x,pd.y+3.4,pd.z,4.2],...street(n).map(x=>[x,4.6,.2,5.5])]; while(a.length<8) a.push([0,-99,0,1]); return a.slice(0,8); };
export const driftLamps=id=>{ const Q=path(id), N=Q.length, m=Math.round(N/20), a=[]; for(let k=0;k<m;k++){ const o=Q[Math.floor((k+.5)*N/m)], s=k%2?1:-1; a.push([o.x+o.nx*s*(HW+2.4),4.6,o.z+o.nz*s*(HW+2.4)]); } return a; };
export function world(n=2,sign='GARAJ BANDAR',sr=false,svc=false,pt=false){
  const L=leftEdge(n), GW=9-L, GX=(L+9)/2, BK=backWall(n), DP=-1.5-BK;
  const RT=n!==-3, base=new Builder(RT), city=new Builder(RT), roof=new Builder(RT), lot=new Builder(RT), upF=new Builder(RT), top=new Builder(RT); let b=base; let part=1; const P=()=>part=part%200+1;
  const box=(x,y,z,w,h,d,c,m=0)=>b.box(x,y+h/2,z,w,h,d,c,m,P());
  const text=(s,x,y,z,k,c)=>{ let w=0; for(const ch of s) w+=(FONT[ch].indexOf(' ')+1)*k; let cx=x-(w-k)/2; const p=P();
    for(const ch of s){ const r=FONT[ch].split(' '); r.forEach((row,j)=>{ let i=0; while(i<row.length){ if(row[i]==='1'){ let e=i; while(row[e]==='1')e++; b.box(cx+(i+(e-i)/2)*k,y+(4-j+.5)*k,z,(e-i)*k,k,.04,c,2,p); i=e; } else i++; } }); cx+=(r[0].length+1)*k; } };
  const cols=[['#c98b5e','TAYAR'],['#7f9f8e','KOPI'],['#b9696a','RIM'],['#8d8fb3','CAT'],['#c7ad6a','MINYAK'],['#6f9fa8','ANGIN'],['#b77d92','LAMPU']];
  const shop=(x,w,i)=>{ const [c,n]=cols[i%cols.length], z=-6.2, lit=i%3!==1;
    box(x,.05,z-1.4,w,6.6,2.6,c);
    box(x,.05,z-.08,w-.9,2.6,.1,lit?'#e8b86a':'#3a3946',lit?2:0);
    for(let k=1;k<4;k++) box(x-w/2+.45+k*(w-.9)/4,.05,z,.07,2.6,.08,'#3b2f33');
    box(x,1.15,z+.0,w-.9,.07,.08,'#3b2f33');
    if(i%2) for(let k=0;k<5;k++) box(x,.1+k*.3,z+.02,w-1,.24,.07,'#8f8b97'); else { for(let k=0;k<3;k++){ const g=new T.CylinderGeometry(.3,.3,.18,12); g.rotateX(Math.PI/2); g.translate(x-w/4+k*w/4,.42,z+.2); b.add(g,'#25242b',0,P()); const h=new T.CylinderGeometry(.17,.17,.2,10); h.rotateX(Math.PI/2); h.translate(x-w/4+k*w/4,.42,z+.21); b.add(h,'#c8ccd6',0,P()); } }
    for(const s of[-1,1]) box(x+s*(w/2-.17),.05,z+1.35,.34,3.1,.34,'#e5dac0');
    box(x,3.05,z+.75,w,.3,1.6,'#e5dac0'); box(x,3.2,z+1.52,w-.3,1.05,.12,'#241f2c'); text(n,x,3.36,z+1.6,.145,'#fff1c2');
    for(let k=0;k<3;k++){ const wx=x+(k-1)*w*.29; box(wx,4.55,z-.06,w*.17,1.3,.08,(i+k)%3?'#f0c676':'#34333f',(i+k)%3?2:0); box(wx-w*.115,4.5,z,.32,1.4,.1,'#4d6a63'); box(wx+w*.115,4.5,z,.32,1.4,.1,'#4d6a63'); box(wx,4.4,z+.04,w*.25,.1,.2,'#e5dac0'); }
    box(x,6.55,z-.05,w,.2,.3,'#e5dac0');
    const g=new T.CylinderGeometry(.01,1.7,1.35,4,1); g.rotateY(Math.PI/4); g.scale(w/2.4,1,1.25); g.translate(x,7.4,z-1.4); b.add(g,'#8c4637',0,P());
  };
  // gerai kayu beratap rumbia untuk cawangan pantai
  const gerai=(x,w,i)=>{ const [c,t]=[['#e8735a','IKAN'],['#3fb0a6','KELAPA'],['#f0b43c','SURF'],['#e98fb0','AISKRIM'],['#5b9bd0','CENDOL'],['#8fbf6a','ROJAK']][i%6], z=-5.6, W=w-.7;
    box(x,.05,z-.9,W+.5,.3,3.4,'#a9794f'); for(let k=0;k<6;k++) box(x,.351,z-2.3+k*.56,W+.5,.012,.05,'#8a5f3a');
    box(x,.35,z-2.3,W,2.5,.2,'#c99a63'); for(let k=0;k<7;k++) box(x-W/2+.2+k*(W-.4)/6,.35,z-2.18,.05,2.5,.04,'#a9794f'); for(const s of[-1,1]) for(const q of[-2.2,.5]) box(x+s*(W/2-.1),.35,z+q,.16,2.6,.16,'#7d5533');
    box(x,.35,z+.2,W-.5,.95,.5,c); box(x,1.3,z+.2,W-.3,.09,.75,'#f6ead0'); for(let k=0;k<5;k++) box(x-W/2+.7+k*(W-1.4)/4,1.39,z+.2,.26,.24+.08*(k%3),.26,['#ffd257','#ff8f70','#8fdcc8','#ffffff'][(k+i)%4]);
    for(let k=0;k<4;k++) box(x,2.86+k*.3,z-.85,W+1.1-k*1.05,.32,3.9-k*.95,k%2?'#c9a55c':'#b58f49'); for(let k=0;k<9;k++) box(x-W/2-.3+k*(W+.6)/8,2.72,z+1.1,.16,.2,.08,'#9c7a3c');
    box(x,2.28,z+1.16,t.length*.72+.5,.8,.1,'#f6ead0'); box(x,2.34,z+1.2,t.length*.72+.32,.68,.06,c); text(t,x,2.44,z+1.26,.1,'#fffdf2'); for(let k=0;k<6;k++) box(x-W/2+.3+k*(W-.6)/5,2.05,z+1.0,.13,.16,.13,['#ffe14a','#ff8f70','#7fe6ff'][k%3],2); };
  const palm=(x,z,h)=>{ const p=P(); for(let k=0;k<6;k++) b.box(x+Math.sin(k*.35)*.16,.1+h*(k+.5)/6,z,.2-.01*k,h/6,.2,'#7a5c46',0,p); for(let k=0;k<8;k++){ const a=k*Math.PI/4+.2, q=P(); for(let j=0;j<4;j++){ const g=new T.BoxGeometry(.62,.07,.34-.06*j); g.rotateZ(-.1-.42*j); g.translate(.3+j*.5,.18-.02*j-j*j*.13,0); g.rotateY(a); g.translate(x+.15,h+.1,z); b.add(g,j<2?'#4f8f56':'#3f7a50',0,q); } } };
  const bush=(x,z,s,c='#3f7a50')=>{ const g=new T.IcosahedronGeometry(s,1); g.scale(1.4,.8,1); g.translate(x,.1+s*.45,z); b.add(g,c,0,P()); };
  if(n===-3.6){ // Pusat Kereta: bilik pameran kaca, pentas pusing, dua tapak sisi dan alas rare di belakang
    const disc=(x,y,z,r,h,c,m=0)=>{ const g=new T.CylinderGeometry(r,r,h,40); g.translate(x,y,z); b.add(g,c,m,P()); };
    box(0,-.3,4,70,.3,50,'#57606e'); for(let i=0;i<16;i++) for(let j=0;j<10;j++) if((i+j)%2) box(-22.5+i*3,.003,-8+j*3,3,.004,3,'#646e7d'); box(0,.004,3,2.4,.012,22,'#8b2433'); for(const s of[-1,1]) box(s*1.2,.005,3,.08,.014,22,'#f2c14e');
    // dinding belakang, papan tanda dan tingkap ke bandar malam
    box(0,0,-10.4,40,9,.5,'#2a3240'); box(0,0,-10.1,40,.5,.2,'#1b202b'); for(const s of[-1,1]) for(let i=0;i<3;i++){ const x=s*(9+i*3.6); box(x,1.1,-10.12,3.1,3.5,.06,'#e9e2d2'); box(x,1.25,-10.08,2.8,3.2,.05,'#26365e',2); for(let k=0;k<5;k++){ const h=.7+((k*7+i*3)%5)*.4; box(x-1.1+k*.55,1.25,-10.04,.48,h,.03,'#18233f',2); for(let q=0;q<h/.35-1;q++) if((k+q+i)%2) box(x-1.1+k*.55,1.4+q*.35,-10.02,.12,.12,.02,'#ffd98a',2); } box(x,2.8,-10.02,2.8,.07,.05,'#e9e2d2'); box(x,1.25,-10.02,.07,3.2,.05,'#e9e2d2'); }
    box(0,5.2,-10,17,2,.3,'#17161c'); box(0,5.32,-9.83,16.6,1.76,.05,'#7d1230',2); text('PUSAT KERETA',0,5.62,-9.78,.215,'#ffe9b0'); for(let i=0;i<24;i++) for(const y of[5.18,7.1]) box(-8+i*.695,y,-9.78,.2,.13,.1,i%2?'#ffe14a':'#ff8a2c',2);
    // alas rare
    box(0,0,-7,6.2,.5,3.8,'#2b2438'); box(0,.5,-7,6.3,.07,3.9,'#f2c14e'); box(0,.36,-5.07,6.2,.12,.06,'#b98bff',2); box(0,.08,-5.06,1.7,.26,.04,'#17161c'); text('RARE',0,.1,-5.02,.045,'#ffe14a'); for(const s of[-1,1]) for(const q of[-1,1]) box(s*3,.57,-7+q*1.8,.1,2.7,.1,'#c8ccd6'); for(const q of[-1,1]) box(0,3.2,-7+q*1.8,6.1,.1,.1,'#c8ccd6'); for(const s of[-1,1]) box(s*3,3.2,-7,.1,.1,3.6,'#c8ccd6');
    // pentas pusing
    disc(0,.05,2.2,3.35,.1,'#26252d'); disc(0,.1,2.2,3.1,.1,'#e9e6ee'); disc(0,.105,2.2,2.5,.1,'#cfcad8'); for(let i=0;i<30;i++){ const a=i*Math.PI/15; box(Math.cos(a)*3.2,.1,2.2+Math.sin(a)*3.2,.17,.05,.17,i%2?'#ffe14a':'#ffffff',2); }
    for(const s of[-1,1]){ box(s*8.6,0,-1.6,6.2,.14,3.6,'#3b3a45'); box(s*8.6,.14,-1.6,5.9,.03,3.3,'#d8d3e0'); box(s*8.6,.03,.22,6.2,.07,.05,'#38f0ff',2);
      for(let i=0;i<4;i++){ box(s*(4.6),0,-5+i*2,.1,.85,.1,'#f2c14e'); if(i<3) box(s*4.6,.62,-4+i*2,.05,.07,2,'#c4304a'); }
      // kaunter, pokok dan tiang
      box(s*15,0,3,2,1.05,4,'#8d6240'); box(s*15,1.05,3,2.2,.08,4.2,'#e9e2d2'); box(s*15,1.13,2.2,.5,.42,.1,'#17161c'); box(s*14.94,1.2,2.27,.4,.3,.02,'#7fe6ff',2); box(s*13,0,-9.2,.7,.6,.7,'#e9e2d2'); for(let i=0;i<4;i++) bush(s*13+(i%2-.5)*.4,-9.2+(i>1?.3:-.1),.5+i*.06,i%2?'#4f9a58':'#3f8450'); box(s*12.2,0,3.6,.5,7,.5,'#e9e2d2'); }
    return base.build(); }
  if(n===-3.7){ // dalam Bangsal Lama
    const R=(i,j=0)=>{ const q=Math.sin(i*127.1+j*311.7)*43758.5; return q-Math.floor(q); }, wd=['#6b4a33','#5f412d','#7a563b','#54392a','#735038'];
    box(0,-.3,4,60,.3,40,'#4a3a2c'); for(let i=0;i<150;i++) box(-9+R(i)*18,.0,-5+R(i,2)*16,.35+R(i,3)*.5,.02,.06+R(i,4)*.12,['#b98f45','#a37c3a','#cda455','#5a4733'][i%4]);
    for(let i=0;i<34;i++){ const x=-10+i*.6; if(i===11||i===24) { box(x,0,-5.6,.5,7,.05,'#ffdf8a',2); continue; } box(x,0,-5.5,.56,7.2+R(i)*.3,.14,wd[i%5]); } for(const y of[1.2,4.4]) box(0,y,-5.38,20.6,.34,.12,'#3f2b20');
    for(const s of[-1,1]){ box(s*6.6,0,-5.0,.42,7.4,.42,'#3a281e'); box(s*6.6,0,1.5,.42,7.4,.42,'#3a281e'); for(let i=0;i<5;i++) box(s*(6.4-i*.36),5.2+i*.36,-4.95,.5,.5,.3,'#3a281e'); } box(0,7,-4.9,21,.5,.5,'#3a281e');
    box(0,2.0,-5.36,3.0,1.9,.05,'#ffe7a6',2); for(const x of[-1.5,0,1.5]) box(x,1.95,-5.3,.14,2,.1,'#3a281e'); box(0,2.85,-5.3,3.1,.14,.1,'#3a281e');
    const jer=(x,y,z,c='#d2a54d')=>{ box(x,y,z,1.5,.8,.85,c); for(const q of[-.4,.4]) box(x+q,y-.01,z,.07,.83,.88,'#7a4f2a'); }; jer(-5,0,-4); jer(-3.4,0,-4.1,'#c69843'); jer(-4.3,.8,-4.1); jer(5.2,0,-4.2); 
    const tay=(x,y,z)=>{ const g=new T.CylinderGeometry(.42,.42,.26,18); g.translate(x,y+.13,z); b.add(g,'#1d1c22',0,P()); const h=new T.CylinderGeometry(.22,.22,.28,14); h.translate(x,y+.13,z); b.add(h,'#4d4b55',0,P()); }; for(let i=0;i<4;i++) tay(4.1+R(i)*.1,i*.27,-3.4); tay(5,.0,-2.8); tay(-5.4,0,-2.4);
    box(3.0,0,-4.6,1.3,2.5,.6,'#4d3626'); for(let i=0;i<3;i++){ box(3.0,.55+i*.7,-4.35,1.24,.07,.6,'#8a6242'); for(let j=0;j<3;j++) box(2.62+j*.38,.62+i*.7,-4.25,.24,.2+R(i,j)*.24,.24,['#a8382c','#3d6f86','#c79a3a','#5f7a45'][(i*3+j)%4]); }
    box(-2.4,3.1,-5.3,1.7,.95,.06,'#8b2f22'); text('ENJIN',-2.4,3.32,-5.22,.055,'#ecd9ae'); box(0,5.2,1.2,.05,2,.05,'#1d1c22'); box(0,4.95,1.2,.7,.28,.7,'#2f6b4f'); box(0,4.82,1.2,.4,.14,.4,'#fff0b8',2);
    { box(3.6,0,-.4,1.1,.9,.6,'#c4301f'); for(let i=0;i<3;i++) box(3.6,.14+i*.25,-.08,.98,.04,.03,'#f0d9a8'); box(3.6,.92,-.4,.9,.1,.4,'#9aa0ad'); }
    // barang bangsal
    const sil=(x,y,z,r,h,c,m=0)=>{ const g=new T.CylinderGeometry(r,r,h,16); g.translate(x,y+h/2,z); b.add(g,c,m,P()); }, tong=(x,z,c)=>{ sil(x,0,z,.36,1.0,c); for(const y of[.3,.64]) sil(x,y,z,.38,.05,'#2a2730'); sil(x,.98,z,.3,.03,'#2a2730'); };
    tong(-3.1,-2.5,'#2f6fae'); tong(-3.75,-1.9,'#c4421f'); tong(-2.75,-3.2,'#c79a3a');
    box(1.5,0,-3.3,.12,3.3,.12,'#d8a321'); box(1.5,0,-3.3,.9,.1,1.2,'#d8a321'); box(.75,3.2,-3.3,1.7,.14,.14,'#d8a321'); box(.1,2.3,-3.3,.05,.95,.05,'#17161f'); box(.1,1.75,-3.3,.62,.46,.5,'#6d6a76'); box(.1,2.18,-3.3,.5,.13,.36,'#c4301f'); box(.1,1.6,-3.3,.44,.17,.38,'#45434f'); for(let i=0;i<4;i++) box(-.1+i*.135,2.31,-3.3,.06,.05,.2,'#d6dae0'); box(.47,1.85,-3.3,.07,.34,.34,'#2a2730');
    box(-1.55,0,-4.7,.1,3.2,.1,'#8a6242'); box(-.95,0,-4.7,.1,3.2,.1,'#8a6242'); for(let i=0;i<6;i++) box(-1.25,.4+i*.48,-4.7,.6,.07,.1,'#a87a52');
    tay(2.5,0,5.0); tay(2.65,.27,5.05); box(-2.35,0,4.9,.95,.4,.6,'#c4301f'); box(-2.35,.4,4.9,.6,.08,.08,'#2a2730'); for(const x of[-2.65,-2.05]) box(x,.24,5.21,.12,.09,.03,'#d6dae0'); sil(-1.45,0,5.7,.2,.3,'#9aa0ad'); sil(-1.45,.28,5.7,.17,.03,'#3f6f9a'); box(1.45,.0,6.1,.62,.05,.07,'#9aa0ad'); box(1.05,.0,5.75,.4,.05,.07,'#c79a3a'); jer(3.1,0,6.3,'#c69843');
    return base.build(); }
  if(n===-3.5){ // tapak Car Meet: podium tiga tingkat, pentas pusing dan parkir di kiri kanan
    const nc=['#ff5fa2','#5fe0e8','#ffe14a','#8b6bff'], disc=(x,y,z,r,h,c,m=0)=>{ const g=new T.CylinderGeometry(r,r,h,40); g.translate(x,y,z); b.add(g,c,m,P()); };
    box(0,-.3,6,100,.3,60,'#454350'); for(let i=0;i<14;i++) for(let j=0;j<9;j++) if((i+j)%2) box(-19.5+i*3,.003,-7+j*3,3,.004,3,'#4c4a58'); box(0,-.3,-26,130,.29,10,'#3f6146');
    // dinding papan tanda
    box(0,0,-10.4,19,.5,1.2,'#26252d'); box(0,.5,-10.6,18,6.1,.4,'#17161c'); box(0,1,-10.37,17.2,3.2,.05,'#231a3d',2); for(let i=0;i<9;i++) box(-7.6+i*1.9,1.0,-10.33,.95,.5+((i*7)%5)*.5,.03,['#5a2f7a','#7a2f66','#2f5a7a'][i%3],2);
    box(0,4.35,-10.36,16.6,1.9,.06,'#d6337c'); box(0,4.47,-10.32,16.2,1.66,.05,'#2a1238',2); text(globalThis.BKMEET||'CAR MEET',0,4.62,-10.26,globalThis.BKMEET==='TRUCK MEET'?.23:.26,'#ffe14a'); for(const s of[-1,1]){ box(s*9.3,0,-10.3,.34,7.4,.34,'#8f98ad'); for(let i=0;i<7;i++) box(s*9.3,.7+i*.95,-10.08,.24,.24,.1,nc[i%4],2); } box(0,7.2,-10.3,19,.26,.34,'#8f98ad'); for(let i=0;i<12;i++){ box(-8.2+i*1.5,6.82,-10.1,.44,.4,.44,'#26252d'); box(-8.2+i*1.5,6.7,-9.95,.36,.12,.36,nc[i%4],2); }
    // podium: 1 di tengah, 2 kiri, 3 kanan
    for(const [x,h,c,d,t] of[[0,1.45,'#f2c14e','#a87a1c','1'],[-5.75,.95,'#d6dbe6','#8b93a6','2'],[5.75,.6,'#d08a52','#8a5226','3']]){ box(x,0,-6.2,5.5,h,3.5,'#2b2933'); box(x,h,-6.2,5.6,.07,3.6,c); box(x,h-.14,-4.42,5.5,.12,.06,c,2); box(x,0,-4.42,5.5,.1,.06,d); box(x,h*.5-.3,-4.43,.95,.62,.05,d); text(t,x,h*.5-.24,-4.39,.1,'#fff6d8'); for(const s of[-1,1]) box(x+s*2.72,0,-4.44,.08,h,.05,c); }
    // pentas pusing
    disc(0,.05,2.2,3.35,.1,'#26252d'); disc(0,.1,2.2,3.1,.1,'#3b3a45'); for(let i=0;i<30;i++){ const a=i*Math.PI/15; box(Math.cos(a)*3.2,.1,2.2+Math.sin(a)*3.2,.17,.05,.17,nc[i%4],2); } box(0,.005,-2.6,2,.015,3,'#8e2440'); for(const s of[-1,1]) box(s*1,.006,-2.6,.07,.02,3,'#f2c14e');
    // petak parkir serong, tali merah dan khemah
    for(const s of[-1,1]) for(let i=0;i<5;i++) b.box(s*10.6,.012,-3.1+i*3.3,4.8,.014,.09,'#f1e6cc',0,P(),(u,v,q)=>[u,v,q+(u-s*10.6)*s*-.35]); for(const s of[-1,1]) for(let i=0;i<5;i++){ const x=s*(4.6+i*.0), z=-.6+i*1.5; box(x,.0,z,.1,.85,.1,'#f2c14e'); if(i<4) box(x,.62,z+.75,.05,.07,1.5,'#c4304a'); }
    for(const [x,z,c,t] of[[-17,-5.6,'#d8302f','SATAY'],[17,-5.6,'#17b8a6','AIR'],[-17,.6,'#8b4ae0','RIM'],[17,.6,'#e8b431','CAT']]){ for(const s of[-1,1]) for(const q of[-1,1]) box(x+s*1.7,0,z+q*1.2,.1,2.4,.1,'#e9e2d2'); for(let i=0;i<8;i++) b.box(x-1.65+i*.47,2.62,z,.47,.12,2.9,i%2?'#f4efe2':c,0,P(),(X,Y,Z)=>[X,Y+(1.45-Math.abs(Z-z))*.45,Z]); box(x,0,z+.9,3.2,.95,.5,'#8d6240'); box(x,.95,z+.9,3.3,.07,.6,'#e9e2d2'); box(x,.2,z-1.1,3.2,1.9,.06,'#f0c676',2); box(x,2.02,z+1.38,2.8,.62,.06,'#241f2c'); text(t,x,2.1,z+1.44,.09,'#fff1c2'); for(let i=0;i<4;i++) box(x-1.1+i*.7,1.02,z+.9,.24,.26,.24,nc[i]); }
    // lampu berjuntai
    for(const s of[-1,1]) for(const z of[-9,9.5]) box(s*14,0,z,.16,6,.16,'#33323c'); for(const z of[-9]) for(let i=1;i<28;i++){ const u=i/28; box(-14+28*u,5.85-Math.sin(u*Math.PI)*1.1,z,.17,.19,.17,nc[i%4],2); } for(const s of[-1,1]) for(let i=1;i<12;i++){ const u=i/12; box(s*14,5.85-Math.sin(u*Math.PI)*.8,-9+18.5*u,.17,.19,.17,nc[(i+1)%4],2); }
    for(let x=-44;x<44;x+=2.4) bush(x,-20.5,.95,'#33604a'); for(const x of[-21.5,-26,21.5,26]) palm(x,-8.5,5);
    return base.build(); }
  if(n===-4){ // tapak Event Sabtu
    box(0,-.3,6,90,.3,50,'#4b4956'); for(let i=-9;i<10;i++) if(Math.abs(i)>1) box(i*3.2,.004,-3.4,.1,.01,5,'#d9d2c0'); for(let i=-9;i<10;i++) box(i*3.2,.004,9.5,.1,.01,5,'#d9d2c0'); box(0,-.3,-22,120,.28,8,'#3f6146');
    // pentas dan skrin
    box(0,0,-7.6,13,.6,3.4,'#26252d'); box(0,.52,-5.88,13,.1,.06,'#ff5fa2',2); for(let i=0;i<13;i++) box(-6+i,.12,-5.88,.7,.28,.04,'#3a3843'); box(0,.6,-9.1,11.6,5.1,.3,'#17161c'); box(0,.95,-8.93,10.9,3.0,.04,'#1c2350',2); box(0,4.15,-8.93,10.9,1.3,.05,'#2a1238',2); text('EVENT SABTU',0,4.42,-8.86,.12,'#ffe14a');
    for(const s of[-1,1]){ box(s*6.6,0,-8.4,.3,6.6,.3,'#8f98ad'); box(s*5.4,.6,-7.2,1.7,1.6,1.1,'#1d1c23'); box(s*5.4,2.2,-7.2,1.5,1.2,1,'#26252d'); for(const [y,r] of[[1.05,.42],[1.75,.3],[2.8,.36]]){ const g=new T.CylinderGeometry(r,r,.06,14); g.rotateX(Math.PI/2); g.translate(s*5.4,y,y<2?-6.63:-6.68); b.add(g,'#4b4a56',0,P()); const h=new T.CylinderGeometry(r*.4,r*.4,.08,10); h.rotateX(Math.PI/2); h.translate(s*5.4,y,y<2?-6.6:-6.65); b.add(h,'#c8ccd6',0,P()); } }
    box(0,6.5,-8.4,13.5,.25,.3,'#8f98ad'); const nc=['#ff5fa2','#5fe0e8','#ffe14a','#8b6bff']; for(let i=0;i<10;i++){ box(-5.85+i*1.3,6.12,-8.2,.42,.4,.42,'#26252d'); box(-5.85+i*1.3,6.0,-8.05,.34,.12,.34,nc[i%4],2); }
    // khemah gerai
    for(const [x,z,c,t] of[[-12.5,-5.4,'#d8302f','KOPI'],[-16.8,-5.4,'#17b8a6','NASI'],[12.5,-5.4,'#e8b431','RIM'],[16.8,-5.4,'#8b4ae0','CAT']]){ for(const s of[-1,1]) for(const q of[-1,1]) box(x+s*1.7,0,z+q*1.2,.1,2.4,.1,'#e9e2d2'); for(let i=0;i<8;i++) b.box(x-1.65+i*.47,2.62,z,.47,.12,2.9,i%2?'#f4efe2':c,0,P(),(X,Y,Z)=>[X,Y+(1.45-Math.abs(Z-z))*.45,Z]); box(x,.0,z+.9,3.2,.95,.5,'#8d6240'); box(x,.95,z+.9,3.3,.07,.6,'#e9e2d2'); box(x,.2,z-1.1,3.2,1.9,.06,'#f0c676',2); box(x,2.02,z+1.38,2.8,.62,.06,'#241f2c'); text(t,x,2.1,z+1.44,.09,'#fff1c2'); for(let i=0;i<4;i++) box(x-1.1+i*.7,1.02,z+.9,.24,.26,.24,nc[i]); }
    // tiang dan lampu berjuntai
    for(const s of[-1,1]) for(const z of[-1.5,6.5]) box(s*9.4,0,z,.16,5.4,.16,'#33323c'); for(const z of[-1.5,6.5]) for(let i=1;i<20;i++){ const u=i/20; box(-9.4+18.8*u,5.25-Math.sin(u*Math.PI)*1.1,z,.16,.18,.16,nc[i%4],2); } for(const s of[-1,1]) for(let i=1;i<9;i++){ const u=i/9; box(s*9.4,5.25-Math.sin(u*Math.PI)*.7,-1.5+8*u,.16,.18,.16,nc[(i+1)%4],2); }
    // pentas bulat, pagar dan pokok
    for(const [q,h,c,m] of[[3.3,.1,'#26252d',0],[3.05,.14,'#3b3a45',0]]){ const g=new T.CylinderGeometry(q,q,h,32); g.translate(0,h/2,0); b.add(g,c,m,P()); } for(let i=0;i<24;i++){ const a=i*Math.PI/12; box(Math.cos(a)*3.18,.1,Math.sin(a)*3.18,.16,.05,.16,nc[i%4],2); }
    for(let i=0;i<9;i++) if(Math.abs(i-4)>1) box(-9.6+i*2.4,0,4.6,1.9,.75,.08,i%2?'#e9e2d2':'#d8302f'); for(let x=-42;x<42;x+=2.3) bush(x,-17,.95,'#33604a'); for(const x of[-22,-26,22,26]) palm(x,-8,5);
    return base.build(); }
  if(n<=-60&&n>-70){ // Lumba Pantai: -60 dan -61 jubin 48 m, -62 lembaran ombak, -63 dan -64 pintu gerbang
    const W=48, pc=['#e8433f','#f2b02e','#2fa5b3','#e9709a','#5bab5f'], v=-60-n; let sd=v*977+13; const R=()=>(sd=sd*16807%2147483647)/2147483647;
    if(n===-62){ for(let i=0;i<24;i++){ const x=-23+i*2, q=Math.sin(i*Math.PI/6)*.35+Math.sin(i*Math.PI/3+1)*.2; box(x,.05,q+.1,2.05,.05,.5,'#ffffff',2); box(x,.045,q+.75,2.05,.03,.9,'#c9f5ee'); box(x,.03,q+6.6,2.05,.03,11.6,'#4fc4c4'); if(i%2) box(x,.062,q+2.1,1.5,.012,.14,'#eafffa',2); if(i%3===1) box(x,.062,q+3.6,1.9,.012,.12,'#a8ebe4'); } return base.build(); }
    if(n<=-63){ const st=n===-63; for(let i=0;i<14;i++) for(let j=0;j<(st?1:2);j++) box(-6.5+i,.014,j*.5+.2,1,.02,.5,(i+j)%2||st?'#fffaf0':'#1b1a20'); for(const s of[-1,1]){ box(s*7.6,0,0,.3,5.4,.3,'#a9794f'); for(let i=0;i<6;i++) box(s*7.6,.5+i*.8,.02,.36,.3,.36,pc[i%5]); box(s*7.6,5.4,0,.9,.16,.9,'#c9a55c'); } box(0,4.0,0,15.4,1.7,.24,st?'#1f9aa0':'#e8433f'); box(0,5.7,0,15.8,.16,.4,'#f6ead0'); box(0,3.9,0,15.8,.14,.4,'#f6ead0'); text(st?'LUMBA PANTAI':'TAMAT',0,4.3,.2,st?.19:.22,'#fffdf2'); for(let i=0;i<16;i++) box(-7.1+i*.95,3.62,.05,.42,.32,.04,pc[i%5],2); return base.build(); }
    // pasir: lembut di tepi pokok, padat dan basah berhampiran air
    box(0,-.4,-24,W,.4,26,'#f3dba2'); box(0,-.4,-7.9,W,.4,7,'#fff0c4'); const lk=['#ffeab4','#fbe0a4','#f2d293','#dfb87c']; for(let i=0;i<4;i++) box(0,-.4,-4.6+i*3.05,W,.4,3.06,lk[i]); box(0,-.4,7.6,W,.395,3.2,'#cfa56a'); box(0,-.6,15,W,.52,13,'#4fc4c4'); box(0,-.6,28,W,.5,14,'#2fa5b3'); box(0,-.6,60,W,.48,50,'#1f7f9c');
    for(let k=0;k<3;k++) for(let i=0;i<16;i++) box(-23+i*3+.5,.004,-3.07+k*3.05,1.3,.012,.13,'#fff3d2'); for(let i=0;i<70;i++) box(-24+R()*48,.004,-15+R()*13,.5+R()*.7,.01,.1,R()<.5?'#c9a96e':'#f8e4b8'); for(let i=0;i<26;i++) box(-24+R()*48,.004,-3+R()*9,.4+R()*.5,.01,.09,'#cfae78');
    for(let i=0;i<22;i++){ const z=10+R()*32; box(-24+R()*48,-.06,z,1.2+R()*2,.02,.13,z<21?'#a8ebe4':z<35?'#6fcfd4':'#4a9fb8',z<21?2:0); }
    // tali bendera, payung, pokok, papan luncur dan orang ramai
    for(let i=0;i<16;i++){ const x=-22.5+i*3; box(x,0,-6.7,.09,.8,.09,'#fffaf0'); for(let j=0;j<4;j++) box(x+.4+j*.72,.62-Math.sin((j+.5)*Math.PI/4)*.16,-6.7,.3,.22,.03,pc[(i+j)%5]); }
    const pay=(x,z,c)=>{ box(x,0,z,.07,2,.07,'#fffaf0'); b.add(new T.ConeGeometry(1.5,.6,10).translate(x,2.15,z),c,0,P()); b.add(new T.ConeGeometry(.78,.32,10).translate(x,2.33,z),'#fffaf0',0,P()); for(const s of[-1,1]) box(x+s*.9,.14,z+.2,.6,.08,1.5,'#fffaf0'); };
    const org=(x,z,c,h)=>{ const kl=['#8a5a3a','#c98a5e','#e0ac7e'][R()*3|0]; box(x,0,z,.3,.42,.22,['#2b4a7a','#e8433f','#f2b02e'][R()*3|0]); box(x,.42,z,.36,.44,.24,c); box(x,.88,z,.26,.26,.24,kl); box(x,1.1,z,.28,.09,.26,'#2a1d18'); if(h) for(const s of[-1,1]) box(x+s*.24,.75,z,.09,.5,.09,kl); };
    for(let i=0;i<5;i++) pay(-20+i*9.6+(v?4:0),-10.5-R()*2,pc[(i+v*2)%5]); for(let i=0;i<13;i++) org(-22+i*3.6+R(),-7.8-R()*1.4,pc[R()*5|0],R()<.55);
    for(let i=0;i<7;i++) palm(-21+i*7+R()*2,-15-R()*7,4+R()*2); for(let i=0;i<8;i++) bush(-22+i*6.2,-19-R()*7,.9+R()*.6,i%2?'#5d9a5a':'#4f8f56'); b=base; const gx=v?-9:10; { const c=v?'#3fb0a6':'#e8735a', t=v?'KELAPA':'CENDOL', z=-13.6; box(gx,0,z,6,.3,3.4,'#a9794f'); box(gx,.3,z-1.4,5.4,2.4,.2,'#c99a63'); box(gx,.3,z+1.1,5.2,.95,.5,c); box(gx,1.25,z+1.1,5.4,.09,.75,'#f6ead0'); for(const s of[-1,1]) box(gx+s*2.6,.3,z+1.3,.16,2.5,.16,'#7d5533'); for(let k=0;k<4;k++) box(gx,2.75+k*.3,z,6.6-k*1.1,.32,4-k*.95,k%2?'#c9a55c':'#b58f49'); box(gx,2.1,z+2,t.length*.72+.5,.8,.1,'#f6ead0'); text(t,gx,2.2,z+2.08,.1,c); }
    // pelampung laut dan bot
    for(let i=0;i<6;i++){ const x=-20+i*8; b.add(new T.SphereGeometry(.42,10,6).translate(x,.12,13.6),i%2?'#ffffff':'#e8433f',0,P()); } { const x=v?8:-12, z=21+v*5, c=pc[v?0:1]; b.box(x,.05,z,4.4,.6,1.5,c,0,P(),(u,y,q)=>[u,y+Math.pow(Math.abs(u-x)/2.2,3)*.4,z+(q-z)*(1-Math.pow(Math.abs(u-x)/2.25,3)*.7)]); box(x,.36,z,3.2,.04,1,'#a9794f'); box(x+.1,.4,z,.1,3.6,.1,'#fffaf0'); b.add(new T.ConeGeometry(1.2,2.7,3).scale(1,1,.06).translate(x-.95,2.15,z),'#fffaf0',0,P()); }
    return base.build(); }
  if(n<=-10){ // litar drift: -10, -11
    const id=-10-n, Q=path(id), N=Q.length, nc=['#ff5fa2','#5fe0e8','#ffe14a','#8b6bff']; let sd=TRACKS[id].seed; const rnd=()=>{ sd=(sd*16807)%2147483647; return sd/2147483647; }; const xs=Q.map(o=>o.x), zs=Q.map(o=>o.z), x0=Math.min(...xs)-34, x1=Math.max(...xs)+34, z0=Math.min(...zs)-34, z1=Math.max(...zs)+34;
    // pita rata mengikut laluan, dari jarak a ke b di kiri (+) atau kanan (-)
    const strip=(a,b1,y,c,ok,m=0)=>{ const v=[]; for(let s=0;s<N;s++){ if(ok&&!ok(s)) continue; const o=Q[s], q=Q[(s+1)%N], A=[o.x+o.nx*a,y,o.z+o.nz*a], B=[o.x+o.nx*b1,y,o.z+o.nz*b1], C=[q.x+q.nx*b1,y,q.z+q.nz*b1], E=[q.x+q.nx*a,y,q.z+q.nz*a]; for(const [I,J,K] of[[A,B,C],[A,C,E]]) v.push(...((J[2]-I[2])*(K[0]-I[0])-(J[0]-I[0])*(K[2]-I[2])>0?[I,J,K]:[I,K,J]).flat()); } if(!v.length) return; const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(v,3)); g.setAttribute('normal',new T.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3)); b.add(g,c,m,P()); };
    box((x0+x1)/2,-.4,(z0+z1)/2,x1-x0+80,.36,z1-z0+80,'#3b5a48'); strip(-HW-3.4,HW+3.4,0,'#5b5866'); strip(-HW,HW,.015,'#3a3944'); strip(-1.7,1.7,.02,'#33323c'); strip(HW-.34,HW-.16,.03,'#f1e6cc'); strip(-HW+.16,-HW+.34,.03,'#f1e6cc'); strip(-.09,.09,.03,'#8d8896',s=>s%6<3);
    for(const [k,c] of[[0,'#d8302f'],[1,'#f4efe2']]) for(const s of[-1,1]) strip(s*HW-.45*(s<0),s*HW+.45*(s>0),.035,c,q=>(q>>1)%2===k);
    // zon bonus: anak panah menyala
    for(const z of Q.zones){ const c=nc[Q.zones.indexOf(z)%4]; for(const s of[-1,1]) strip(s*(HW-1),s*(HW-1.28),.034,c,q=>Math.abs(q-z)<9,2); for(let k=-8;k<9;k+=4){ const o=Q[(z+k+N)%N], h=Math.atan2(-o.tz,o.tx); for(const s of[-1,1]){ const g=new T.BoxGeometry(2.6,.02,.42); g.rotateY(s*.75); g.translate(0,0,s*.9); g.rotateY(h); g.translate(o.x,.032,o.z); b.add(g,c,0,P()); } } }
    // garis mula
    { const o=Q[0], h=Math.atan2(-o.tz,o.tx); for(let i=0;i<14;i++) for(let j=0;j<2;j++){ const g=new T.BoxGeometry(.8,.02,HW*2/14); g.translate(j*.8+1.8,.04,-HW+HW/14+i*HW/7); g.rotateY(h); g.translate(o.x,0,o.z); b.add(g,(i+j)%2?'#f4efe2':'#17161c',0,P()); } }
    // penghadang
    const lp={}; for(let s=0;s<N;s++) for(const q of[-1,1]){ const o=Q[s], bx=o.x+o.nx*q*(HW+.75), bz=o.z+o.nz*q*(HW+.75), l=lp[q]; if(l&&Math.hypot(bx-l[0],bz-l[1])<1.95) continue; lp[q]=[bx,bz,(l?.[2]||0)+1]; const bn=lp[q][2], h=Math.atan2(-o.tz,o.tx), hot=Q[s].zone, g=new T.BoxGeometry(1.9,.62,.42); g.rotateY(h); g.translate(o.x+o.nx*q*(HW+.75),.31,o.z+o.nz*q*(HW+.75)); b.add(g,hot?(bn%2?'#26252d':'#ffcf33'):bn%2?'#d8302f':'#eee8da',0,1+(bn+(q>0?0:100))%200); }
    const dist=(x,z)=>{ const o=Q[near(Q,x,z)]; return Math.hypot(o.x-x,o.z-z); }, put=[]; const spot=(r,t,far=99)=>{ for(let i=0;i<t*5;i++){ const x=x0+rnd()*(x1-x0), z=z0+rnd()*(z1-z0), d=dist(x,z); if(d>HW+3.6+r&&d<far&&put.every(p=>Math.hypot(p[0]-x,p[1]-z)>p[2]+r)){ put.push([x,z,r]); return [x,z]; } } };
    // skrin besar di tengah
    { const [x,z]=TRACKS[id].screen; put.push([x,z,7]); box(x,0,z,11,.5,2.2,'#26252d'); box(x,.5,z-.3,10.6,3.9,.5,'#17161c'); box(x,.8,z-.03,10,3.3,.06,'#2a1238',2); text('DRIFT',x,2.35,z+.03,.27,'#ffe14a'); for(let i=0;i<16;i++) box(x-4.6+i*.61,.95,z+.02,.44,.25+.95*Math.abs(Math.sin(i*1.3)*Math.sin(i*.55+1)),.06,nc[(i>>1)%4],2); }
    // blok bangunan dan bekas kargo
    for(let k=0;k<26;k++){ const p=spot(4.6,60,HW+24); if(!p) continue; const [x,z]=p, h=2.2+(k%3)*.9, c=['#4a4560','#6b4a52','#3f5a66','#75603f'][k%4]; box(x,0,z,7.4,h,5,c); box(x,h,z,7.7,.22,5.3,'#2d2b37'); for(let i=0;i<4;i++) for(let j=0;j<(h>3?2:1);j++) box(x-2.7+i*1.8,.8+j*1.5,z+2.5,1.1,.8,.06,(i*3+j+k)%4?'#f0c676':'#2b2a38',(i*3+j+k)%4?2:0); box(x+3.7,.6,z,.06,.9,2.4,'#f0c676',2); box(x-1.5,h+.2,z-.6,1.6,.7,1.3,'#8f98ad'); }
    for(let k=0;k<22;k++){ const p=spot(2.4,50,HW+13); if(!p) continue; const c=['#d8302f','#17b8a6','#e8b431','#3f6fb0','#8b4ae0'][k%5], n2=1+k%2; for(let j=0;j<n2;j++){ box(p[0],j*1.45,p[1],4.4,1.42,1.8,j?['#e8b431','#d8302f'][k%4>>1]:c); for(let i=0;i<7;i++) box(p[0]-1.9+i*.63,j*1.45+.12,p[1]+.91,.1,1.18,.04,'#2b2a33'); } }
    for(let k=0;k<30;k++){ const p=spot(1.7,30,HW+20); if(p) k%3?palm(p[0],p[1],3.6+rnd()*1.6):bush(p[0],p[1],1+rnd()*.7,'#33604a'); } for(let k=0;k<80;k++){ const p=spot(.9,16,HW+16); if(p) bush(p[0],p[1],.7+rnd()*.7,k%2?'#3f6d50':'#2f5a48'); }
    // timbunan tayar di selekoh dan tiang lampu
    for(const z of Q.zones) for(let k=-6;k<7;k+=3){ const o=Q[(z+k+N)%N], q=o.k>0?-1:1; for(let j=0;j<3;j++){ const g=new T.CylinderGeometry(.46,.46,.3,10); g.translate(o.x+o.nx*q*(HW+1.75),.16+j*.31,o.z+o.nz*q*(HW+1.75)); b.add(g,j===1?'#eee8da':'#1c1b22',0,P()); } }
    for(const l of driftLamps(id)){ box(l[0],0,l[2],.22,5,.22,'#33323c'); box(l[0],4.9,l[2],1.1,.2,.5,'#26252d'); box(l[0],4.78,l[2],.9,.12,.4,'#fff1c2',2); }
    return base.build(); }
  if(n===-5){ // jubin trek Drag Sabtu, panjang 48 m
    const W=48, nc=['#ff5fa2','#5fe0e8','#ffe14a','#8b6bff']; box(0,-.3,-9,W,.3,18,'#4b4956'); box(0,-.3,4.6,W,.31,8,'#35343e'); box(0,-.3,24,W,.36,31,'#33523d'); box(0,-.3,9.6,W,.42,1.6,'#5d5a68');
    box(0,.005,4.5,W,.02,.12,'#ffe14a'); box(0,.005,1.1,W,.02,.1,'#f1e6cc'); box(0,.005,8,W,.02,.1,'#f1e6cc'); for(const z of[2.3,3.5,5.6,6.8]) for(let k=0;k<4;k++) box(-18+k*12,.003,z,11.9,.01,.3,'#27262e'); 
    for(let k=0;k<16;k++){ const x=-22.5+k*3; box(x,0,.45,2.9,.72,.26,k%2?'#e9e2d2':'#2b2a33'); box(x,.72,.45,2.9,.09,.14,nc[k%4],2); }
    // dek penonton bertingkat
    box(0,0,-6.4,W,1.25,4.2,'#3a3945'); box(0,1.25,-4.36,W,.1,.1,'#ff5fa2',2); for(let k=0;k<12;k++) box(-22+k*4,.15,-4.28,.22,1,.06,'#5a5868'); for(let k=0;k<24;k++) box(-23+k*2,.45,-4.26,.9,.4,.04,nc[k%4],2);
    // skrin besar
    for(const [x,t,c] of[[-12,'DRAG SABTU','#ffe14a'],[12,'RAJA TREK','#5fe0e8']]){ box(x,1.2,-9.3,15.5,6.6,.4,'#17161c'); box(x,2.75,-9.06,14.7,1.45,.05,'#2a1238',2); text(t,x,3.0,-9.0,.19,c); for(let i=0;i<24;i++){ const h=.4+1.7*Math.abs(Math.sin(i*.9+x)*Math.sin(i*2.3)); box(x-6.9+i*.6,4.6,-9.04,.44,h,.06,nc[(i/3|0)%4],2); } box(x,7.7,-9.1,15.5,.12,.2,x<0?'#ff5fa2':'#8b6bff',2); }
    // menara lampu dan bunting
    for(let k=0;k<4;k++){ const x=-18+k*12; box(x,0,-.2,.2,6.3,.2,'#8f98ad'); box(x,6.1,-.1,1.9,.7,.3,'#26252d'); for(let i=-1;i<2;i++) box(x+i*.58,6.2,.08,.42,.44,.06,'#fff6da',2); box(x,4.4,0,.3,.3,.3,nc[k],2); for(let i=1;i<16;i++){ const u=i/16; b.box(x+12*u,5.05-Math.sin(u*Math.PI)*.9,-.2,.34,.4,.03,nc[(i+k)%4],i%2?2:0,P()); } }
    for(let k=0;k<15;k++) bush(-22.6+k*3.2,11.2+(k%3)*.5,.55+(k%4)*.08,'#2f5a48');
    return base.build(); }
  if(n===-6||n===-7){ const st=n===-6, nc=['#ff5fa2','#5fe0e8','#ffe14a','#8b6bff']; for(let i=0;i<8;i++) for(let j=0;j<(st?1:4);j++) box(j*.5,.014,1.5+i*.85,.5,.02,.85,(i+j)%2||st?'#fff6e2':'#1b1a20',st?0:0);
    for(const x of[-3.9,3.9]){ box(x,0,.0,.34,5.1,.34,'#26252d'); for(let i=0;i<8;i++) box(x,.35+i*.58,.2,.2,.3,.05,nc[i%4],2); } box(0,3.3,0,8.2,1.75,.3,'#17161c'); box(0,5.02,.02,8.4,.12,.34,st?'#5fe0e8':'#ffe14a',2); box(0,3.2,.02,8.4,.12,.34,st?'#ff5fa2':'#e2342c',2); text(st?'MULA':'TAMAT',0,3.72,.18,.18,st?'#6df08a':'#ffe14a'); return base.build(); }
  if(n===-3.2){ // bilik dyno: dinding kedap bunyi, skrin besar, bilik kawalan berkaca dan saluran udara
    const wall=(w,h,x,y,z,ry,c)=>{ const g=new T.PlaneGeometry(w,h); g.rotateY(ry); g.translate(x,y,z); b.add(g,c,0,P()); }, X=8, Z=-4.6, F=30, cy='#5ff0ff';
    box(0,-.36,20,120,.3,60,'#24252f'); box(0,-.3,(F+Z)/2,X*2,.3,F-Z,'#4a4c5b'); for(let i=0;i<8;i++) box(-X+1+i*2,-.004,(F+Z)/2,.03,.01,F-Z,'#3d3f4d'); for(let j=0;j<8;j++) box(0,-.004,Z+1+j*2,X*2,.01,.03,'#3d3f4d');
    wall(X*2,7,0,3.5,Z,0,'#343645'); for(const s of[-1,1]) wall(F-Z,7,s*X,3.5,(F+Z)/2,-s*Math.PI/2,'#2e303e');
    // panel busa kedap bunyi, jalur cahaya dan kaki dinding
    for(let i=0;i<20;i++) for(let j=0;j<6;j++){ const x=-X+.4+i*.8, y=1.02+j*.62; if(x>-2.05&&x<4.35&&y>1.3&&y<4.0) continue; if(x<-3.1&&x>-7.4&&y>1.3&&y<3.2) continue; box(x,y,Z+.03,.72,.54,.1,(i+j)%2?'#3f4152':'#282a36'); box(x,y+.12,Z+.12,.44,.3,.06,(i+j)%2?'#4a4d60':'#30323f'); }
    box(0,0,Z+.04,X*2,.86,.08,'#1f202a'); box(0,.86,Z+.05,X*2,.07,.09,cy,2); box(0,.1,Z+.09,X*2,.09,.04,'#e0a91f');
    // skrin besar: bingkai, kaca gelap, garisan graf
    box(1.15,1.5,Z+.06,6.1,2.5,.14,'#14141b'); box(1.15,1.62,Z+.19,5.86,2.26,.03,'#0b1d22',2); for(let i=1;i<5;i++) box(1.15,1.62+i*.42,Z+.215,5.7,.018,.01,'#1c4148',2); for(let i=0;i<9;i++) box(-1.6+i*.69,1.66,Z+.215,.018,1.9,.01,'#173840',2);
    text('KUASA',-.98,3.6,Z+.24,.052,cy); for(const s of[-1,1]) box(1.15+s*2.4,4.0,Z+.2,.1,.7,.1,'#14141b');
    text('BILIK TUNE',1.1,4.32,Z+.14,.1,'#ffc53d'); box(1.1,4.2,Z+.06,6.2,.74,.06,'#1a1a23');
    // bilik kawalan di sebalik kaca
    box(-5.25,1.35,Z+.05,4.2,1.85,.1,'#14141b'); box(-5.25,1.46,Z+.12,3.96,1.63,.03,'#17344a',2); box(-5.25,1.46,Z+.15,3.9,.42,.05,'#22232e'); for(let i=0;i<3;i++){ box(-6.5+i*1.2,1.86,Z+.17,.86,.56,.04,'#0e0e14'); box(-6.5+i*1.2,1.9,Z+.2,.76,.46,.02,['#2fb8ea','#6df08a','#ffb52e'][i],2); } box(-4.0,1.85,Z+.17,.34,.62,.05,'#c98d64'); box(-4.0,1.62,Z+.18,.62,.42,.06,'#d8302f'); box(-4.0,2.35,Z+.18,.4,.16,.07,'#17161c'); for(const s of[-1,0,1]) box(-5.25+s*1.32,1.35,Z+.2,.07,1.85,.06,'#14141b');
    // saluran udara dan lampu siling
    { const g=new T.CylinderGeometry(.34,.34,X*2,10); g.rotateZ(Math.PI/2); g.translate(0,5.7,Z+.75); b.add(g,'#6d7180',0,P()); for(let i=0;i<9;i++){ const q=new T.CylinderGeometry(.37,.37,.1,10); q.rotateZ(Math.PI/2); q.translate(-7+i*1.8,5.7,Z+.75); b.add(q,'#8f94a4',0,P()); } }
    for(const [x,z] of[[-2.9,-1.2],[2.6,-1.2]]){ box(x,4.95,z,3.4,.08,.22,'#e6fbff',2); box(x,5.03,z,3.5,.1,.36,'#1f202a'); for(const s of[-1,1]) box(x+s*1.4,5.1,z,.03,1.8,.03,'#1f202a'); }
    // rak alat ukur, botol NOS dan kabel lantai
    box(6.2,0,Z+.75,1.5,1.5,.9,'#23242f'); for(let i=0;i<4;i++){ box(6.2,.16+i*.34,Z+1.22,1.3,.27,.04,'#14141b'); for(let k=0;k<6;k++) box(5.72+k*.19,.25+i*.34,Z+1.25,.09,.07,.02,['#6df08a','#ffb52e','#ff4a4a',cy][(i*2+k*3)%4],2); }
    for(let i=0;i<3;i++){ const g=new T.CylinderGeometry(.17,.17,1.05,12); g.translate(-3.05+i*.42,.56,Z+.55); b.add(g,'#2f6fe0',0,P()); const q=new T.CylinderGeometry(.06,.14,.2,10); q.translate(-3.05+i*.42,1.18,Z+.55); b.add(q,'#c8ccd6',0,P()); box(-3.05+i*.42,.55,Z+.73,.2,.24,.02,'#ffffff'); }
    box(-1.6,.0,-3.1,.09,.03,2.2,'#14141b'); box(2.2,.0,-3.1,.07,.03,2.2,'#23242f');
    // jalur amaran sekeliling tapak dyno
    for(const s of[-1,1]) for(let i=0;i<17;i++) box(-3.2+i*.4,.0,s*1.62,.4,.012,.16,i%2?'#e0a91f':'#1f202a'); for(const s of[-1,1]) for(let i=0;i<8;i++) box(s*3.42,.0,-1.42+i*.4,.16,.012,.4,i%2?'#e0a91f':'#1f202a');
    return b.build(); }
  if(n===-3){ // studio modifikasi: dinding menghadap ke dalam sahaja supaya kamera boleh berpusing
    const wall=(w,h,x,y,z,ry,c)=>{ const g=new T.PlaneGeometry(w,h); g.rotateY(ry); g.translate(x,y,z); b.add(g,c,0,P()); }, X=11, Z=-4.6, F=30;
    box(0,-.36,20,120,.3,60,'#454350'); box(0,-.3,(F+Z)/2,X*2,.3,F-Z,'#6c6975'); for(let i=0;i<11;i++) for(let j=0;j<12;j++) if((i+j)%2) box(-X+1+i*2,-.004,Z+1+j*2,2,.01,2,'#7d7a87');
    wall(X*2,7,0,3.5,Z,0,'#8a8290'); wall(X*2,1.3,0,.65,Z+.02,0,'#7a2f2c'); wall(X*2,.1,0,1.34,Z+.03,0,'#f1e6cc');
    for(const s of[-1,1]){ wall(F-Z,7,s*X,3.5,(F+Z)/2,-s*Math.PI/2,'#7d7685'); wall(F-Z,1.3,s*(X-.02),.65,(F+Z)/2,-s*Math.PI/2,'#6b2926'); }
    // pintu gulung di belakang kiri
    box(-7.6,0,Z+.06,4.6,3.7,.08,'#3a3843'); for(let i=0;i<9;i++) box(-7.6,.08+i*.38,Z+.12,4.3,.33,.06,i%2?'#a7adb5':'#969ca5'); box(-7.6,3.6,Z+.16,4.8,.35,.3,'#e0a91f');
    // papan alat
    box(-2.6,1.75,Z+.08,3.6,1.75,.08,'#6d5241'); const tc=['#c23a32','#e8b431','#3a86c8','#4f9a58']; for(let i=0;i<9;i++){ box(-4.15+i*.39,2.05+(i%3)*.12,Z+.16,.1,.95-(i%4)*.13,.05,'#d5d9e0'); box(-4.15+i*.39,1.95+(i%3)*.12,Z+.17,.16,.26,.06,tc[i%4]); }
    text('MODIFIKASI',0.4,4.0,Z+.12,.13,'#ff7db8'); box(.4,3.86,Z+.06,8.1,.95,.06,'#241f2c');
    // dinding rim
    box(2.3,1.72,Z+.07,4.4,1.8,.06,'#3a3843'); for(let i=0;i<4;i++){ const g=new T.CylinderGeometry(.44,.44,.18,16); g.rotateX(Math.PI/2); g.translate(.8+i*1.02,2.62,Z+.2); b.add(g,'#1d1c23',0,P()); const h=new T.CylinderGeometry(.33,.33,.2,14); h.rotateX(Math.PI/2); h.translate(.8+i*1.02,2.62,Z+.21); b.add(h,['#e8e4da','#f2c14e','#c8ccd6','#d8302f'][i],0,P()); for(let a=0;a<5;a++){ const q=new T.BoxGeometry(.05,.27,.03); q.translate(0,.15,0); q.rotateZ(a*1.2566); q.translate(.8+i*1.02,2.62,Z+.33); b.add(q,'#26252d',0,P()); } }
    // rak cat
    box(6.6,1.7,Z+.35,3,.08,.55,'#b98552'); box(6.6,2.55,Z+.35,3,.08,.55,'#b98552'); const pc=['#c8191d','#eceae4','#11a5ea','#e6bf1f','#2f9e57','#ef6a1f','#6a45b8','#ff6db0']; for(let i=0;i<16;i++){ const y=i<8?1.78:2.63, g=new T.CylinderGeometry(.13,.13,.32,10); g.translate(5.35+(i%8)*.36,y+.16,Z+.36); b.add(g,'#c8ccd6',0,P()); box(5.35+(i%8)*.36,y+.07,Z+.5,.2,.18,.02,pc[(i*3)%8]); }
    // skrin dyno
    box(9.1,1.2,Z+.4,.12,1,.12,'#33323c'); box(9.1,1.9,Z+.42,1.5,1,.1,'#17161c'); box(9.1,1.98,Z+.49,1.34,.84,.02,'#123a3c',2); for(let i=0;i<9;i++) box(8.55+i*.135,2.05+Math.sin(i*.45)*.42*(i/9+.25),Z+.51,.12,.05,.02,'#5fe0a8',2);
    // lampu siling dan rantai
    for(const [x,z] of[[-3.2,-1.2],[2.6,-1.2]]){ box(x,4.95,z,3.6,.1,.3,'#fff6da',2); box(x,5.04,z,3.7,.1,.42,'#33323c'); for(const s of[-1,1]) box(x+s*1.5,5.1,z,.03,1.8,.03,'#33323c'); }
    // garisan keselamatan mengelilingi pelantar
    for(const s of[-1,1]) for(let i=0;i<12;i++) box(-3.3+i*.6,.004,s*2,.34,.01,.12,'#f2c230'); for(const s of[-1,1]) for(let i=0;i<7;i++) box(s*3.75,.004,-1.8+i*.6,.12,.01,.34,'#f2c230');
    { const g=new T.CylinderGeometry(.55,.5,.012,10); g.scale(1.4,1,.8); g.translate(-4.9,.01,1.3); b.add(g,'#4b4850',0,P()); }
    for(let i=0;i<14;i++) box(-6.2+i*.28,.012,2.7+Math.sin(i*.8)*.35,.3,.05,.07,'#d8302f');
    return base.build(); }
  if(n===0||n===-8){ // jubin trek lumba, panjang 48 m; -8 = empat lorong
    const W=48, E=n?3.4:0; box(0,-.3,-9,W,.3,18,'#6f6a72'); box(0,-.3,4.6+E/2,W,.31,8+E,'#45444f'); box(0,-.3,24+E,W,.36,31,'#3f6146'); box(0,-.3,9.6+E,W,.42,1.6,'#8b8488');
    for(let x=-W/2+3;x<W/2;x+=6) for(const z of n?[3.73,6.28,8.83]:[4.5]) box(x,.005,z,3,.02,.13,'#e8dfc4'); box(0,.005,1.1,W,.02,.1,'#f1e6cc'); box(0,.005,8+E,W,.02,.1,'#f1e6cc');
    for(let x=-W/2+1,k=0;x<W/2;x+=2,k++) box(x,0,.45,2,.5,.22,k%2?'#f1e6cc':'#c4483a');
    for(let k=0;k<8;k++) shop(-21+k*6,5.6,k); for(let k=0;k<4;k++){ const x=-18+k*12; box(x,0,.05,.14,5,.14,'#33323c'); box(x,4.95,-.2,.12,.12,.9,'#33323c'); box(x,4.84,-.5,.34,.12,.5,'#fff0b8',2); }
    for(let k=0;k<15;k++) bush(-22.6+k*3.2,11+E+(k%3)*.5,.6+(k%4)*.1,k%2?'#3f7a50':'#376b4b');
    return base.build(); }
  if(n===-1||n===-2||n===-9||n===-9.5){ const st=n===-1||n===-9; for(let i=0;i<(n<-8?12:8);i++) for(let j=0;j<(st?1:3);j++) box(j*.5,.012,1.5+i*.85,.5,.02,.85,(i+j)%2||st?'#f4efe2':'#1b1a20');
    for(const x of[-2.6,2.6]) box(x,0,.1,.2,4.2,.2,'#33323c'); box(0,3.1,.12,6,1.5,.2,st?'#31545c':'#c4483a'); box(0,4.6,.12,6.2,.1,.3,'#f1e6cc'); box(0,3.05,.12,6.2,.1,.3,'#f1e6cc'); text(st?'MULA':'TAMAT',0,3.35,.24,.19,'#ffe7a3'); return base.build(); }
  // tanah. EX = panjang tambahan ke kiri untuk kedai tahap 7 dan 8
  const EX=Math.max(0,-43-L), XA=-82-Math.ceil(EX/20.4)*20.4;
  box(-EX/2,-.3,-10,170+EX,.3,16,'#6f6a72');                      // kawasan belakang
  box(-EX/2,-.3,-.7,170+EX,.36,3.4,'#8b8488');                    // kaki lima
  for(let x=XA;x<82;x+=2.4) box(x,.055,.93,1.2,.02,.16,(Math.round((x+82)/2.4)%2)?'#e9e2d2':'#2b2a31');
  box(-EX/2,-.3,4.6,170+EX,.3,7.4,'#4a4954');                     // jalan
  for(let x=XA;x<82;x+=3.4) box(x,-.005,4.6,1.7,.02,.13,'#e8dfc4');
  box(-EX/2,-.005,1.3,170+EX,.02,.09,'#c9a544'); box(-EX/2,-.005,7.95,170+EX,.02,.09,'#c9a544');
  box(-EX/2,-.3,9.4,170+EX,.4,2.2,'#8b8488');
  for(let x=XA;x<82;x+=2.4) box(x,.095,8.38,1.2,.02,.14,(Math.round((x+82)/2.4)%2)?'#e9e2d2':'#2b2a31');
  if(!pt) box(-EX/2,-.3,45,170+EX,.38,69,'#3f6146'); else { const W=170+EX, X=-EX/2, u0=XA, laut=(z0,z1,y,c)=>box(X,-.5,(z0+z1)/2,W,.5+y,z1-z0,c);
    box(X,-.3,15.5,W,.38,10.2,'#e6cc97'); laut(20.6,22.2,.02,'#cfae78'); laut(22.2,26,-.04,'#59c9c2'); laut(26,33,-.06,'#2fa5b3'); laut(33,80,-.08,'#1f7f9c');
    for(let x=u0,k=0;x<82;x+=2.2,k++){ const q=Math.sin(k*.7)*.4+Math.sin(k*.31)*.35; box(x,-.02,22.1+q,2.3,.04,.34,'#ffffff'); box(x,-.03,22.7+q,2.3,.02,.5,'#a8ebe4'); if(k%3) box(x,-.03,25.8-q*.8,1.9,.03,.16,'#d9fbf6'); if(k%4===1) box(x+1,-.05,30+q*3,2.4,.03,.13,'#8fe0e2'); if(k%5===2) box(x,-.06,38+q*5,3.2,.03,.14,'#5fb9cc'); }
    // garisan pasir, kerang, payung, tikar, papan luncur, menara pengawal dan jeti
    for(let x=u0,k=0;x<82;x+=1.9,k++) box(x,.082,12.2+((k*37)%80)/10,.5+(k%3)*.3,.012,.1,k%2?'#d3b57d':'#f2dcae'); for(let x=u0,k=0;x<82;x+=5.7,k++) box(x,.09,13+((k*53)%70)/10,.16,.07,.13,['#ffffff','#ff9c8a','#ffd9e6'][k%3]);
    for(let x=u0;x<82;x+=1.5){ box(x,.08,11.2,.1,.6,.1,'#a9794f'); } box(X,.5,11.2,W,.07,.06,'#c99a63'); 
    const pay=(x,z,c)=>{ box(x,.08,z,.07,1.9,.07,'#f6ead0'); const p=P(), g=new T.ConeGeometry(1.45,.55,10); g.translate(x,2.1,z); b.add(g,c,0,p); const h=new T.ConeGeometry(.75,.3,10); h.translate(x,2.27,z); b.add(h,'#fffaf0',0,p); for(const s of[-1,1]){ box(x+s*.95,.22,z+.3,.62,.08,1.5,'#fffaf0'); b.box(x+s*.95,.5,z-.55,.62,.6,.08,c,0,P(),(u,v,q)=>[u,v,q-(v-.3)*.6]); box(x+s*.95,.08,z+.9,.5,.14,.08,'#a9794f'); box(x+s*.95,.08,z-.3,.5,.14,.08,'#a9794f'); } };
    const pc=['#e8433f','#f2b02e','#2fa5b3','#e9709a','#5bab5f']; for(let x=u0+6,k=0;x<78;x+=9.3,k++) pay(x,16.2+(k%3)*1.1,pc[k%5]);
    const luncur=(x,z,c)=>{ const g=new T.CylinderGeometry(.34,.34,.09,16); g.scale(1,1,3.6); g.rotateX(-Math.PI/2+.12); g.translate(x,1.25,z); b.add(g,c,0,P()); box(x,.2,z+.1,.07,2.0,.05,'#fffaf0'); }; for(const x of[-34,-6,12.5,31]) for(let i=0;i<4;i++) luncur(x+i*.85,12.6,pc[(i+(x>0?2:0))%5]); for(const x of[-34,-6,12.5,31]) box(x+1.27,.75,12.5,3.7,.09,.09,'#a9794f');
    for(const x of[-20.5,24]){ for(const s of[-1,1]) for(const q of[-1,1]) box(x+s*.8,.08,18.6+q*.7,.14,2.1,.14,'#fffaf0'); box(x,2.1,18.6,2.1,.12,1.9,'#a9794f'); box(x,2.22,18.4,1.6,1.3,1.3,'#e8433f'); box(x,2.7,19.07,1.1,.55,.04,'#bdeefa',2); box(x,3.52,18.5,2.2,.14,2,'#fffaf0'); box(x+1.2,2.2,18.6,.06,2.2,.06,'#fffaf0'); box(x+1.5,3.9,18.6,.6,.4,.04,'#f2b02e'); }
    for(const x of[2,-48]){ for(let k=0;k<17;k++) box(x,.32,20+k*.86,2,.1,.76,k%2?'#b58658':'#a9794f'); for(let k=0;k<5;k++) for(const s of[-1,1]) box(x+s*.95,-.4,20.4+k*3.3,.16,1.5,.16,'#7d5533'); }
    // bot kecil dan pulau
    const bot=(x,z,c)=>{ b.box(x,.12,z,3.4,.5,1.2,c,0,P(),(u,v,q)=>[u,v+Math.pow(Math.abs(u-x)/1.7,3)*.35,z+(q-z)*(1-Math.pow(Math.abs(u-x)/1.75,3)*.7)*(v<.1?.6:1)]); box(x,.38,z,2.4,.03,.8,'#a9794f'); box(x+.1,.4,z,.08,2.8,.08,'#fffaf0'); b.add(new T.ConeGeometry(.95,2.1,3).scale(1,1,.06).translate(x-.75,1.75,z),'#fffaf0',0,P()); b.add(new T.ConeGeometry(.55,1.5,3).scale(1,1,.06).translate(x+.75,1.5,z),c,0,P()); };
    bot(6.6,27.6,'#e8433f'); bot(-14,30.5,'#2f7fc0'); bot(-32,26.8,'#f2b02e'); bot(28,31,'#5bab5f'); bot(-55,31,'#e9709a');
    for(let x=u0+3,k=0;x<80;x+=7.9,k++) palm(x,12.9+(k%2)*1.5+(k%3)*.4,3.7+(k%4)*.45); }
  // bukaan masuk garaj
  box(GX,.052,-.7,GW+2,.02,3.3,'#77727b');
  // rupa bangunan ikut tahap: 1 pondok zink, 2-3 garaj, 4+ pusat kereta
  const Q=n===1?{w:'#a9b0b5',t:'#8d959b',b:'#8a5a3a',f:'#6f6a70',r:'#8a5a44',s:'#5b3a26',trim:'#b98552'}:n<4?{w:'#d9c9a8',t:'#f1e6cc',b:'#3f7f86',f:'#85818c',r:'#6d3a37',s:'#8e2420',trim:'#f1e6cc'}:n>6?{w:'#dfe5ee',t:'#ffffff',b:'#3b2168',f:'#8b8da3',r:'#2a2142',s:'#23113e',trim:'#38f0ff'}:{w:'#e8e4e0',t:'#ffffff',b:'#24456b',f:'#8f909c',r:'#2f3a52',s:'#16243b',trim:'#ffcf5a'};
  if(pt) Object.assign(Q,{w:'#f7ecd6',t:'#ffffff',b:'#1f9aa0',r:'#c9a55c',s:'#0f5f6b',trim:'#ff9c6a'});
  const MZ=(BK-1.6)/2, sx=s=>GX+s*(GW/2+.15);
  box(GX,.06,-1.5-DP/2,GW+.4,.03,DP,Q.f,8);
  if(n>1) for(let r=0;r<Math.ceil(n/2);r++) for(let c=0;c<n;c++) if((r+c)%2&&c>=washN(n)) box(slotX(c),.075,-5-ROW*(r+.5),STEP,.012,ROW,n<4?'#77737f':'#a2a3b0',8);
  if(n===1) for(const [x,z,q] of[[2,-6.6,.7],[6.2,-7.3,.5],[7.4,-2.6,.45]]){ const g=new T.CylinderGeometry(q,q*.9,.012,9); g.scale(1.3,1,.8); g.translate(x,.096,z); b.add(g,'#4b474e',0,P()); }
  const WX=wallX(n);
  if(n>1){ const ww=9-WX, wc=(9+WX)/2, sw=WX-L, sc=(WX+L)/2, back=-5-BK;
    box(wc,.079,MZ,ww,.012,-1.6-BK,'#4f8299',8); for(let i=0;i<Math.floor(ww/1.7);i++) for(let j=0;j<Math.floor(-(BK+1.6)/1.7);j++) if((i+j)%2) box(WX+.85+i*1.7,.086,-2.45-j*1.7,1.7,.012,1.7,'#5e96ad',8);
    if(!(svc&&n>2)) for(const x of BAYS.slice(0,washN(n))){ box(x,.094,-3.4,4.4,.014,.26,'#1d2a33'); for(let i=0;i<14;i++) box(x-2.05+i*.315,.1,-3.4,.12,.014,.22,'#8fb3c2'); }
    // dinding pembahagi: panel percikan di sebelah cuci, papan alat di sebelah servis
    const z1=-4.35, zl=z1-BK, zc=(z1+BK)/2; box(WX,.06,zc,.22,.5,zl,'#e9e2d2'); box(WX,.56,zc,.09,1.55,zl,'#8fd0e0'); for(let z=z1;z>BK;z-=1.45) box(WX,.06,z-.06,.2,2.15,.12,'#33424e'); box(WX,2.1,zc,.24,.12,zl,'#33424e'); box(WX,.06,z1-.02,.34,2.3,.2,'#f2c230'); for(let i=0;i<4;i++) box(WX,.3+i*.55,z1+.09,.35,.24,.02,'#26252d');
    box(WX,.095,(-1.7+z1)/2,.16,.014,-1.7-z1,'#ffffff');
    box(WX-.14,.95,zc-.2,.06,.95,1.7,'#6d5241'); for(let i=0;i<5;i++){ box(WX-.19,1.12+(i%2)*.08,zc-.86+i*.33,.05,.6,.08,'#d5d9e0'); box(WX-.2,1.06+(i%2)*.08,zc-.86+i*.33,.06,.18,.13,['#c23a32','#e8b431','#3a86c8'][i%3]); }
    { const g=new T.CylinderGeometry(.34,.34,.16,14); g.rotateZ(Math.PI/2); g.translate(WX+.16,1.35,zc); b.add(g,'#d8302f',0,P()); const h=new T.CylinderGeometry(.2,.2,.2,12); h.rotateZ(Math.PI/2); h.translate(WX+.17,1.35,zc); b.add(h,'#26252d',0,P()); box(WX+.2,.1,zc+.3,.06,1.2,.06,'#26252d'); }
    // nama zon di dinding belakang
    for(const [t,x,c] of[['CUCI',wc,'#2f7fa8'],['SERVIS',sc,'#b5432c']]){ box(x,3.5,BK-.02,t.length*.9+.7,.74,.08,c); text(t,x,3.56,BK+.05,.12,'#ffffff'); } }
  if(n>1){ // ---- stor & pejabat ----
    const Y=.09, fl=(x,z,w,d,c)=>box(x,.093,z,w,.012,d,c), cyl=(x,y,z,r,h,c,ax='y',seg=10)=>{ const g=new T.CylinderGeometry(r,r,h,seg); if(ax==='x') g.rotateZ(Math.PI/2); if(ax==='z') g.rotateX(Math.PI/2); g.translate(x,y,z); b.add(g,c,0,P()); }, Z=BK+.62, deep=n>2;
    const box3=['#c89a62','#b98552','#c23a32','#2f7fc0','#d9b36a','#3f8f5f','#8d6240'];
    const mod={
     tayar:[2.7,x=>{ for(const s of[-1,1]) for(const q of[-1,1]) box(x+s*1.25,Y,Z+q*.34,.08,1.5,.08,'#e0a91f'); for(const y of[.1,.78]){ for(const q of[-1,1]) box(x,Y+y,Z+q*.24,2.5,.06,.07,'#e0a91f'); for(let i=0;i<8;i++){ cyl(x-1.02+i*.292,Y+y+.36,Z,.31,.2,'#24232b','x',12); cyl(x-1.02+i*.292+.02,Y+y+.36,Z,.15,.2,['#d6d9e2','#e8b431','#c9ccd6'][(i+(y>.5?1:0))%3],'x',8); } } }],
     kotak:[2.3,(x,k)=>{ for(const s of[-1,1]) for(const q of[-1,1]) box(x+s*1.05,Y,Z+q*.32,.07,1.5,.07,'#7d8496'); [.08,.56,1.04].forEach((y,j)=>{ box(x,Y+y,Z,2.16,.05,.72,'#a9b0bf'); let u=-.95; for(let i=0;u<.8;i++){ const q=.3+((i*3+j*5+k)%4)*.09, h=.22+((i*5+j*3+k)%3)*.07; box(x+u+q/2,Y+y+.05,Z+.02,q-.04,h,.5,box3[(i*2+j*3+k)%7]); u+=q+.03; } }); }],
     meja:[2.9,x=>{ box(x,Y,Z,.9,.82,.7,'#c8352f'); for(let i=0;i<4;i++) box(x,Y+.1+i*.18,Z+.36,.74,.03,.03,'#f1e6cc'); for(const s of[-1,1]) box(x+s*1.2,Y,Z,.12,.82,.64,'#6b4a34'); box(x,Y+.82,Z,2.7,.1,.86,'#b98552'); box(x-.95,Y+.92,Z+.1,.3,.22,.24,'#4b5a78'); box(x-.95,Y+1.06,Z+.26,.36,.1,.1,'#7f8fae'); box(x+.15,Y+.92,Z-.05,.55,.26,.3,'#2f7fc0'); box(x+.15,Y+1.18,Z-.05,.3,.05,.06,'#d6d9e2'); cyl(x+.95,Y+1.02,Z,.12,.2,'#e8b431'); box(x-.35,Y+.92,Z+.24,.42,.04,.07,'#d6d9e2'); }],
     dram:[2.1,x=>{ box(x,Y,Z,1.95,.1,.84,'#e0a91f'); [['#2f7fc0',-.6],['#c23a32',0],['#3f8f5f',.6]].forEach(([c,u])=>{ cyl(x+u,Y+.55,Z,.28,.9,c); cyl(x+u,Y+.55,Z,.295,.07,'#f1e6cc'); cyl(x+u,Y+1.01,Z,.24,.04,'#33323c'); }); }],
     enjin:[1.9,x=>{ for(const s of[-1,1]) box(x+s*.55,Y,Z,.1,.7,.72,'#c8352f'); box(x,Y+.08,Z,1.2,.08,.1,'#c8352f'); box(x,Y+.55,Z,.95,.42,.5,'#8b90a0'); box(x,Y+.97,Z,.8,.16,.36,'#c23a32'); for(let i=0;i<4;i++) box(x-.3+i*.2,Y+1.13,Z,.08,.1,.08,'#f0b429'); cyl(x+.52,Y+.72,Z,.17,.08,'#33323c','x'); }],
     sabun:[2.2,(x,k)=>{ for(const s of[-1,1]) box(x+s*1,Y,Z,.07,1.42,.6,'#dfe8f0'); [.1,.58,1.06].forEach((y,j)=>{ box(x,Y+y,Z,2.05,.05,.62,'#dfe8f0'); for(let i=0;i<7;i++){ const c=['#ff8fc4','#5fc9e8','#ffe14a','#6df08a','#ffffff'][(i+j*2+k)%5]; cyl(x-.84+i*.28,Y+y+.19,Z+.06,.1,.28,c,'y',8); box(x-.84+i*.28,Y+y+.33,Z+.06,.07,.07,.07,'#33424e'); } }); }],
     tangki:[1.8,x=>{ cyl(x,Y+.68,Z,.55,1.28,'#3f97d6','y',14); for(const y of[.3,.68,1.06]) cyl(x,Y+y,Z,.565,.05,'#2a6ea8','y',14); cyl(x,Y+1.36,Z,.2,.1,'#33424e'); box(x+.62,Y+.12,Z+.1,.3,.08,.08,'#d6d9e2'); box(x+.75,Y,Z+.1,.08,.2,.08,'#d6d9e2'); }],
     pam:[1.6,x=>{ box(x,Y+.14,Z,.95,.55,.55,'#f0b429'); box(x-.1,Y+.69,Z,.5,.12,.4,'#33323c'); for(const s of[-1,1]) cyl(x+s*.36,Y+.16,Z+.3,.16,.1,'#24232b','z',10); cyl(x+.5,Y+.55,Z+.3,.22,.1,'#26252d','z',12); cyl(x+.5,Y+.55,Z+.32,.1,.12,'#d8302f','z',8); }],
     tuala:[1.7,x=>{ box(x,Y,Z,1.4,.75,.6,'#e9e2d2'); ['#ff8fc4','#5fc9e8','#ffffff','#ffe14a'].forEach((c,i)=>box(x-.48+i*.32,Y+.75,Z,.28,.14+((i*3)%4)*.06,.44,c)); }]};
    const row=(a,z,list)=>{ let x=a, i=0; for(;;){ const [mw,f]=mod[list[i%list.length]]; if(x+mw>z) { const s=list.map(k=>mod[k]).filter(m=>m[0]<=z-x).sort((p,q)=>q[0]-p[0])[0]; if(s) s[1](x+s[0]/2,i); break; } f(x+mw/2,i); x+=mw+.12; i++; } };
    const R=backRoom(n), a0=deep?R.ox+.25:L+.3; fl((a0+WX)/2,(BK+R.z)/2,WX-a0-.2,R.z-BK,'#5f5b68'); box((a0+WX)/2,.1,R.z,WX-a0-.2,.012,.07,'#f2c230'); fl((WX+9)/2,(BK+R.z)/2,9-WX-.3,R.z-BK,'#3f6f86'); box((WX+9)/2,.1,R.z,9-WX-.3,.012,.07,'#ffffff');
    row(a0+.1,WX-.3,['tayar','kotak','meja','dram','enjin','kotak']); row(WX+.35,8.8,['tangki','sabun','pam','tuala','sabun']);
    if(deep){ const x0=L+.2, x1=R.ox, z1=R.oz, xc=(x0+x1)/2, ow=x1-x0, zc=(BK+z1)/2, od=z1-BK; fl(xc,zc,ow,od,'#a9794f'); for(let i=1;i<8;i++) box(xc,.1,BK+i*od/8,ow,.008,.03,'#8d6240');
      // sekatan rendah dan rangka, supaya dalam pejabat nampak dari atas
      const wl=(x,z,w,d)=>{ box(x,Y,z,w,.5,d,'#e9e2d2'); box(x,Y+.5,z,w,.06,d+.05,'#2f3a52'); }; wl(x1,zc,.12,od); wl(x0+(ow-1.2)/2,z1,ow-1.2,.12); for(const [x,z] of[[x0+.06,z1],[x1-1.2,z1],[x1,z1],[x1,BK+.1]]) box(x,Y,z,.12,1.62,.12,'#2f3a52'); box(xc,Y+1.55,z1,ow,.1,.12,'#2f3a52'); box(x1,Y+1.55,zc,.12,.1,od,'#2f3a52');
      box(xc-.35,Y+1.62,z1,2.75,.46,.1,'#b5432c'); text('PEJABAT',xc-.35,Y+1.68,z1+.07,.06,'#ffffff');
      // meja, komputer, kerusi, kabinet fail, sofa, pokok
      box(x0+1.35,Y+.62,BK+1.05,1.7,.08,.75,'#6b4a34'); for(const s of[-1,1]) box(x0+1.35+s*.76,Y,BK+1.05,.08,.62,.66,'#4f3626'); box(x0+1.15,Y+.7,BK+.95,.12,.16,.1,'#26252d'); box(x0+1.15,Y+.84,BK+.95,.62,.4,.06,'#26252d'); box(x0+1.15,Y+.87,BK+.985,.54,.32,.02,'#5fe0e8',2); box(x0+1.15,Y+.7,BK+1.22,.5,.03,.16,'#d6d9e2'); box(x0+1.85,Y+.7,BK+1.05,.24,.1,.32,'#f1e6cc');
      box(x0+1.15,Y+.38,BK+1.78,.5,.1,.48,'#c8352f'); box(x0+1.15,Y+.48,BK+2,.5,.5,.09,'#c8352f'); cyl(x0+1.15,Y+.2,BK+1.78,.05,.38,'#33323c'); cyl(x0+1.15,Y+.04,BK+1.78,.26,.05,'#33323c');
      for(let i=0;i<2;i++){ const x=x0+2.65+i*.62; box(x,Y,BK+.35,.56,1.2,.5,'#7f8fae'); for(let j=0;j<3;j++){ box(x,Y+.08+j*.38,BK+.61,.46,.3,.02,'#95a4c0'); box(x,Y+.22+j*.38,BK+.63,.16,.04,.03,'#33323c'); } }
      box(x1-.5,Y,BK+1.75,.62,.32,1.3,'#3f7f86'); box(x1-.22,Y+.32,BK+1.75,.16,.34,1.3,'#35696f'); for(const s of[-1,1]) box(x1-.5,Y+.32,BK+1.75+s*.58,.62,.16,.14,'#35696f');
      cyl(x0+.35,Y+.16,z1-.4,.17,.32,'#c9683c'); for(let i=0;i<5;i++){ const a=i*1.26; box(x0+.35+Math.cos(a)*.14,Y+.34,z1-.4+Math.sin(a)*.14,.12,.42+((i*2)%3)*.1,.12,i%2?'#3f8f5f':'#57b06f'); } } }
  if(svc&&n>2){} else if(svc&&n>1) box((9+WX)/2,.095,-5.02,9-WX,.012,.1,'#f2c230'),box((WX+L)/2,.095,-6.75,WX-L,.012,.1,'#f2c230'); else box(GX,.095,-5.02,GW,.012,.1,'#f2c230');
  for(let i=L;i<8.9;i+=1.8) box(i+.9,.065,-1.62,.9,.04,.16,'#f2c230');
  if(n===1){ for(let i=0;i<19;i++) box(L+.25+i*.5,.06,BK-.2,.5,4.2,i%2?.26:.34,i%2?Q.w:Q.t); for(const x of[1.6,5.2]) box(x,.06+x*.1,BK-.02,1,.8,.05,'#9a6a4a'); box(GX,.06,BK-.02,GW,.3,.08,Q.b); }
  else { box(GX,.06,BK-.2,GW+.4,4.2,.3,Q.w); box(GX,.06,BK-.04,GW+.4,1.25,.05,Q.b); box(GX,1.3,BK-.03,GW+.4,.1,.07,Q.t); }
  for(const s of[-1,1]){ box(sx(s),.06,(BK-5.4)/2,.26,.7,-5-BK,Q.w); box(sx(s),.76,(BK-5.4)/2,.3,.08,-4.96-BK,Q.t); box(sx(s)-s*.1,.06,-1.9,.34,.9,.34,n===1?Q.s:'#c4483a'); }
  b=roof;
  for(const s of[-1,1]){ box(sx(s),.84,(BK-5.4)/2,.26,3.4,-5-BK,Q.w); box(sx(s)-s*.1,.96,-1.9,.26,3,.26,n===1?'#7a5638':'#e9e2d2'); }
  for(const x of BAYS.slice(0,n)) box(x+geser(n),3.72,-3.6-dalam(n),n===1?.5:3.2,.12,.22,'#fff2c4',2);
  const board=(y,h,t,k)=>{ box(GX,y,-1.62,GW+1,h,.18,Q.s); for(const q of[0,h]) box(GX,y+q-.04,-1.58,GW+1.04,.1,.22,Q.trim); k=Math.min(k,(GW-.6)/(t.length*6)); text(t,GX,y+(h-5*k)/2,-1.5,k,'#fff1c2'); };
  const gear=y=>{ for(const x of n===1?[]:[L+2,L+3.7]){ box(x,y,-6,1.1,.75,.8,'#c9c3cc'); box(x,y+.11,-5.58,.6,.5,.04,'#4b4953'); } for(const s of n===1?[7]:[5.4,7]){ const g=new T.CylinderGeometry(.55,.62,1.15,12); g.translate(s,y+.8,-6); b.add(g,'#2f7fc0',0,P()); const h=new T.CylinderGeometry(.2,.5,.2,12); h.translate(s,y+1.46,-6); b.add(h,'#3f97d6',0,P()); box(s,y,-6,1.3,.22,1.2,'#4b4953'); } };
  if(!sr){ box(GX,3.95,MZ,GW+1,.3,-1.84-BK,Q.r); for(let i=L+.6;i<9;i+=n===1?.6:2) box(i,4.25,MZ,n===1?.2:.1,.06,-2-BK,n===1?'#a06a50':Q.r); gear(4.25); board(3.8,1.15,sign,.16); if(n>1) for(const [t,x,c] of[['CUCI',(9+WX)/2,'#2f7fa8'],['SERVIS',(WX+L)/2,'#b5432c']]){ box(x,3.02,-1.62,t.length*.78+.5,.66,.1,c); text(t,x,3.08,-1.54,.1,'#ffffff'); for(const s of[-1,1]) box(x+s*t.length*.3,3.66,-1.62,.05,.2,.05,'#33323c'); } }
  else {
    board(3.5,.86,'',.11); const wc=(9+WX)/2, sc=(WX+L)/2; for(const [t,x,w,c] of[['CUCI',wc,9-WX,'#2f7fa8'],['SERVIS',sc,WX-L,'#b5432c']]){ box(x,3.56,-1.51,w-.3,.72,.05,c); text(t,x,3.62,-1.46,.12,'#ffffff'); }
    b=upF; box(GX,F2-.36,MZ,GW+.7,.36,-1.4-BK,'#3b3a45'); const nr=upRows(n), dz=(-1.6-BK)/nr;
    for(let r=0;r<nr;r++) for(let c=0;c<n;c++){ const x=slotX(c), z=slotZ(n,r); box(x,F2,z,STEP,.02,dz,(r+c)%2?'#8b8798':'#b9b4c2',8); if(r||c) for(const s of[-1,1]) for(const q of[-1,1]){ box(x+s*2.5,F2+.022,z+q*1.3,.7,.012,.09,'#ffe7a3'); box(x+s*2.81,F2+.022,z+q*1.1,.09,.012,.5,'#ffe7a3'); } }
    box(GX,F2,BK-.2,GW+.4,4,.3,'#e9e2da'); box(GX,F2,BK-.04,GW+.4,.5,.05,'#2f3a52'); text('SHOWROOM',GX,F2+3.05,BK+.03,Math.min(.14,GW/60),'#ffb84a');
    for(const s of[-1,1]){ box(sx(s),F2,MZ,.26,.55,-1.6-BK,'#e9e2da'); box(sx(s),F2+.55,MZ,.3,.07,-1.56-BK,'#ffffff'); } box(GX,F2,-1.6,GW+.4,.16,.14,'#ffcf5a',2);
    const pd=pod(n,sr); box(pd.x,F2+.02,pd.z,5.4,.13,2.7,'#38363f'); for(const s of[-1,1]){ box(pd.x,F2+.1,pd.z+s*1.35,5.4,.06,.06,'#ffcf5a',2); box(pd.x+s*2.7,F2+.1,pd.z,.06,.06,2.7,'#ffcf5a',2); }
    b=top; for(const s of[-1,1]) box(sx(s),F2+.62,MZ,.26,3.3,-1.6-BK,'#e9e2da'); for(let x=L;x<9.1;x+=STEP/2) box(x,F2+.16,-1.62,.1,3.7,.1,'#dff1f4'); box(GX,F2+2.75,-1.62,GW,.07,.08,'#dff1f4');
    box(GX,F2+3.9,MZ,GW+1,.3,-1.84-BK,Q.r); for(let i=L+1;i<9;i+=2) box(i,F2+4.2,MZ,.1,.06,-2-BK,'#8f98ad'); for(let c=0;c<n;c++) box(slotX(c),F2+3.8,-3.4,3.4,.1,.2,'#fff2c4',2); gear(F2+4.2); board(F2+3.7,1.2,sign,.17); }
  b=base;
  const Dl=svc&&n>2?dalam(n):0, gs=Dl?geser(n):0;
  if(svc&&n>1) for(const [bi,x0] of BAYS.slice(0,n).entries()){ if(bi<washN(n)&&!Dl) continue; const x=x0+gs, cuci=bi<washN(n), c=Math.cos(ANG), s=Math.sin(ANG), mk=(lx,lz,w,d,col,y=.099,m=0)=>b.box(lx,y,lz,w,.015,d,col,m,P(),(u,v,q)=>[x+u*c+q*s,v,AZ-Dl-u*s+q*c]);
    if(Dl){ // lorong masuk: jalur gelap, garisan tepi putus-putus dan anak panah dari pintu ke petak
      const pj=(-AZ+Dl-1.75)/s-2.45, m0=-2.45-pj/2; mk(m0,0,pj,2.5,cuci?'#447a92':'#6a6673',.093); for(const e of[-1,1]) for(let k=0;k<pj/.9-.4;k++) mk(-2.9-k*.9,e*1.3,.5,.08,cuci?'#d8f1fa':'#ffcf5a',.1); for(let k=0;k<Math.floor(pj/2);k++) for(const e of[-1,1]) b.box(0,.101,e*.24,.62,.012,.16,cuci?'#bfe6f5':'#ffe2a0',0,P(),(u,v,q)=>{ const X=-3.5-k*2+u-Math.abs(q)*.8, Z=q; return [x+X*c+Z*s,v,AZ-Dl-X*s+Z*c]; });
      // tapak robot di keliling petak
      for(const [lx,lz] of TAPAK){ mk(lx,lz,1.15,1.15,'#3a3842',.097); for(const e of[-1,1]){ mk(lx+e*.55,lz,.07,1.15,'#e0a91f',.101); mk(lx,lz+e*.55,1.15,.07,'#e0a91f',.101); } } }
    if(cuci){ mk(.05,0,5,2.7,'#3c7390',.095); for(const e of[-1,1]) mk(.05,e*1.42,5,.1,'#ffffff'); mk(2.55,0,.1,2.94,'#ffffff'); mk(0,0,4.4,.26,'#1d2a33',.1); for(let i=0;i<14;i++) mk(-2.05+i*.315,0,.12,.22,'#8fb3c2',.104); continue; } mk(.05,0,5,2.7,'#5d5964',.09); for(const e of[-1,1]) mk(.05,e*1.42,5,.1,'#ffcf5a'); mk(2.55,0,.1,2.94,'#ffcf5a'); for(const e of[-1,1]) for(const q of[-1,1]) mk(q*1.3,e*1.9,.62,.62,'#4a4652'); }
  if(!Dl) for(const x of BAYS.slice(0,svc&&n>1?washN(n):n)){ for(const s of[-1,1]) box(x+s*2.95,.092,-3.4,.09,.015,2.6,'#f1e6cc'); box(x,.092,-4.75,5.9,.015,.09,'#f1e6cc'); }
  b=city;
  // rumah kedai
  let i=0; for(let x=(n<6?L-STEP:L)-22.8;x>-82-EX;x-=5.4) (pt?gerai:shop)(x,5.2,i++); i=3; for(let x=33.4;x<82;x+=5.4) (pt?gerai:shop)(x,5.2,i++);
  // lampu jalan (kekal dalam lapisan bandar)
  for(const x of street(n)){ box(x,.05,.55,.14,5,.14,'#33323c'); box(x,.05,.55,.3,.4,.3,'#33323c'); box(x,4.95,.2,.12,.12,1.1,'#33323c'); box(x,4.84,-.15,.34,.12,.5,'#fff0b8',2); }
  // pokok, pasu, kon
  palm((n<6?L-STEP:L)-1.2,-3,4.6); b=base; if(!pt){ palm(-26,10.2,3.6); palm(27,10.4,3.4);
  for(let x=-80-EX,k=0;x<80;x+=3.1,k++){ bush(x,10.9+(k%3)*.35,.55+(k%4)*.09,k%2?'#3f7a50':'#376b4b'); if(k%2) for(let j=0;j<3;j++) box(x-.4+j*.4,.62+(j%2)*.13,11.25+(k%3)*.35,.13,.13,.13,'#e2433f'); }
  for(let x=-80-EX,k=0;x<80;x+=7.3,k++){ bush(x,15+(k%2)*2.6,1+(k%3)*.25,'#2f5c43'); bush(x+3,20+(k%3)*2,1.3,'#2b533f'); } }
  const cone=(x,z)=>{ const g=new T.CylinderGeometry(.04,.19,.55,8); g.translate(x,.36,z); b.add(g,'#f0672a',0,P()); box(x,.06,z,.44,.05,.44,'#f0672a'); const h=new T.CylinderGeometry(.095,.13,.13,8); h.translate(x,.37,z); b.add(h,'#f7f1e2',0,P()); };
  cone(10.2,-2.4); cone(L-.9,-2.6);
  for(const x of[11.9,18.5]){ box(x,.05,-1.1,.7,.45,.5,'#a8583f'); bush(x,-1.1,.42); }
  // halaman belakang, hanya nampak dari sudut isometrik
  // peta sekeliling: sama dari semua sudut. Yang jauh di belakang (z < ZB) masuk lapisan lot, kelihatan dari atas sahaja.
  const G1=pt?'#dcc18a':'#4a7350', G2=pt?'#e6cc97':'#436a4a', N=n<6, ZB=-17.8, RZ=BK-(N?ROW:0)-7, LX=N?L-STEP:L, on=z=>{ b=z<ZB?lot:city; }; let k=0;
  const strip=(x,w,h,c,z0,z1,m)=>{ const f=(a,q)=>{ if(a>q) box(x,-.3,(a+q)/2,w,h,a-q,c,m); }; b=city; f(z0,Math.max(z1,ZB)); b=lot; f(Math.min(z0,ZB),z1); };
  const tree=(x,z,s)=>{ on(z); if(pt){ if(k++%2) palm(x,z,2.6+s*1.2); else { b.add(new T.IcosahedronGeometry(.3*s,1).scale(1.5,.7,1).translate(x,.18,z),'#a89b8c',0,P()); bush(x+.5,z+.3,.45*s,'#5d9a5a'); } return; } box(x,.05,z,.22,1.1*s,.22,'#6b4a34'); for(const [a,y,c,r] of[[0,1.5,0,.8],[.45,1.25,.2,.55],[-.4,1.3,-.15,.6]]){ const g=new T.IcosahedronGeometry(r*s,1); g.translate(x+a*s,y*s,z+c*s); b.add(g,k++%2?'#4f8f56':'#3f7a50',0,P()); } };
  b=lot; box(0,-.3,-62,220,.28,88,pt?'#5f8f58':'#3f6146'); for(const s of[-1,1]) box(s*98,-.3,-5,26,.28,80,pt?'#dcc18a':'#3f6146');
  // jalan belakang
  box(0,-.3,RZ,220,.32,5.4,'#4a4954'); for(let x=-90;x<90;x+=3.4) box(x,.02,RZ,1.7,.015,.13,'#e8dfc4'); for(const s of[-1,1]) box(0,-.3,RZ+s*3.1,220,.38,.9,'#8b8488');
  // tanah untuk pembesaran seterusnya
  if(N){ strip(L-STEP/2,STEP-.3,.325,'#9a7d58',-1.6,BK-ROW); strip(GX,GW,.325,'#9a7d58',BK-.45,BK-ROW);
    for(let q=0;q<40;q++){ const inL=q%2, x=inL?L-.6-(q*2.9)%7:L+(q*7.7)%GW, z=inL?-2-(q*3.1)%(-2-BK):BK-.8-(q*1.7)%3; on(z); box(x,.02,z,.3+q%3*.1,.05+.03*(q%3),.22,q%3?'#83694a':'#b39468'); }
    const pole=(x,z)=>{ on(z); box(x,.02,z,.09,.95,.09,'#e9e2d2'); box(x+.18,.68,z,.3,.24,.03,'#f0672a'); }; for(let z=-1.8;z>BK-ROW;z-=ROW) pole(L-STEP+.2,z); for(let x=L-STEP+.2;x<9.2;x+=STEP/2) pole(x,BK-ROW-.1);
    b=city; const sx0=L-STEP/2; for(const s of[-1,1]) box(sx0+s*2.4,.02,-3.24,.16,1.2,.12,'#6b4a34'); box(sx0,.8,-3.12,6.1,2.1,.12,'#e9e2d2'); box(sx0,.9,-3.08,5.9,1.9,.12,'#1f4650'); text('AKAN',sx0,1.94,-3,.145,'#fff1c2'); text('DATANG',sx0,1.02,-3,.145,'#fff1c2'); }
  // taman di kiri
  const PKW=20; strip(LX-PKW/2,PKW,.325,G1,-1.8,RZ+2.8); for(let q=0;q<3;q++) strip(LX-4-q*7,3.5,.332,G2,-1.8,RZ+2.8); b=city; box(LX-PKW/2,-.3,-4.5,PKW,.345,1.2,'#b9a98c'); strip(LX-13,1.2,.345,'#b9a98c',-1.8,RZ+2.8);
  b=city; { const g=new T.CylinderGeometry(3,3,.1,18); g.scale(1.25,1,.8); g.translate(LX-6,.02,-9.4); b.add(g,'#d9c9a8',0,P()); const h=new T.CylinderGeometry(2.6,2.6,.1,18); h.scale(1.25,1,.8); h.translate(LX-6,.045,-9.4); b.add(h,'#3f97b0',0,P()); for(let q=0;q<4;q++) box(LX-7.4+q*.9,.1,-9.8+(q%2)*.9,.7,.012,.07,'#a6dbe6'); }
  for(const [x,z] of[[-3,-6],[-10,-6]]){ box(LX+x,.05,z,1.5,.4,.12,'#6b4a34'); box(LX+x,.42,z,1.7,.09,.5,'#b98552'); }
  for(let q=0;q<18;q++){ const x=LX-1.5-(q*5.3)%18, z=-6.5-(q*3.7)%(-RZ-9); if(Math.hypot((x-LX+6)/1.25,(z+9.4)/.8)>3.8&&Math.abs(x-LX+13)>1.4) tree(x,z,.9+(q%3)*.2); }
  // tempat letak kereta di kanan
  const PW=20, PM=10.6+PW/2; strip(PM,PW,.33,'#5a5863',-1.5,RZ+2.8); for(let z=-1.7;z>RZ+4;z-=3){ on(z); for(const s of[-1,1]) box(PM+s*6.9,.03,z,5.4,.015,.1,'#e8dfc4'); }
  for(let z=-3.2;z>RZ+5;z-=3){ on(z); for(const s of[-1,1]) box(PM+s*9.6,.03,z,.1,.015,3.1,'#e8dfc4'); } for(let z=-5;z>RZ+7;z-=6){ on(z); box(PM,.03,z,.22,.015,1.6,'#f2c230'); for(const s of[-1,1]) box(PM+s*.25,.03,z-.6,.22,.015,.5,'#f2c230'); }
  b=city; box(LOTX,.034,-3.2,5.2,.012,2.7,'#6a5a3a'); box(PM+9.3,.03,-1.9,.12,3.1,.12,'#33323c'); box(PM+9.3,2.3,-1.82,1.5,1.5,.1,'#1f5fa8'); text('P',PM+9.3,2.58,-1.74,.19,'#ffffff');
  strip(PM+PW/2+27,53,.32,G2,-9.2,RZ+2.8); for(let q=0;q<12;q++) tree(PM+PW/2+1+(q*6.1)%40,-11.5-(q*4.3)%Math.max(3,-RZ-15),1+(q%3)*.2);
  // pagar hidup di hujung
  b=city; for(let x=-84-EX,q=0;x<84;x+=2.1,q++) if(!(BK-ROW<-15.5&&x>L-STEP-1&&x<10.5)) bush(x,-17.2,.85+(q%3)*.13,q%2?'#3f7a50':'#376b4b');
  // sebelah belakang jalan
  for(let q=0;q<60;q++){ const x=-60+(q*17.3)%118, z=RZ-5.5-(q*7.7)%30; b=lot; q%3?tree(x,z,1+(q%4)*.2):bush(x,z,1.1+(q%4)*.2,'#376b4b'); }
  return {base:base.build(),city:city.build(),roof:roof.build(),lot:lot.build(),up:upF.build(),top:top.build()};
}
// Bangsal Lama di hujung tempat letak kereta: rumah papan, atap zink berkarat, pintu besar menghadap jalan
export const BLX=27.7, BLZ=-5.6;
export function rumahBangsal(){ const b=new Builder(), P=(()=>{ let i=2; return ()=>i=2+(i-1)%60; })(), W=['#8a4334','#7c3b2f','#96503d','#73362b'], Z=['#8b8790','#9a8c86','#7b7580','#a07a62'], R=i=>{ const q=Math.sin(i*127.1)*43758.5; return q-Math.floor(q); }, box=(x,y,z,w,h,d,c,m=0)=>b.box(x,y+h/2,z,w,h,d,c,m,P());
  box(0,.02,.2,7.4,.05,7,'#6a5238'); for(let i=0;i<14;i++) box(-3.3+R(i)*6.6,.07,1.4+R(i+40)*2,.4+R(i+9)*.3,.02,.1,i%2?'#b98f45':'#54402c');
  for(let i=0;i<10;i++){ const x=-2.52+i*.56; if(i<2||i>7) box(x,.05,2.0,.54,3,.16,W[i%4]); else box(x,2.45,2.0,.54,.6,.16,W[(i+1)%4]); box(x,.05,-2.4,.54,3,.16,W[(i+2)%4]); }
  for(const s of[-1,1]) for(let i=0;i<8;i++) box(s*2.8,.05,-2.2+i*.56,.16,3,.54,W[(i+(s>0?1:3))%4]);
  // muka tebar layar dan atap curam
  for(let i=0;i<9;i++){ const x=-2.24+i*.56, t=1.75-Math.abs(x)*.62; for(const z of[2.0,-2.4]) box(x,3.0,z,.54,t,.16,W[(i*3)%4]); }
  for(const s of[-1,1]) for(let i=0;i<8;i++){ const z=-2.6+i*.6; b.box(s*1.6,3.82,z,3.75,.1,.58,Z[(i*2+(s>0?1:0))%4],0,P(),(x,y,q)=>[x,y-(Math.abs(x)-1.6)*.62,q]); b.box(s*1.6,3.9,z+.28,3.75,.05,.06,'#5f5963',0,P(),(x,y,q)=>[x,y-(Math.abs(x)-1.6)*.62,q]); }
  box(0,4.75,-.5,.36,.14,5.0,'#5f5963'); box(1.1,4.42,-.6,.9,.08,.8,'#a35b2a');
  // pintu besar: satu terbuka, satu tutup sikit; lampu kuning dari dalam
  box(0,.06,1.2,3.3,2.38,.06,'#ffcf6a',2); box(-.75,.06,1.3,1.5,.7,.5,'#6a5a86'); box(.5,.06,1.35,.7,1.0,.4,'#4d3626');
  const pin=(x,z,w,d)=>{ box(x,.08,z,w,2.36,d,'#5d4330'); for(const y of[.35,2.0]) box(x,y,z+(w>d?.07:0),w+(w>d?0:.06),.16,d+.05,'#e0cfa6'); };
  pin(1.12,2.12,1.15,.14); pin(-1.95,2.72,.14,1.35); for(const x of[-1.72,1.72]) box(x,.05,2.06,.16,2.5,.2,'#e0cfa6'); box(0,2.42,2.06,3.6,.18,.22,'#e0cfa6');
  // papan nama, lampu, dan barang di luar
  box(0,3.2,2.16,2.9,.72,.1,'#2a1c14'); for(const s of[-1,1]) box(s*1.42,3.14,2.2,.1,.84,.1,'#e0cfa6');
  { const T5={B:['110','101','110','101','110'],A:['010','101','111','101','101'],N:['1001','1101','1011','1001','1001'],G:['011','100','101','101','011'],S:['011','100','010','001','110'],L:['100','100','100','100','111']}; let x=-1.24; for(const q of'BANGSAL'){ const m=T5[q]; m.forEach((r,y)=>[...r].forEach((v,k)=>{ if(+v) box(x+k*.1,3.66-y*.1,2.23,.1,.1,.04,'#ffe1a0',2); })); x+=(m[0].length+1)*.1-.02; } }
  box(-2.35,2.5,2.35,.08,.08,.6,'#2a2730'); box(-2.35,2.2,2.6,.26,.3,.26,'#ffd98a',2); box(-2.35,2.5,2.6,.36,.06,.36,'#2a2730');
  for(let i=0;i<3;i++){ const g=new T.CylinderGeometry(.36,.36,.22,14); g.translate(2.45,.18+i*.23,2.65); b.add(g,'#1d1c22',0,P()); } box(3.3,.05,1.2,.95,.7,.7,'#d2a54d'); box(3.3,.05,.3,.95,.7,.7,'#c69843'); box(3.3,.75,.75,.95,.6,.7,'#cda455');
  for(let i=0;i<5;i++){ const x=-3.5, z=-2.2+i*1.1; box(x,.05,z,.1,.8,.1,'#6b4a34'); } box(-3.5,.6,0,.06,.1,4.6,'#8a6242'); box(-3.5,.3,0,.06,.1,4.6,'#8a6242');
  return b.build(); }
export const seruBangsal=()=>new Builder().box(0,.72,0,.34,.95,.3,'#ffd257',2,2).box(0,0,0,.34,.3,.3,'#ffd257',2,3).box(0,.5,-.02,.52,1.62,.24,'#17161f',0,4).build();
// barang di trek Lumba Pantai
export const BARANG={
 istana:b=>{ for(const [x,z,w,h] of[[0,0,1.7,.55],[0,0,.9,.95],[-.7,-.7,.42,1.0],[.7,-.7,.42,1.0],[-.7,.7,.42,1.0],[.7,.7,.42,1.0]]) b.box(x,h/2,z,w,h,w,'#d9a860',0,2); for(const s of[-1,1]) for(const q of[-1,1]){ const g=new T.ConeGeometry(.34,.5,8); g.translate(s*.7,1.25,q*.7); b.add(g,'#c08a46',0,3); } b.box(0,1.4,0,.05,.9,.05,'#fffaf0',0,4); b.box(0,1.68,.2,.03,.3,.4,'#e8433f',0,5); b.box(-.86,.24,0,.03,.4,.34,'#7a5530',0,6); },
 kayu:b=>{ const g=new T.CylinderGeometry(.34,.4,2.5,10); g.rotateX(Math.PI/2); g.translate(0,.36,0); b.add(g,'#8a6547',0,2); for(const s of[-1,1]){ const h=new T.CylinderGeometry(.27,.27,.04,10); h.rotateX(Math.PI/2); h.translate(0,.36,s*1.26); b.add(h,'#d8b98c',0,3); } b.box(.1,.8,.5,.13,.5,.13,'#8a6547',0,4,(x,y,z)=>[x,y,z+(y-.6)*.5]); b.box(.1,1.06,.72,.4,.06,.3,'#5d9a5a',0,5); for(let i=0;i<4;i++) b.box(-.3,.5,-.8+i*.4,.12,.05,.26,'#5d9a5a',0,5); },
 payung:b=>{ b.box(0,.9,0,.09,1.8,.09,'#fffaf0',0,2); b.add(new T.ConeGeometry(1.3,.6,10).translate(0,1.95,0),'#e9709a',0,3); b.add(new T.ConeGeometry(.68,.32,10).translate(0,2.13,0),'#fffaf0',0,4); b.box(0,.22,0,1.5,.16,1.9,'#2fa5b3',0,5); b.box(.5,.38,0,.4,.2,1.4,'#fffaf0',0,6); },
 lompat:b=>{ const p=new T.BufferGeometry(); const A=[-1.7,.02,-1.35],B=[1.5,1.0,-1.35],C=[1.5,1.0,1.35],E=[-1.7,.02,1.35],F=[1.5,0,-1.35],G=[1.5,0,1.35]; const t=[A,E,C,A,C,B,A,B,F,E,G,C,F,B,C,F,C,G].flat(); p.setAttribute('position',new T.Float32BufferAttribute(t,3)); p.computeVertexNormals(); b.add(p,'#f2b02e',0,2); for(let i=0;i<3;i++) for(const s of[-1,1]) b.box(-.9+i*.8,.05,s*.38,.5,.05,.2,'#fffaf0',2,3,(x,y,z)=>[x-Math.abs(z)*.7+.3,y+(x-Math.abs(z)*.7+2)*.306,z]); },
 kelapa:b=>{ b.add(new T.IcosahedronGeometry(.52,1).translate(0,.95,0),'#6fae4a',0,2); const g=new T.CylinderGeometry(.3,.3,.06,10); g.translate(0,1.42,0); b.add(g,'#fffaf0',0,3); b.box(.14,1.75,0,.07,.7,.07,'#e8433f',0,4,(x,y,z)=>[x+(y-1.4)*.3,y,z]); b.add(new T.TorusGeometry(.95,.09,6,20).rotateX(Math.PI/2).translate(0,.1,0),'#5fe0e8',2,5); },
 kerang:b=>{ for(let i=-2;i<3;i++) b.box(0,.62+Math.cos(i*.5)*.18,i*.16,.16,.5-Math.abs(i)*.07,.15,i%2?'#ffd257':'#ffb03a',2,2); b.box(0,.34,0,.2,.14,.3,'#fff3dc',2,3); }};
export const barang=k=>{ const b=new Builder(); BARANG[k](b); return b.build(); };
// ufuk laut untuk cawangan pantai (sudut depan)
export function ufuk(){ const b=new Builder(); let p=1; const P=()=>p=p%200+1, y0=-13.4;
  b.box(0,y0-6,-34,170,12,2,'#2f8fa8',2,P()); b.box(0,y0-.9,-32.9,170,1,.2,'#5cb9c4',2,P()); for(let k=0;k<46;k++) b.box(-72+k*3.2,y0-1.8-(k*7%5)*.7,-32.8,1.3+(k%3)*.7,.1,.05,k%2?'#ffd9a8':'#8fe0e2',2,P());
  for(const [x,w,h,c] of[[-44,17,3.6,'#4a4a74'],[-36,11,5.2,'#5a5580'],[14,20,3,'#4a4a74'],[23,10,4.6,'#5a5580'],[58,15,4,'#4a4a74']]){ const g=new T.SphereGeometry(1,18,8,0,Math.PI*2,0,Math.PI/2); g.scale(w/2,h,1); g.translate(x,y0,-32.6); b.add(g,c,2,P()); }
  for(const [x,s,c] of[[-14,1.2,'#fff3dc'],[4,.8,'#ffb48a'],[40,1.1,'#fff3dc'],[-62,.9,'#ffb48a']]){ b.box(x,y0+.05,-31.8,2.4*s,.4*s,.2,'#3a2f50',2,P()); const g=new T.CylinderGeometry(0,1.05*s,2.8*s,3); g.scale(1,1,.08); g.translate(x,y0+1.75*s,-31.8); b.add(g,c,2,P()); }
  b.box(31,y0+3.6,-31.9,1,4.8,.3,'#fff3dc',2,P()); for(const y of[3,5]) b.box(31,y0+y,-31.7,1.04,.8,.1,'#e8433f',2,P()); b.box(31,y0+6.4,-31.8,1.3,.8,.3,'#ffe14a',2,P());
  return b.build(); }
export function skyline(){
  const b=new Builder(); let s=7; const r=()=>(s=s*16807%2147483647)/2147483647; let p=1;
  for(let k=0;k<2;k++) for(let x=-70;x<70;){ const w=2.6+r()*3.4, h=(k?2:2.5)+r()*(k?3:6), z=-32+k*6, c=k?'#4c4160':'#6d5270', y=-17.6+k*2.6; p=p%200+1;
    b.box(x+w/2,y+h/2+3,z,w,h+6,2,c,2,p); if(r()>.55) b.box(x+w/2,y+h+7,z,.18,2.4,.2,c,2,p); if(r()>.6) b.box(x+w/2,y+h+6.3,z,w*.55,1.2,1.4,c,2,p);
    for(let i=0;i<w*h*.42;i++) b.box(x+.35+Math.floor(r()*(w-.5)/.45)*.45,y+6+Math.floor(r()*h/.6)*.6-.4,z+1.05,.17,.24,.02,r()>.5?'#e2a45f':'#a5687a',2,p);
    x+=w+(r()>.6?r()*1.6:0); }
  return b.build();
}
