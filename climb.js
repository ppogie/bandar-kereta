// Panjat Gunung: jalan berselekoh, sungai dan fizik. Tiada grafik di sini.
export const HW=4.3, M=11.8; // separuh lebar jalan; 1 unit tinggi = 11.8 meter pada paparan
const CP=[[-70,6,0],[-46,8,0],[-22,4,1.2],[-4,7,2.2],[20,7,2.2],[38,4,4.6],[56,0,7.2],[67,-10,9.6],[58,-22,11.6],[38,-25,14],[20,-23,15.6],[1,-23,15.6],[-18,-26,18],[-42,-23,21.5],[-61,-27,24.6],[-69,-39,27.2],[-58,-51,29.6],[-38,-53,31.6],[-14,-54,33],[34,-54,33],[52,-56,35.4],[67,-63,38.4],[70,-75,41],[58,-85,43.6],[40,-86,46],[25,-84,47.1],[-3,-84,47.1],[-22,-87,49.6],[-46,-84,53],[-63,-91,56],[-68,-103,58.6],[-56,-114,61.2],[-34,-115,64],[-6,-112,66.5],[24,-112,66.5],[42,-116,70],[59,-122,73.4],[63,-134,76],[50,-144,78.6],[28,-146,81.4],[4,-144,84],[-14,-146,85],[-34,-147,85],[-62,-147,85]];
// sungai: x, z, aras air, separuh lebar
const RP=[[13,-133,75,1.6],[12,-127,70.5,2.4],[11,-122,66.5,3.2],[10,-112,66.15,4.6],[11,-101,66,5.6],[11,-98.4,65.6,6.4],[11,-97,47.3,6.8],[11,-92,46.8,9],[11,-84,46.72,9.4],[12,-77.6,46.5,6.6],[12,-75.8,33,5],[11,-69,29,4.4],[10,-64.5,26.2,4.6],[9,-54,25.4,5.2],[10,-42,24,4.6],[11,-36,17,4.8],[11,-23,15.25,6],[10,-16,14.7,5],[10,-14.6,8,4.6],[9,-8,4.6,4.4],[8,-2,2.3,5],[8,7,1.86,6.2],[7,18,1.2,5],[4,34,.3,5.4],[0,64,-.8,6.5]];
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)), sm=t=>t*t*(3-2*t);
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
export const ROAD=(()=>{ const raw=[], n=CP.length; for(let j=0;j<n-1;j++) for(let s=0;s<30;s++){ const q=o=>CP[cl(j+o,0,n-1)], t=s/30; raw.push([cr(q(-1)[0],q(0)[0],q(1)[0],q(2)[0],t),cr(q(-1)[1],q(0)[1],q(1)[1],q(2)[1],t),q(0)[2]+(q(1)[2]-q(0)[2])*t]); }
  const acc=[0]; for(let j=1;j<raw.length;j++) acc.push(acc[j-1]+Math.hypot(raw[j][0]-raw[j-1][0],raw[j][1]-raw[j-1][1])); const N=Math.floor(acc[acc.length-1]), P=[]; let j=0; for(let s=0;s<N;s++){ while(acc[j+1]<s) j++; const u=(s-acc[j])/(acc[j+1]-acc[j]||1), a=raw[j], b=raw[j+1]; P.push({x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u,b:a[2]+(b[2]-a[2])*u}); }
  for(let it=0;it<10;it++){ const c=P.map(o=>o.b); for(let s=1;s<N-1;s++) P[s].b=(c[s-1]+c[s]*2+c[s+1])/4; }
  P.forEach((o,s)=>{ const a=P[Math.max(0,s-3)], b=P[Math.min(N-1,s+3)], l=Math.hypot(b.x-a.x,b.z-a.z); o.tx=(b.x-a.x)/l; o.tz=(b.z-a.z)/l; o.nx=o.tz; o.nz=-o.tx; }); P.forEach((o,s)=>{ const a=P[Math.max(0,s-4)], b=P[Math.min(N-1,s+4)]; o.k=wrap(Math.atan2(-b.tz,b.tx)-Math.atan2(-a.tz,a.tx))/8; }); return P; })();
