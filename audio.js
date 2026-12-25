// Semua bunyi dijana terus dengan Web Audio: tiada fail bunyi, tiada lesen. Muzik latar pun gubahan sendiri.
let C=null, fx=null, mu=null, noise=null; const vol={fx:1,mu:.5};
export const ctx=()=>C;
export function wake(){ try{ if(!C){ C=new (window.AudioContext||window.webkitAudioContext)(); const cmp=C.createDynamicsCompressor(); cmp.threshold.value=-16; cmp.ratio.value=5; const boost=C.createGain(); boost.gain.value=1.7; cmp.connect(boost); boost.connect(C.destination); out=boost; fx=C.createGain(); mu=C.createGain(); fx.connect(cmp); mu.connect(cmp); const n=C.sampleRate*2|0, b=C.createBuffer(1,n,C.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1; noise=b; setVol(vol.fx,vol.mu); } if(C.state!=='running') C.resume(); }catch(e){ C=null; } }
export let out=null;
export function setVol(f,m){ vol.fx=f; vol.mu=m; if(!C) return; fx.gain.setTargetAtTime(f,C.currentTime,.05); mu.gain.setTargetAtTime(m,C.currentTime,.2); }
document.addEventListener('visibilitychange',()=>{ if(!C) return; document.hidden?C.suspend():C.resume(); });
const ok=()=>C&&C.state==='running'&&vol.fx>0;
export function beep(f,t=.08,type='square',v=.05,to){ if(!ok()) return; const o=C.createOscillator(),g=C.createGain(),n=C.currentTime; o.type=type; o.frequency.setValueAtTime(f,n); if(to) o.frequency.exponentialRampToValueAtTime(to,n+t); g.gain.setValueAtTime(v,n); g.gain.exponentialRampToValueAtTime(.0001,n+t); o.connect(g).connect(fx); o.start(n); o.stop(n+t+.02); }
// letusan hingar bertapis: asas untuk angin, air, tayar dan semburan
function burst({t=.2,f=1200,to=0,q=1,v=.1,type='bandpass',at=0,atk=.004,dst=fx}){ if(!C||C.state!=='running') return; v=Math.max(v,.0003); const n=(at||C.currentTime), s=C.createBufferSource(), b=C.createBiquadFilter(), g=C.createGain(); s.buffer=noise; b.type=type; b.Q.value=q; b.frequency.setValueAtTime(f,n); if(to) b.frequency.exponentialRampToValueAtTime(to,n+t); g.gain.setValueAtTime(.0001,n); g.gain.exponentialRampToValueAtTime(v,n+atk); g.gain.exponentialRampToValueAtTime(.0001,n+t); s.connect(b).connect(g).connect(dst); s.start(n,Math.random()*1.4); s.stop(n+t+.03); }
const hit=o=>{ if(ok()) burst(o); };
export const S={
  screech:(t=.7)=>{ hit({t,f:2300,to:1500,q:7,v:.16,atk:.03}); hit({t:t*.8,f:3400,to:2500,q:9,v:.07,atk:.03}); },
  splash:()=>{ hit({t:.5,f:1500,to:500,q:.6,v:.22,atk:.01}); hit({t:.8,f:3200,to:1200,q:.8,v:.08,atk:.06}); },
  clunk:()=>{ hit({t:.06,f:420,q:2,v:.3}); beep(95,.07,'sine',.16,50); },
  bov:(k=1)=>{ hit({t:.16+.06*k,f:3800,to:1100,q:1.6,v:.05+.05*k}); for(let i=0;i<3;i++) hit({t:.05,f:2600-i*400,q:4,v:.05*k,at:C?C.currentTime+.1+i*.055:0}); },
  letup:()=>letup(3,1),
  pop:()=>{ hit({t:.09,f:500,to:160,q:.8,v:.32,type:'lowpass'}); },
  nos:()=>{ hit({t:1.5,f:5200,to:2400,q:.8,v:.13,atk:.05}); beep(120,1.1,'sawtooth',.035,420); },
  wrench:(n=9)=>{ if(!ok()) return; for(let i=0;i<n;i++) burst({t:.034,f:1900+Math.random()*500,q:3,v:.13,at:C.currentTime+i*.042}); },
  spray:()=>hit({t:1,f:6200,q:.7,v:.055,atk:.06}), glug:()=>beep(210+Math.random()*60,.11,'sine',.1,120), tick:()=>hit({t:.025,f:3000,q:5,v:.09}),
  cas:()=>[660,880,1320].forEach((f,i)=>setTimeout(()=>beep(f,.16,'sine',.05,f*1.02),i*110)),
  lift:(up=1)=>beep(up?120:210,.55,'triangle',.05,up?210:120), door:()=>{ hit({t:.12,f:260,q:1,v:.28,type:'lowpass'}); },
  whoosh:()=>hit({t:.35,f:500,to:1800,q:1,v:.05,atk:.12}), cheer:()=>{ for(let i=0;i<7;i++) setTimeout(()=>beep(300+Math.random()*260,.16+Math.random()*.2,'sawtooth',.022),i*90+Math.random()*80); },
  roll:()=>{ if(!ok()) return; for(let i=0;i<22;i++) burst({t:.05,f:900,q:.8,v:.035+i*.004,at:C.currentTime+i*.042}); }, sorak:(k=1)=>{ hit({t:1.5,f:1100,to:1500,q:.7,v:.1*k,atk:.18}); hit({t:1.2,f:2300,to:1900,q:1.2,v:.05*k,atk:.12}); for(let i=0;i<4;i++) setTimeout(()=>beep(700+Math.random()*500,.22,'sine',.014,1400),i*140); }, horn3:()=>[392,392,523].forEach((f,i)=>setTimeout(()=>{ beep(f,.2,'sawtooth',.045); beep(f*1.5,.2,'sawtooth',.03); },i*170)),
  up:()=>[523,659,784,1046,1318].forEach((f,i)=>setTimeout(()=>{ beep(f,.16,'square',.045); beep(f/2,.2,'triangle',.05); },i*85))
};
// gelung berterusan (air, angin jalan) yang dikawal dengan aras 0..1
const loops={};
export function loop(k,level,{f=900,q=.6,type='bandpass',v=.08}={}){ if(!C||C.state!=='running') return; let l=loops[k]; if(!l){ if(level<=.001) return; const s=C.createBufferSource(), b=C.createBiquadFilter(), g=C.createGain(); s.buffer=noise; s.loop=true; b.type=type; b.Q.value=q; g.gain.value=0; s.connect(b).connect(g).connect(fx); s.start(); l=loops[k]={b,g}; } l.b.frequency.setTargetAtTime(f,C.currentTime,.08); l.g.gain.setTargetAtTime(level*v,C.currentTime,.07); }
// watak enjin setiap kereta: p nada melahu (Hz), r julat putaran, g kasar, c kecerahan, v kuat
// watak bunyi setiap ekzos: [nada, cerah, garau, kuat]
const EXS=[[1,1,0,1],[1,1.3,0,1.22],[.86,1.2,.12,1.35],[1.04,1.45,0,1.22],[1.08,1.65,0,1.2],[.95,1.4,.15,1.3],[1,1.35,.05,1.22],[.8,1,.3,1.35],[1.15,1.9,.1,1.4],[1.1,1.7,0,1.28],[.96,1.25,.05,1.2],[.72,1.05,.3,1.5],[1.2,1.6,.25,1.4],[1.03,1.5,.05,1.25],[1.25,1.35,-.08,1.05],[1.16,1.55,0,1.15],[1.06,1.8,.05,1.25],[.9,1.75,.1,1.35],[.84,1.3,.25,1.4],[.76,.95,.4,1.5]];
export const ENG={jentayu:{p:54,r:8,g:.18,c:1.55,v:1.1,o:['sawtooth','sawtooth','triangle'],w:.016},gagak:{p:31,r:6.6,g:.4,c:1,v:1.1,w:.012},comel:{p:52,r:6.6,g:.3,c:1.35,v:1,w:.016},daulat:{p:29,r:6.4,g:.04,c:.95,v:.9,w:.01},belalang:{p:46,r:6.4,g:.16,c:1.3,v:1.05,w:.014},volta:{p:118,r:7.6,g:0,c:1.9,v:.62,o:['sine','sine','triangle'],w:.034},halilintar:{p:39,r:7.4,g:.28,c:1.7,v:1.15,o:['sawtooth','sawtooth','square'],w:.018},kapsul:{p:64,r:6.8,g:.85,c:1.5,v:.95,o:['triangle','sine','square'],w:.03},senja:{p:33,r:5.4,g:.4,c:.85,v:1.05},taufan:{p:30,r:6,g:.5,c:1,v:1.1},hatch:{p:36,r:5.6,g:.12,c:1},sedan:{p:34,r:5.2,g:.1,c:.9},wagon:{p:32,r:5,g:.12,c:.85},coupe:{p:40,r:6.2,g:.1,c:1.15},cili:{p:50,r:6,g:.18,c:1.2,v:.8},pikap:{p:26,r:4,g:.5,c:.6},van:{p:29,r:4.2,g:.34,c:.65},rimba:{p:27,r:4.4,g:.42,c:.7},bara:{p:38,r:6,g:.16,c:1.05},kubik:{p:35,r:5.8,g:.36,c:.95,v:1.1},pelanduk:{p:42,r:6.4,g:.26,c:1.1,v:1.05},otai:{p:25,r:5.2,g:.75,c:.75,v:1.25},mawar:{p:44,r:7,g:.05,c:1.35},taring:{p:31,r:6.4,g:.3,c:1.15,v:1.2},helang:{p:33,r:6,g:.38,c:1.05,v:1.1}};
// watak letupan ekzos: k kuat, d dalam (lebih besar lebih rendah). Ekzos asal hanya letup kecil
export const letupan=ex=>{ const X=EXS[ex]||EXS[0]; return ex?{k:.55+.5*(X[3]-1)+X[2]*.4,d:1/Math.min(1.12,X[0]),n:3+Math.round((X[3]-1)*6)}:{k:.26,d:.85,n:1}; };
// satu letupan: tendangan bass, badan hingar rendah dan retak tajam di hadapan
function bang(at,k,d){ k=Math.min(.78,k); const o=C.createOscillator(), w=C.createWaveShaper(), g=C.createGain(), L=.13+.1*d; w.curve=TANH; o.type='sine'; o.frequency.setValueAtTime(190/d,at); o.frequency.exponentialRampToValueAtTime(44/d,at+L*.8); g.gain.setValueAtTime(.0001,at); g.gain.exponentialRampToValueAtTime(.34*k,at+.004); g.gain.exponentialRampToValueAtTime(.0001,at+L); o.connect(w).connect(g).connect(fx); o.start(at); o.stop(at+L+.03);
  burst({t:.1+.05*d,f:420/d,to:110/d,q:.7,v:.42*k,type:'lowpass',at,atk:.002}); burst({t:.035,f:1500+Math.random()*900,to:600,q:.9,v:.2*k,at,atk:.001}); }
const TANH=Float32Array.from({length:257},(_,i)=>Math.tanh((i-128)/128*3.2));
// letup-letup: n letupan dengan jarak rawak, makin lama makin perlahan. Pulangkan masa setiap satu (saat) untuk api
export function letup(ex,n,k=1){ const q=letupan(ex), T=[]; let t=0; for(let i=0;i<n;i++){ T.push(t); t+=.045+Math.random()*.085+(Math.random()<.25?.09:0); } if(ok()) T.forEach((u,i)=>bang(C.currentTime+.005+u,q.k*k*(1-.55*i/n)*(.75+Math.random()*.4),q.d*(.9+Math.random()*.25))); return T; }
export class Engine{
  constructor(){ this.on=false; }
  make(){ const g=this.g=C.createGain(), lp=this.lp=C.createBiquadFilter(), am=this.am=C.createGain(), pan=this.pan=C.createStereoPanner?C.createStereoPanner():null; g.gain.value=0; lp.type='lowpass'; lp.Q.value=1.2; am.gain.value=1; this.o=[['sawtooth',1,.5],['square',.5,.34],['sawtooth',2.01,.16]].map(([t,m,v])=>{ const o=C.createOscillator(), q=C.createGain(); o.type=t; q.gain.value=v; o.connect(q).connect(lp); o.start(); o.m=m; return o; });
    const l=this.l=C.createOscillator(), lg=this.lg=C.createGain(); l.type='triangle'; l.connect(lg).connect(am.gain); l.start(); lp.connect(am).connect(g);
    // bass dalam: setengah nada enjin, dihangatkan supaya masih kedengaran pada pembesar suara telefon
    const b=this.b=C.createOscillator(), bw=C.createWaveShaper(), bg=this.bg=C.createGain(), bl=C.createBiquadFilter(); b.type='sine'; bw.curve=TANH; bl.type='lowpass'; bl.frequency.value=420; bg.gain.value=0; b.connect(bw).connect(bl).connect(bg).connect(am); b.start();
    const s=this.s=C.createBufferSource(), sb=this.sb=C.createBiquadFilter(), sg=this.sg=C.createGain(); s.buffer=noise; s.loop=true; sb.type='bandpass'; sb.Q.value=.8; sg.gain.value=0; s.connect(sb).connect(sg).connect(g); s.start();
    const w=this.w=C.createOscillator(), wg=this.wg=C.createGain(); w.type='sine'; wg.gain.value=0; w.connect(wg).connect(g); w.start(); pan?g.connect(pan).connect(fx):g.connect(fx); this.on=true; }
  // n putaran 0..1, load pedal 0..1, vol 0..1
  set(kind,n,load,vol,{ex=0,turbo=0,pan=0}={}){ if(!C||C.state!=='running') return; if(!this.on){ if(vol<=.001) return; this.make(); } const e=ENG[kind]||ENG.hatch, X=EXS[ex]||EXS[0], t=(this.e!==e&&(this.e=e,this.o.forEach((o,i)=>o.type=(e.o||['sawtooth','square','sawtooth'])[i])),C.currentTime), k=.035, f=e.p*X[0]*(1+(e.r-1)*Math.min(1.06,Math.max(0,n)))*(n>1?1+Math.sin(t*150)*.03:1);
    for(const o of this.o) o.frequency.setTargetAtTime(f*o.m,t,k); this.l.frequency.setTargetAtTime(f*.25,t,k); this.b.frequency.setTargetAtTime(Math.max(34,f*.5),t,k); this.bg.gain.setTargetAtTime(kind==='volta'?0:(ex?Math.min(.42,.32+.25*(X[3]-1)+.2*X[2]):.12)*(.6+.4*load),t,.06); this.lg.gain.setTargetAtTime(Math.max(.03,e.g+X[2])*(.75-.4*n),t,k); this.lp.frequency.setTargetAtTime((260+1900*n*n+700*load)*e.c*X[1],t,.05); this.sb.frequency.setTargetAtTime(500+2600*n,t,.05); this.sg.gain.setTargetAtTime(.05+.16*load*n,t,.05);
    this.w.frequency.setTargetAtTime(1500+5200*n*n,t,.12); this.wg.gain.setTargetAtTime((turbo*.022+(e.w||0))*n*Math.max(load,e.w?.5:0),t,.09); this.g.gain.setTargetAtTime(vol*.15*(e.v||1)*X[3]*(.55+.45*load),t,.05); this.pan?.pan.setTargetAtTime(Math.max(-.8,Math.min(.8,pan)),t,.1); }
  off(){ if(this.on) this.g.gain.setTargetAtTime(0,C.currentTime,.08); } }
/* ---------- muzik: penjujuk 16 langkah ---------- */
const hz=m=>440*Math.pow(2,(m-69)/12), R=null;
const SONG={
  bandar:{bpm:88,ch:[[50,57,60,64],[43,59,62,65],[48,55,59,64],[45,55,60,64]],lead:[[74,R,R,72,R,69,R,R,67,R,69,R,R,R,R,R],[71,R,R,69,R,67,R,R,65,R,67,R,69,R,R,R],[67,R,R,69,R,72,R,R,76,R,74,R,72,R,R,R],[69,R,R,R,R,R,67,R,69,R,72,R,R,R,R,R]],bass:[1,0,0,0,0,0,1,0,1,0,0,0,0,1,0,0],kick:[1,0,0,0,0,0,0,0,1,0,1,0,0,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[1,0,1,0,1,0,1,0,1,0,1,1,1,0,1,0],arp:.03,lv:.028},
  gunung:{bpm:112,ch:[[43,55,59,62],[48,55,60,64],[40,55,59,64],[50,57,62,66]],lead:[[74,R,R,79,R,R,83,R,81,R,79,R,74,R,R,R],[76,R,R,79,R,R,84,R,83,R,79,R,76,R,R,R],[71,R,R,76,R,R,79,R,83,R,R,81,79,R,76,R],[74,R,R,78,R,R,81,R,86,R,R,84,81,R,78,R]],bass:[1,0,0,1,0,0,1,0,1,0,0,1,0,0,1,0],kick:[1,0,0,0,0,0,1,0,1,0,0,0,0,0,1,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1],arp:.024,lv:.028},
  studio:{bpm:100,ch:[[45,57,60,64],[41,57,60,65],[48,55,60,64],[43,55,59,62]],lead:[[R,R,76,R,R,74,R,72,R,R,69,R,R,R,72,R],[R,R,R,R,R,R,69,R,72,R,R,74,R,R,72,R],[R,R,79,R,R,76,R,74,R,R,72,R,R,R,74,R],[R,R,R,R,71,R,R,74,R,R,R,R,67,R,69,R]],bass:[1,0,0,1,0,0,1,0,0,0,1,0,1,0,0,1],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1],hat:[0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0],arp:.02,lv:.024},
  sabtu:{bpm:124,ch:[[45,57,60,64],[48,55,60,64],[43,55,59,62],[41,57,60,65]],lead:[[76,R,R,76,R,R,79,R,81,R,79,R,76,R,74,R],[72,R,R,72,R,R,76,R,79,R,R,R,76,R,R,R],[74,R,R,74,R,R,79,R,83,R,81,R,79,R,74,R],[72,R,74,R,76,R,R,72,R,R,69,R,R,R,71,R]],bass:[0,0,1,0,0,0,1,0,0,0,1,0,0,1,1,0],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1],hat:[0,0,1,0,0,0,1,0,0,1,1,0,0,0,1,1],arp:.022,lv:.03},
  drag:{bpm:150,ch:[[40,55,59,64],[43,55,59,62],[45,57,60,64],[47,59,63,66]],lead:[[76,R,76,R,79,R,76,R,83,R,R,82,83,R,79,R],[74,R,74,R,79,R,74,R,83,R,R,81,79,R,74,R],[72,R,76,R,81,R,76,R,84,R,R,83,81,R,76,R],[75,R,78,R,83,R,78,R,87,R,83,R,78,R,75,R]],bass:[0,0,0,1,0,0,0,1,0,0,0,1,0,1,0,1],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,1,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,1],hat:[1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1],arp:.02,lv:.028},
  lumba:{bpm:142,ch:[[45,57,60,64],[41,57,60,65],[43,55,59,62],[40,55,59,64]],lead:[[81,R,79,R,76,R,79,81,R,R,84,R,83,R,79,R],[81,R,R,R,77,R,76,R,72,R,R,R,76,R,77,R],[79,R,78,79,R,R,83,R,86,R,R,R,83,R,79,R],[76,R,R,R,79,R,R,R,83,R,81,R,79,R,76,R]],bass:[1,0,1,0,1,0,1,0,1,0,1,0,1,0,1,1],kick:[1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0],snare:[0,0,0,0,1,0,0,0,0,0,0,0,1,0,0,0],hat:[1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],arp:.018,lv:.026}};
