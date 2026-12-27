// Mod Drift: litar dan fizik. Tiada grafik di sini.
export const TRACKS=[
 {name:'Litar Kota',desc:'Selekoh lebar, sesuai untuk mula',star:[3000,8500,16000],need:0,seed:7,screen:[-20,-2],
  p:[[-34,20],[-10,22],[16,20],[36,16],[41,2],[28,-9],[12,-5],[0,-11],[-4,-25],[-20,-30],[-36,-21],[-43,-2],[-43,12]]},
 {name:'Litar Bukit',desc:'Selekoh rapat, kiri dan kanan',star:[4200,11000,20000],need:2,seed:23,screen:[4,-9.5+3],
  p:[[-42,26],[-16,29],[-3,17],[9,8],[22,17],[36,27],[50,16],[46,-4],[30,-10],[15,-13],[7,-27],[-9,-33],[-23,-21],[-17,-4],[-30,5],[-47,-4],[-54,12]]}];
export const HW=6.8; // separuh lebar jalan
const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
const memo=[];
// laluan disampel sama jarak: {x,z,tx,tz (arah),nx,nz (kiri),k (lengkung)}
export function path(i){ if(memo[i]) return memo[i]; const p=TRACKS[i].p, n=p.length, raw=[]; for(let j=0;j<n;j++) for(let s=0;s<40;s++){ const q=o=>p[(j+o+n)%n]; raw.push([0,1].map(d=>cr(q(-1)[d],q(0)[d],q(1)[d],q(2)[d],s/40))); }
  let L=0; const acc=[0]; raw.forEach((a,j)=>{ const b=raw[(j+1)%raw.length]; L+=Math.hypot(b[0]-a[0],b[1]-a[1]); acc.push(L); }); const N=Math.round(L), out=[]; let j=0; for(let s=0;s<N;s++){ const d=L*s/N; while(acc[j+1]<d) j++; const a=raw[j], b=raw[(j+1)%raw.length], u=(d-acc[j])/(acc[j+1]-acc[j]||1); out.push({x:a[0]+(b[0]-a[0])*u,z:a[1]+(b[1]-a[1])*u}); }
  // lembutkan selekoh yang lebih tajam daripada jejari 9.5 supaya tepi jalan tak bertindih
  for(let it=0;it<900;it++){ let bad=0; const c=out.map(o=>[o.x,o.z]), hot=new Set(); for(let s=0;s<N;s++){ const a=c[(s+N-3)%N], m=c[s], b=c[(s+3)%N], t=Math.abs(wrap(Math.atan2(b[1]-m[1],b[0]-m[0])-Math.atan2(m[1]-a[1],m[0]-a[0]))); if(t/3>1/9.5){ bad++; for(let q=-7;q<8;q++) hot.add((s+q+N)%N); } } if(!bad) break; for(const s of hot){ const a=c[(s+N-3)%N], b=c[(s+3)%N]; out[s].x+=((a[0]+b[0])/2-c[s][0])*.35; out[s].z+=((a[1]+b[1])/2-c[s][1])*.35; } }
  out.forEach((o,s)=>{ const a=out[(s+N-4)%N], b=out[(s+4)%N], l=Math.hypot(b.x-a.x,b.z-a.z); o.tx=(b.x-a.x)/l; o.tz=(b.z-a.z)/l; o.nx=o.tz; o.nz=-o.tx; }); out.forEach((o,s)=>{ const a=out[(s+N-4)%N], b=out[(s+4)%N]; o.k=wrap(Math.atan2(-b.tz,b.tx)-Math.atan2(-a.tz,a.tx))/8; });
  // zon bonus pada selekoh paling tajam
  out.zones=[]; const sm=out.map((o,s)=>{ let v=0; for(let q=-5;q<6;q++) v+=out[(s+q+N)%N].k; return Math.abs(v); }), used=new Set(); for(const s of sm.map((v,q)=>q).sort((a,b)=>sm[b]-sm[a])){ if(out.zones.length>=5||sm[s]<.4) break; let ok=true; for(const z of out.zones){ const d=Math.abs(z-s); if(Math.min(d,N-d)<30) ok=false; } if(ok&&s>14&&s<N-14) out.zones.push(s); } out.forEach((o,s)=>o.zone=out.zones.some(z=>Math.abs(z-s)<9)); return memo[i]=out; }