export const N=ROAD.length;
export const RIVER=(()=>{ const out=[]; for(let i=0;i<RP.length-1;i++){ const a=RP[i], b=RP[i+1], n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1]))); for(let k=0;k<n;k++){ const t=k/n; out.push(a.map((v,q)=>v+(b[q]-v)*t)); } } out.push(RP[RP.length-1]); return out; })();
export const near=(x,z,hint=-1)=>{ let bi=0,bd=1e9; const a=hint<0?0:Math.max(0,hint-10), b=hint<0?N:Math.min(N,hint+11); for(let s=a;s<b;s++){ const d=(ROAD[s].x-x)**2+(ROAD[s].z-z)**2; if(d<bd){ bd=d; bi=s; } } return bi; };
const at=(f)=>{ let s=ROAD.findIndex(f); return s; }, idx=(x,z)=>near(x,z);
export const BRIDGE={a:idx(-8,-54),b:idx(27,-54)};
// tempat jalan menyeberangi sungai
export const FORDS=[[8,7,1.0,'Sungai Kampung'],[11,-23,.95,'Sungai Rimba'],[11,-84,1.15,'Air Terjun Embun'],[10,-112,.9,'Sungai Kabus']].map(([x,z,d,name])=>{ const c=idx(x,z), r=RIVER.reduce((p,q)=>Math.hypot(q[0]-x,q[1]-z)<Math.hypot(p[0]-x,p[1]-z)?q:p), w=r[3]-.3; return {c,a:Math.round(c-w),b:Math.round(c+w),d,name,y:r[2]}; });
export const ford=s=>FORDS.find(f=>s>f.a&&s<f.b);
export const END=idx(-20,-146.3);
export const STAGES=[[0,'Kampung Kaki Gunung'],[idx(62,-8),'Hutan Hujan'],[idx(-64,-32),'Jambatan Gantung'],[idx(66,-66),'Air Terjun Embun'],[idx(-64,-94),'Kem Kabus'],[idx(56,-121),'Lereng Batu'],[idx(18,-145.5),'Puncak Awan']].map(([s,name])=>({s,name}));
// tempat sambung semula
export const CHECKS=[4,...[[-10,5.5],[28,5.5],[60,-3],[28,-24],[-12,-25],[-58,-26],[-44,-52.6],[34,-54],[62,-60],[34,-85.4],[-14,-86],[-60,-89],[-30,-114.6],[27,-112.6],[60,-125],[24,-145.8]].map(([x,z])=>idx(x,z))].sort((a,b)=>a-b);
// halangan extreme
export const LOGS=[108,180,570,728];
export const MUD=[[161,171],[411,421],[604,615]];
export const SLIDES=[[236,247],[551,562],[776,787]].map(([a,b])=>({a,b,q:ROAD[(a+b)>>1].nz>0?1:-1})); // separuh jalan runtuh di sebelah gaung
export const GAPS=[{a:662,b:666.4,ramp:5,h:1.05},{a:380.6,b:383.4,ramp:1.6,h:.34,br:1}]; // jalan dan papan jambatan putus: kena laju
export const ROLL=[114,256,578,630,803].map((s,i)=>({s,r:1.05+(i%2)*.2,T:4.4+i*.25,o:i*1.3,up:ROAD[s].nz>0?-1:1}));
export const WIND=[738,794];
export const roller=(q,t)=>{ const u=((t+q.o)%q.T+q.T)%q.T/2.5; if(u>1) return null; const d=q.up*(10.5-23*u), e=d*q.up; return {d,y:roadY(q.s)+q.r+(e>HW?(e-HW)*.62:e<-HW?(e+HW)*.7:0)+Math.abs(Math.sin(u*14))*.22,u}; };
export const gapAt=s=>GAPS.find(g=>s>g.a&&s<g.b);
const HAZ=[...LOGS.map(s=>[s-4,s+4]),...MUD.map(([a,b])=>[a-3,b+3]),...SLIDES.map(q=>[q.a-6,q.b+4]),...GAPS.map(g=>[g.a-9,g.b+6]),...ROLL.map(q=>[q.s-4,q.s+4])];
const free=(s,m)=>!HAZ.some(([a,b])=>s>a&&s<b)&&s>26&&s<END-14&&!FORDS.some(f=>s>f.a-m&&s<f.b+m)&&!(s>BRIDGE.a-m&&s<BRIDGE.b+m)&&!CHECKS.some(c=>Math.abs(s-c-2)<4);
const rng=s=>()=>(s=s*16807%2147483647)/2147483647;
// lubang jalan dan batu: s, d (kiri +), jejari
export const HOLES=(()=>{ const r=rng(91), o=[]; for(let s=30;s<END-16;s+=5+r()*11){ const q=Math.round(s); if(!free(q,4)) continue; const n=r()<.35?2:1; for(let i=0;i<n;i++){ const d=(r()*2-1)*2.9; if(o.some(h=>Math.hypot(h.s-q-i*2.2,h.d-d)<2.4)) continue; o.push({s:q+i*2.2,d,r:.75+r()*.65,h:.16+r()*.14,wet:r()<.45}); } } return o; })();
export const STONES=(()=>{ const r=rng(37), o=[]; for(let s=58;s<END-20;s+=26+r()*30){ const q=Math.round(s); if(!free(q,6)||Math.abs(ROAD[q].k)>.05) continue; const d=(r()<.5?-1:1)*(1.7+r()*1.6); if(HOLES.some(h=>Math.hypot(h.s-q,h.d-d)<2.2)) continue; o.push({s:q,d,r:.62+r()*.3}); } return o; })();
const bump=(s,d)=>.05*Math.sin(s*1.1+d*.6)+.045*Math.sin(s*2.3-d*1.3)+.04*Math.sin(d*2.1+s*.5);
export const roadY=s=>{ const q=cl(s,0,N-1.001), i=q|0, t=q-i; let y=ROAD[i].b+(ROAD[i+1].b-ROAD[i].b)*t; const f=ford(s); if(f) y=Math.min(y,f.y+.35)-(f.d+.35)*sm(cl(Math.min(s-f.a,f.b-s)/3.6,0,1)); if(s>BRIDGE.a&&s<BRIDGE.b){ const u=(s-BRIDGE.a)/(BRIDGE.b-BRIDGE.a); y-=1.3*4*u*(1-u); } return y; };
// tinggi permukaan pada jarak s dan sisi d
export const H=(s,d)=>{ let y=roadY(s); const br=s>BRIDGE.a&&s<BRIDGE.b; if(!br) y+=bump(s,d); else y+=.03*Math.sin(s*7); for(const l of LOGS){ const e=Math.abs(s-l)/.55; if(e<1) y+=.4*Math.sqrt(1-e*e); } for(const g of GAPS) if(s>g.a-g.ramp&&s<=g.a) y+=g.h*(1-(g.a-s)/g.ramp)**1.25; for(const h of HOLES){ const e=((s-h.s)**2+(d-h.d)**2)/(h.r*h.r); if(e<1) y-=h.h*(1-e*e); } return y; };
// titik 3D pada permukaan jalan
export const pos=(s,d,l=0)=>{ const q=cl(s,0,N-1.001), i=q|0, t=q-i, a=ROAD[i], b=ROAD[i+1]; return [a.x+(b.x-a.x)*t+(a.nx+(b.nx-a.nx)*t)*d,roadY(s)+(s>BRIDGE.a&&s<BRIDGE.b?0:bump(s,d))+l,a.z+(b.z-a.z)*t+(a.nz+(b.nz-a.nz)*t)*d]; };
export const surf=s=>ford(s)?'air':MUD.some(([a,b])=>s>a&&s<b)?'selut':s>BRIDGE.a&&s<BRIDGE.b?'papan':s<STAGES[1].s?'tanah':s<STAGES[3].s?'lumpur':s<STAGES[5].s?'tanah':'batu';
const GR={selut:2.1,air:4,papan:7,tanah:5.6,lumpur:4.2,batu:6.4};
export function newClimb(st){ st={...st,pow:Math.min(st.pow,2.05),grip:Math.min(st.grip,6)}; const o=ROAD[4], h=Math.atan2(-o.tz,o.tx); const u=st.tu||{g:0,b:0,t:0,s:0}; return {u,s:4,d:0,x:o.x,z:o.z,y:roadY(4),h,a:h,sp:0,vy:0,p:Math.atan(roadY(5)-roadY(3))/2,r:0,st:0,w:0,L:false,R:false,gas:false,brk:false,ax:st.ax,pow:st.pow,grip:st.grip,clear:st.clear||0,t:-3,wet:0,cp:4,resets:0,holes:0,spin:0,seen:-1,comp:[0,0,0,0],fall:0,touch:true}; }
export function put(d,s){ const o=ROAD[cl(Math.round(s),2,N-3)]; d.s=Math.round(s); d.d=0; d.x=o.x; d.z=o.z; d.h=d.a=Math.atan2(-o.tz,o.tx); d.y=roadY(d.s)+.05; d.sp=d.vy=d.w=d.st=d.wet=d.fall=d.stall=0; d.L=d.R=d.gas=d.brk=false; }
const loc=(d,x,z)=>{ const i=near(x,z,Math.round(d.s)), o=ROAD[i], e=(x-o.x)*o.tx+(z-o.z)*o.tz; return [i+cl(e,-1,1),(x-o.x)*o.nx+(z-o.z)*o.nz]; };
export function stepC(d,dt){ const ev=[], was=Math.floor(d.t); d.t+=dt; const on=d.t>=0&&!d.end; if(d.t<0&&Math.floor(d.t)!==was) ev.push('kira'); if(was<0&&d.t>=0) ev.push('mula');
  if(d.fall>0){ d.fall+=dt; d.vy-=13*dt; d.y+=d.vy*dt; d.x+=Math.cos(d.a)*d.sp*dt+d.fx*2.6*dt; d.z+=-Math.sin(d.a)*d.sp*dt+d.fz*2.6*dt; d.sp*=1-dt; d.r+=d.fs*2.2*dt; if(d.fall>1.15) ev.push('jatuh'); return ev; }
  const o=ROAD[Math.round(d.s)], sf=surf(d.s), f=ford(d.s), dep=f?Math.max(0,f.y-H(d.s,d.d)):0, dx=Math.cos(d.a), dz=-Math.sin(d.a), gr=roadY(d.s+1.2)-roadY(d.s-1.2), slope=gr/2.4*(dx*o.tx+dz*o.tz), off=Math.abs(d.d)>HW-.4;
  const u=d.u, E=(9.2+3.2*d.pow+.5*d.grip)*(1-.09*u.g+.03*u.b), vm=(11.6+2.5*Math.min(2,d.pow))*(1+.06*u.g+.015*u.b); let acc=0; if(on&&d.gas&&d.wet<1) acc+=E*Math.max(0,1-Math.max(0,d.sp)/vm); if(on&&d.brk) acc+=d.sp>.4?-13:-4.2*Math.max(0,1+d.sp/4.5); if(!d.gas&&!d.brk) acc-=d.sp*.55; if(d.end) acc=-d.sp*2.6; acc-=slope*11.5; acc-=d.sp*(dep*.75+(off?.8:0)+(sf==='selut'?.62+.25*u.t:0)-.02*u.t); if(!d.gas&&!d.brk&&Math.abs(d.sp)<.5&&!d.end) acc=-d.sp*6; if(d.touch||d.brk) d.sp+=acc*dt; if(d.t<0) d.sp=0;
  const tgt=on?(d.L?1:0)-(d.R?1:0):0; d.st+=(tgt-d.st)*(1-Math.exp(-11*dt)); const v=Math.abs(d.sp), dirS=d.sp<0?-1:1; d.w=d.st*1.95*(1+.07*d.u.s)*Math.min(1,v/4.5)/(1+v*.022)*dirS; d.h+=d.w*dt;
  if(!tgt&&d.sp>1.5){ const q=ROAD[Math.min(N-1,Math.round(d.s)+4)], e=wrap(Math.atan2(-q.tz,q.tx)-d.h)-cl(d.d*.06,-.25,.25)*(1); if(Math.abs(e)<1.4) d.h+=e*(1-Math.exp(-1.9*dt)); }
  const sl=wrap(d.h-d.a); d.a+=sl*(1-Math.exp(-(GR[sf]+d.grip*.6)*(1-.14*d.u.t-.06*d.u.b)*dt)); d.diff=wrap(d.h-d.a); if(Math.abs(d.diff)>.9) d.a=d.h-Math.sign(d.diff)*.9;
  d.x+=Math.cos(d.a)*d.sp*dt; d.z-=Math.sin(d.a)*d.sp*dt; if(dep>.25) d.z+=.75*dt*Math.min(1,dep); // arus sungai
  d.gust=0; if(d.s>WIND[0]&&d.s<WIND[1]){ const q=Math.sin(d.t*1.15); if(q>.1){ d.gust=q; const o2=ROAD[Math.round(d.s)], k=o2.nz>0?1:-1; if(on){ d.x+=o2.nx*k*q*1.5*dt; d.z+=o2.nz*k*q*1.5*dt; } } }
  const wasF=!!f, os=d.s; [d.s,d.d]=loc(d,d.x,d.z); d.s=cl(d.s,1,N-3);
  // tepi jalan: batu penghadang; kalau laju sangat, jatuh ke gaung di sebelah bawah
  const c=ROAD[Math.round(d.s)], br=d.s>BRIDGE.a-1&&d.s<BRIDGE.b+1, sld=SLIDES.find(q=>d.s>q.a&&d.s<q.b&&q.q*d.d>0), lim=br?1.25:sld?.55:HW-.15; if(Math.abs(d.d)>lim){ const s=Math.sign(d.d), vn=(Math.cos(d.a)*c.nx-Math.sin(d.a)*c.nz)*s*d.sp; const low=c.nz*s>-.35||br; if(!br&&(vn>6.4&&low||sld)&&on){ d.fall=.01; d.vy=1.5; d.fx=c.nx*s; d.fz=c.nz*s; d.fs=-(s*(c.tx>0?1:-1)); ev.push('tergelincir'); return ev; } d.x-=(d.d-s*lim)*c.nx; d.z-=(d.d-s*lim)*c.nz; d.d=s*lim; if(vn>0){ const vx=Math.cos(d.a)*d.sp-c.nx*s*vn*1.2, vz=-Math.sin(d.a)*d.sp-c.nz*s*vn*1.2, na=Math.atan2(-vz,vx); if(d.sp>0){ d.h+=wrap(na-d.a)*.8; d.a=na; d.sp=Math.hypot(vx,vz)*(vn>3?.78:Math.exp(-.7*dt)); } else d.sp*=.8; if((d.hit||0)<=0){ d.hit=.3; ev.push(vn>3?'langgar':'gesel'); } } }
  d.hit=(d.hit||0)-dt; for(const q of STONES){ const e=Math.hypot(q.s-d.s,q.d-d.d); if(e<q.r+.85&&Math.abs(d.sp)>1){ const k=(q.d>d.d?-1:1), px=ROAD[q.s]; d.x+=px.nx*k*(q.r+.85-e)*.9; d.z+=px.nz*k*(q.r+.85-e)*.9; if((d.hs||0)<=0){ d.hs=.7; d.sp*=.6; ev.push('batu'); } } } d.hs=(d.hs||0)-dt;
  for(const q of ROLL) if(Math.abs(q.s-d.s)<3.4&&!(d.hr>0)){ const b=roller(q,d.t); if(b&&Math.hypot(q.s-d.s,(b.d-d.d)*.9)<q.r+1.25&&on){ d.hr=1.4; d.sp*=.25; d.vy=3.4; const k=-q.up*1.5; d.x+=c.nx*k; d.z+=c.nz*k; d.h+=.5*q.up; ev.push('golek'); } } d.hr=(d.hr||0)-dt;
  const lg=LOGS.find(l=>Math.abs(l-d.s)<1.1); if(lg&&d.lg!==lg){ d.lg=lg; if(v>7.5){ d.sp*=.8; d.vy+=2.1; ev.push('balak'); } }
  // casis ikut empat roda
  const ch=Math.cos(d.h), sh=-Math.sin(d.h), W=.72, hs=[]; d.ax.forEach(ax=>{ for(const q of[1,-1]){ const [s,e]=loc(d,d.x+ch*ax+sh*q*W,d.z+sh*ax-ch*q*W); hs.push(gapAt(s)?null:H(s,e)); } }); const hv=hs.filter(q=>q!==null), gone=hv.length<3; if(gone){ const g=gapAt(d.s)||GAPS.reduce((p,q)=>Math.abs(q.a-d.s)<Math.abs(p.a-d.s)?q:p); if(d.y<roadY(d.s)-(g.br?.95:.8)&&on){ d.fall=.01; d.vy=Math.min(d.vy,-1); d.fx=c.tx*.3; d.fz=c.tz*.3; d.fs=.3; d.sp*=.5; ev.push('gaung'); return ev; } } for(let i=0;i<4;i++) if(hs[i]===null) hs[i]=hs[i^1]??(d.y-(d.touch?0:.4)); const rear=(hs[0]+hs[1])/2, frt=(hs[2]+hs[3])/2, gy=(rear+frt)/2, L=d.ax[1]-d.ax[0]; const tp=gone?d.p-.02:Math.atan((frt-rear)/L), trl=Math.atan(((hs[0]+hs[2])-(hs[1]+hs[3]))/2/(2*W));
  const oldG=d.gy??gy; d.gy=gy; const gv=cl((gy-oldG)/Math.max(dt,.001),-9,9); d.vy-=13*dt; d.y+=d.vy*dt; const air=d.air||0; if(gone) d.touch=false; if(!gone&&d.y<=gy+.012){ d.y+=(gy-d.y)*Math.min(1,dt*26); if(d.y<gy-.22) d.y=gy-.22; if(air>.28) ev.push('mendarat'); d.vy=Math.max(d.vy,Math.min(gv,3.2)); if(d.vy<gv) d.vy=gv; d.touch=true; d.air=0; } else { d.touch=!gone&&d.y<gy+.1; d.air=d.touch?0:air+dt; } const kk=1-Math.exp(-(d.touch?13:2)*dt); d.p+=(tp-d.p)*kk; d.r+=(trl-d.r)*kk; hs.forEach((h,i)=>d.comp[i]=cl(h-(d.y+(i>1?1:-1)*Math.sin(d.p)*L/2+(i%2?-1:1)*Math.sin(d.r)*W),-.14,.12));
  // lubang jalan
  for(const q of HOLES) if(!q.in||q.in!==d){ if(Math.hypot(q.s-d.s,q.d-d.d)<q.r+.75){ if(d.last!==q&&v>5){ d.last=q; d.holes++; d.sp*=1-Math.min(.24,.012*v*(1-Math.min(.5,d.clear*2))*(1+.45*d.u.s)); d.vy+=.9; ev.push('lubang'); } } }
  if(f&&!wasF) ev.push('sungai'); d.depth=dep; if(dep>.35&&on) d.wet=Math.min(1,d.wet+dt*(dep-d.clear*1.5>.7?.15:.08)*(v<3?2:1)); else d.wet=Math.max(0,d.wet-dt*.3); if(d.wet>=1&&on){ d.stall=(d.stall||0)+dt; if(d.stall>1) ev.push('basah'); } else d.stall=0;
  d.fwd=Math.cos(d.a)*c.tx-Math.sin(d.a)*c.tz; const sg=STAGES.findLastIndex(q=>d.s>=q.s); if(sg>d.seen){ d.seen=sg; ev.push('kem'); } const ck=CHECKS.findLast(q=>d.s>=q)??4; if(ck>d.cp){ d.cp=ck; ev.push('simpan'); } d.spin+=(d.sp+(d.gas&&on&&d.sp<4&&d.wet<1?5:0))*dt; d.slip=d.gas&&on?Math.max(0,4-d.sp)*.6+Math.abs(d.diff)*5:Math.abs(d.diff)*5;
  if(on&&d.s>=END){ d.end=true; d.time=d.t; d.gas=d.brk=d.L=d.R=false; ev.push('puncak'); } return ev; }