let song='', stepN=0, nextT=0;
export function music(k){ if(k!==song){ song=k; stepN=0; nextT=0; } }
function tone(m,at,len,type,v,cut){ const o=C.createOscillator(), g=C.createGain(), f=C.createBiquadFilter(); o.type=type; o.frequency.value=hz(m); f.type='lowpass'; f.frequency.value=cut; g.gain.setValueAtTime(.0001,at); g.gain.exponentialRampToValueAtTime(v,at+.012); g.gain.exponentialRampToValueAtTime(.0001,at+len); o.connect(f).connect(g).connect(mu); o.start(at); o.stop(at+len+.03); }
setInterval(()=>{ const s=SONG[song]; if(!C||C.state!=='running'||!s||vol.mu<=0) { nextT=0; return; } const d=60/s.bpm/4; if(nextT<C.currentTime) nextT=C.currentTime+.06;
  while(nextT<C.currentTime+.32){ const i=stepN%16, bar=(stepN>>4)%8, c=s.ch[bar%4], sw=i%2&&song!=='lumba'&&song!=='sabtu'&&song!=='drag'?d*.16:0, t=nextT+sw;
    if(s.bass[i]) tone(c[0]-(c[0]>47?12:0)+(i>12&&bar%2?7:0),t,d*2.2,'sawtooth',.11,340); if(s.kick[i]){ const o=C.createOscillator(), g=C.createGain(); o.frequency.setValueAtTime(130,t); o.frequency.exponentialRampToValueAtTime(42,t+.11); g.gain.setValueAtTime(.24,t); g.gain.exponentialRampToValueAtTime(.0001,t+.17); o.connect(g).connect(mu); o.start(t); o.stop(t+.2); }
    if(s.snare[i]) burst({t:.13,f:1700,q:.6,v:.075,at:t,dst:mu}); if(s.hat[i]) burst({t:.03,f:8200,q:1,v:i%4===2?.03:.017,at:t,dst:mu});
    if(i%2===0) tone(c[1+(i/2)%3]+12,t,d*1.7,'triangle',s.arp*1.6,2600); const m=s.lead[bar%4][i]; if(m&&(bar>=2||song==='lumba'||song==='sabtu'||song==='drag')) tone(m,t,d*2.6,'square',s.lv,1900);
    stepN++; nextT+=d; } },90);