export const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function near(P,x,z,hint=-1){ let bi=0,bd=1e9; const N=P.length, a=hint<0?0:-14, b=hint<0?N:15; for(let q=a;q<b;q++){ const s=hint<0?q:(hint+q+N)%N, d=(P[s].x-x)**2+(P[s].z-z)**2; if(d<bd){ bd=d; bi=s; } } return bi; }
// titik tengah jalan di antara dua sampel, supaya dinding licin dan tidak bertangga
function mid(P,s,x,z){ const N=P.length, a=P[s], u=(x-a.x)*a.tx+(z-a.z)*a.tz, b=P[(s+(u<0?-1:1)+N)%N], k=Math.min(1,Math.abs(u)/(Math.hypot(b.x-a.x,b.z-a.z)||1)), f=q=>a[q]+(b[q]-a[q])*k, l=Math.hypot(f('nx'),f('nz')); return {x:f('x'),z:f('z'),nx:f('nx')/l,nz:f('nz')/l,tx:-f('nz')/l,tz:f('nx')/l,zone:a.zone}; }
export const DTIME=60;
export function newDrift(i,st){ st={...st,pow:Math.min(st.pow,2.05),grip:Math.min(st.grip,6)}; const P=path(i), o=P[0]; const u=st.tu||{g:0,b:0,t:0,s:0}; return {u,i,P,x:o.x,z:o.z,h:Math.atan2(-o.tz,o.tx),a:Math.atan2(-o.tz,o.tx),sp:0,w:0,st:0,L:false,R:false,D:false,at:0,t:-3,vmax:(9.6+2.3*Math.min(1.85,st.pow))*(1+.035*u.g+.02*u.b),acc:(.75+.25*st.pow)*(1-.16*u.g+.05*u.b),score:0,pend:0,chain:0,cool:0,mult:1,lap:0,diff:0,bonus:(st.bonus||1)*(1+.03*u.s),bestC:0,maxA:0}; }
// satu langkah; memulangkan senarai kejadian
export function stepD(d,dt){ const ev=[], was=Math.floor(d.t); d.t+=dt; if(d.t<0){ if(Math.floor(d.t)!==was) ev.push('kira'); return ev; } if(was<0) ev.push('mula'); const live=d.t<DTIME; if(!live&&!d.end){ d.end=true; bank(d,ev); ev.push('tamat'); }
  const tgt=live?(d.L?1:0)-(d.R?1:0):0; d.st+=(tgt-d.st)*(1-Math.exp(-12*dt)); const slide=d.D&&live&&d.sp>5, hold=Math.abs(d.diff)>.26&&d.st*d.diff>0; const w=d.st*(slide?2.75:2.0)*Math.min(1,d.sp/6); d.w+=(w*(1+.05*d.u.s-.04*d.u.b+.08*(d.u.k||0)-.05*(d.u.e||0))-d.w)*(1-Math.exp(-11*dt)); d.h+=d.w*dt; if(!tgt){ const o=d.P[(d.at+5)%d.P.length], e=wrap(Math.atan2(-o.tz,o.tx)-d.h); if(Math.abs(e)<1.5) d.h+=e*(1-Math.exp(-1.6*dt)); } const k=(slide?2.25:hold?3.3:7.5)*(1-.06*d.u.t)*(d.hj?.66:1); d.diff=wrap(d.h-d.a); if(Math.abs(d.diff)>1.12){ d.h=d.a+Math.sign(d.diff)*1.12; d.diff=Math.sign(d.diff)*1.12; } d.a+=d.diff*(1-Math.exp(-k*dt)); d.diff=wrap(d.h-d.a);
  const A=Math.abs(d.diff), top=live?d.vmax*(1-(.26+.05*(d.u.k||0)-.04*(d.u.e||0))*Math.min(1,A)):0; d.sp+=(top-d.sp)*(1-Math.exp(-d.acc*(top<d.sp?.8:1)*dt)); let vx=Math.cos(d.a)*d.sp, vz=-Math.sin(d.a)*d.sp; d.x+=vx*dt; d.z+=vz*dt;
  const pi=d.at; d.at=near(d.P,d.x,d.z,d.at); const N=d.P.length, o=mid(d.P,d.at,d.x,d.z); if(pi>N*.8&&d.at<N*.2){ d.lap++; ev.push('pusingan'); } if(pi<N*.2&&d.at>N*.8) d.lap--;
  let lat=(d.x-o.x)*o.nx+(d.z-o.z)*o.nz; const lim=HW-.95; d.wall=lim-Math.abs(lat); if(Math.abs(lat)>lim){ const s=Math.sign(lat), vn=(vx*o.nx+vz*o.nz)*s; d.x-=(lat-s*lim)*o.nx; d.z-=(lat-s*lim)*o.nz; if(vn>0){ const v0=d.sp; vx-=o.nx*s*vn*1.06; vz-=o.nz*s*vn*1.06; { const vt=vx*o.tx+vz*o.tz, least=v0*.62; if(Math.abs(vt)<least){ const q=(vt<-1?-1:1)*least-vt; vx+=o.tx*q; vz+=o.tz*q; } } const na=Math.atan2(-vz,vx); const hard=vn>6.5-1.2*d.u.s; d.h+=wrap(na-d.a)*(hard?.75:.6); d.a=na; d.sp=hard?Math.hypot(vx,vz)*.68:Math.max(Math.hypot(vx,vz),v0*.99)*Math.exp(-.35*dt); if(hard&&(d.hit||0)<=0){ d.hit=.5; if(d.pend>0) ev.push('hilang'); d.pend=0; d.chain=0; d.mult=1; d.cool=0; ev.push('langgar'); } else if(!hard&&(d.hit||0)<=0){ d.hit=.25; ev.push('gesel'); } } }
  d.hit=(d.hit||0)-dt; d.fwd=vx*o.tx+vz*o.tz; d.zone=o.zone; const deg=A*57.3; d.on=live&&deg>13&&d.sp>5.5&&d.fwd>2;
  if(d.on){ d.cool=1.15; d.chain+=dt; const m=Math.min(6,1+Math.floor(d.chain/1.5)); if(m>d.mult) ev.push('combo'); d.mult=m; d.edge=d.wall<1.25; const g=deg*d.sp*.3*dt*d.mult*(d.zone?2:1)*(d.edge?1.4:1)*d.bonus; d.pend+=g; if(deg>d.maxA) d.maxA=deg; } else { d.edge=false; if(d.pend>0&&(d.cool-=dt)<=0) bank(d,ev); }
  return ev; }
function bank(d,ev){ if(d.pend<=0) return; d.last=Math.round(d.pend); d.score+=d.last; if(d.last>d.bestC) d.bestC=d.last; d.pend=0; d.chain=0; d.mult=1; ev.push('simpan'); }
export const stars=(i,s)=>TRACKS[i].star.filter(v=>s>=v).length;
export const DPAY=[0,25,55,130,280,560,960,1440,2000], DK=[.15,.35,.7,1.2];
// pemandu automatik, untuk ujian
export function auto(d,look=9){ const N=d.P.length, o=d.P[(d.at+look)%N], e=wrap(Math.atan2(-(o.z-d.z),o.x-d.x)-d.a); let k=0; for(let q=2;q<16;q++) k+=d.P[(d.at+q)%N].k; const g=e-d.diff*.3-d.w*.08; d.L=g>.09; d.R=g<-.09; d.D=Math.abs(k)>(d.dk||.45); }