export const TIME=[Infinity,115,88]; export const cStars=t=>TIME.filter(v=>t<=v).length;
export const auto=d=>{ const i=Math.round(d.s); let e=0,k=0; const q=ROAD[Math.min(N-1,i+6)]; let td=0; for(const h of[...HOLES,...STONES]) if(h.s>d.s+1&&h.s<d.s+11&&Math.abs(h.d-d.d)<h.r+1.1) td=h.d>d.d?h.d-h.r-1.5:h.d+h.r+1.5; td=cl(td,-2.6,2.6); if(i>BRIDGE.a-8&&i<BRIDGE.b) td=0; const sl=SLIDES.find(q=>i>q.a-12&&i<q.b); if(sl) td=-sl.q*2.3; const ro=ROLL.find(q=>{ if(!(q.s>d.s+2.5&&q.s<d.s+13)) return false; const b=roller(q,d.t+(q.s-d.s)/Math.max(4,d.sp)); return b&&Math.abs(b.d-d.d)<4.5; }); e=wrap(Math.atan2(-(q.z+q.nz*td-d.z),q.x+q.nx*td-d.x)-d.a); for(let n=3;n<13;n++) k+=ROAD[Math.min(N-1,i+n)].k; const g=e-d.w*.1; d.L=g>.07; d.R=g<-.07; const fast=Math.abs(k)>.55&&d.sp>9.6; d.gas=!fast&&!ro; d.brk=(fast&&d.sp>11)||(!!ro&&d.sp>3); };
