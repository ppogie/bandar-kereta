// Lumba serentak guna kod bilik: sampai 4 pemain, drag race atau 4x4.
// Semua tetamu bersambung kepada tuan bilik. Tuan bilik simpan senarai pemain dan sampaikan keadaan setiap kereta kepada yang lain.
// Laman web sendiri: PeerJS (WebRTC terus antara pelayar). Versi claude.ai: bilik artifact.
const ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PRE='bandar-kereta-v3-', num=v=>typeof v==='number'&&Number.isFinite(v);
export const cleanCode=s=>String(s||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,5);
const newCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(5)),n=>ABC[n%ABC.length]).join('');
// e1..e7: event harian dalam bilik. e4 dan e6 ada bayang atau boss dalam satu lorong, jadi 3 pemain
export const CAP={drag:4,lereng:4,puncak:4,selekoh:4,gabung:4,super:4,bukit:4,'4x4':4,drift:4,e1:4,e2:4,e3:4,e4:3,e5:4,e6:4,e7:4};
const BKT3=['bukit','e5','e6']; // mod yang guna trek Turun Gunung 2.4 km
export const jenisMod=m=>m==='4x4'?'gunung':m==='drift'||m==='e2'?'drift':m==='e3'||m==='e7'?'garaj':'drag';
const mod=m=>Object.hasOwn(CAP,m)?m:'drag';
export function live({hello,check,change,start,lost,pesan=()=>{}}){
  // ps = pemain lain dalam bilik, ikut turutan masuk. Pemain yang keluar semasa lumba dibuang dari sini; game simpan salinannya sendiri.
  const o={st:'idle',code:'',err:'',host:false,ready:false,lat:.06,mode:'drag',tw:'',id:'',n:0,slot:0,ps:[],
    get op(){ return o.ps[0]?.p||null; }, get s(){ return o.ps[0]?.s||null; }, get fin(){ return o.ps[0]?.fin||0; }, get full(){ return o.ps.length+1>=CAP[o.mode]; }};
  let hub=null,cast=null,peer=null,beat=0,seen=0,run=0,sent=0,relay=0,relayT=0,mine={},rosterSig='',place=0,rt=null,ros='',rdT=0,dg=0; const HAD=()=>o.tenang?.()?25000:9000; o.pos=()=>o.host?0:place; o.cepat=()=>o.host?o.ps.map(p=>!!p.link?.cepat):[!!hub?.cepat];
  const set=(st,err='')=>{ o.st=st; o.err=err; change(); }, uid=()=>newCode()+newCode();
  const toHost=m=>{ try{ hub?.send(m); }catch(e){} }, all=(m,laju)=>{ if(cast) return cast(m); for(const p of o.ps) try{ laju&&p.link.laju?p.link.laju(m):p.link.send(m); }catch(e){} }, hostLaju=m=>{ try{ hub?.laju?hub.laju(m):hub?.send(m); }catch(e){} };
  const me=()=>{ const {name,type,ty,vr,mt,look,c4,hd,tt}=hello(); return {name,type,ty,vr,mt,look,c4,hd,tt}; };
  const raw=m=>{ const r={name:m.name,type:m.type,ty:m.ty,vr:m.vr,mt:m.mt,look:m.look,c4:m.c4,hd:m.hd,tt:m.tt}; return JSON.stringify(r).length<1500?r:null; };
  function drop(err){ const was=o.st, ids=o.ps.map(p=>p.id); run++; clearInterval(beat); clearTimeout(relayT); relayT=0; for(const p of o.ps) try{ p.link?.close(); }catch(e){} try{ hub?.close(); }catch(e){} try{ peer?.destroy(); }catch(e){} rt?.tutup(); hub=cast=peer=rt=null; o.lama=false; rosterSig=''; mine={}; o.ready=false; o.ps=[]; set('idle',err||''); if(was==='sambung'&&err) for(const i of ids) lost(i); }
  o.leave=()=>{ const z=rt,p=peer,ls=[hub,...o.ps.map(p=>p.link)]; if(o.host) all({t:'by'}); else toHost({t:'by'}); peer=hub=rt=null; for(const q of o.ps) q.link=null; setTimeout(()=>{ try{ z?.tutup(); ls.forEach(l=>l?.close()); p?.destroy(); }catch(e){} },150); drop(); };
  // --- keadaan kereta
  const lim=(v,a,b)=>Math.max(a,Math.min(b,v));
  const tidy=m=>m.t==='s'?([m.r,m.x,m.v].every(num)?{t:'s',r:m.r,x:lim(m.x,0,BKT3.includes(o.mode)?2400:o.mode==='gabung'||o.mode==='super'?1800:402),v:lim(m.v,0,90),g:m.g|0,n:!!m.n}:null):m.t==='c'?([m.r,m.s,m.d,m.y,m.h,m.v].every(num)?{t:'c',r:m.r,s:lim(m.s,1,900),d:lim(m.d,-7,7),y:lim(m.y,-60,120),h:m.h,v:lim(m.v,-12,30),a:!!m.a}:null):m.t==='d'?([m.r,m.x,m.z,m.h,m.p].every(num)?{t:'d',r:m.r,x:lim(m.x,-90,90),z:lim(m.z,-90,90),h:m.h,p:lim(m.p,0,4e5),o:!!m.o}:null):m.t==='g'?([m.r,m.k].every(num)?{t:'g',r:m.r,k:lim(m.k,0,2000)}:null):null;
  const okFin=f=>{ const j=jenisMod(o.mode); return num(f)&&(j==='drift'?f>=1&&f<=4e5:j==='garaj'?f>=1&&f<=9e5:f>6&&f<(j==='gunung'?1200:BKT3.includes(o.mode)?240:120)); };
  const take=(p,m)=>{ const q=tidy(m), w=q&&p[q.t]; if(!q||w&&q.r<=w.r) return; if(q.t==='s'){ const g=w?q.r-w.r:0; q.ac=g>.02&&g<1?lim((q.v-w.v)/g,-10,14):w?.ac||0; } p[q.t]=q; };
  // tuan bilik: satu bungkusan berisi keadaan terkini semua orang
  function flush(pasti=true){ clearTimeout(relayT); relayT=0; relay=performance.now(); const one=(i,s,f)=>({i,...(s?{s:{...s,ac:undefined}}:{}),...(f?{f}:{})}); all({t:'u',n:o.n,a:[one(o.id,mine.s,mine.f),...o.ps.map(p=>one(p.id,p.c||p.d||p.g||p.s,p.fin))]},!pasti); }
  function pass(gap){ const w=gap-(performance.now()-relay); if(w<=0) flush(false); else relayT||=setTimeout(()=>flush(false),w); }
  const GAP=()=>cast?110:55;
  o.push=(m,gap=70,t='s')=>{ const now=performance.now(); if(now-sent<gap) return; sent=now; m={...m,t}; if(o.host){ mine.s=m; pass(GAP()); } else hostLaju({...m,n:o.n}); };
  o.finish=f=>{ if(o.host){ mine.f=f; for(const d of[0,250,700]) setTimeout(()=>{ if(mine.f===f) flush(); },d); } else for(const d of[0,250,700]) setTimeout(()=>toHost({t:'f',f,n:o.n}),d); };
  // --- chat pantas: hanya nombor ayat siap yang dihantar, bukan teks. Had satu mesej sesaat bagi setiap pemain
  const ctT=new Map(), ctOk=(i,k,g=900)=>{ const n=performance.now(); if(!Number.isInteger(k)||k<0||k>99||n-(ctT.get(i)??-9e9)<g) return false; ctT.set(i,n); return true; };
  o.cakap=k=>{ if(o.st!=='sambung'||!ctOk('saya',k,1400)) return false; if(o.host) all({t:'ct',i:o.id,k}); else toHost({t:'ct',k}); pesan(o.id,k); return true; };
  // --- senarai bilik (tuan bilik sahaja yang menentukan)
  function roster(){ if(!o.host) return; const m={t:'ro',md:o.mode,tw:hello().tw,full:o.full,a:[{i:o.id,r:o.ready,p:me()},...o.ps.map(p=>({i:p.id,r:p.ready,p:p.raw}))]}, k=JSON.stringify(m); if(k!==rosterSig){ rosterSig=k; all(m); } }
  const settle=()=>{ roster(); set(o.ps.length?'sambung':'tunggu'); };
  function begin(t){ o.ready=false; mine={}; sent=0; for(const p of o.ps){ p.ready=false; p.s=p.c=p.d=p.g=null; p.fin=0; } start(t); change(); }
  function go(){ if(o.host&&o.ready&&o.ps.length&&o.ps.length<CAP[o.mode]&&o.ps.every(p=>p.ready)){ roster(); o.n++; o.slot=0; { const n=o.n, a=[o.id,...o.ps.map(p=>p.id)], my=run, t0=performance.now(), kirim=()=>{ if(my===run&&o.n===n) all({t:'go',n,a,e:Math.round(performance.now()-t0)}); }; kirim(); for(const d of[350,900,1800,3000]) setTimeout(kirim,d); } begin(-3.6); roster(); } }
  o.setReady=v=>{ o.ready=v; if(o.host){ roster(); change(); go(); } else { toHost({t:'hi',i:o.id,...me()}); rdT=Date.now(); toHost({t:'rd',v,md:o.mode}); change(); } };
  o.setMode=v=>{ if(!o.host||o.mode===v||o.ps.length+1>CAP[v]) return; o.mode=v; o.ready=false; for(const p of o.ps) p.ready=false; roster(); change(); };
  o.refresh=()=>{ if(o.st!=='sambung') return; if(o.host) roster(); else toHost({t:'hi',i:o.id,...me()}); };
  function gone(p){ if(!o.ps.includes(p)) return; o.ps=o.ps.filter(q=>q!==p); try{ p.link?.close(); }catch(e){} settle(); lost(p.id); go(); }
  // mesej daripada tetamu kepada tuan bilik. g = {link, p}: p diisi selepas diterima masuk
  function fromGuest(g,m){ if(!m||typeof m!=='object') return; const p=g.p; if(p) p.seen=Date.now();
    if(m.t==='hi'){ const q=check(m), r=raw(m); if(!q||!r||typeof m.i!=='string'||m.i.length!==10) return; if(p){ p.p=q; p.raw=r; roster(); return change(); }
      if(o.full||o.ps.some(x=>x.id===m.i)||m.i===o.id){ try{ g.link.send({t:'no'}); }catch(e){} return g.refuse?.(); }
      g.p={id:m.i,link:g.link,p:q,raw:r,ready:false,s:null,c:null,fin:0,seen:Date.now()}; o.ps=[...o.ps,g.p]; rosterSig=''; settle(); }
    else if(!p) return;
    else if(m.t==='pi'){ if(num(m.k)) try{ p.link.send({t:'po',k:m.k,i:p.id}); }catch(e){} }
    else if(m.t==='rd'){ if(m.md!==o.mode){ rosterSig=''; return roster(); } p.ready=!!m.v; roster(); change(); go(); }
    else if(['s','c','d','g'].includes(m.t)&&m.n===o.n){ take(p,m); pass(GAP()); }
    else if(m.t==='f'&&m.n===o.n){ if(okFin(m.f)&&!p.fin){ p.fin=m.f; flush(); } }
    else if(m.t==='ct'){ if(ctOk(p.id,m.k)){ all({t:'ct',i:p.id,k:m.k}); pesan(p.id,m.k); } }
    else if(m.t==='by') gone(p); }
  // mesej daripada tuan bilik kepada tetamu
  function fromHost(m){ if(!m||typeof m!=='object') return; seen=Date.now(); const inn=o.st==='sambung';
    if(m.t==='ro'&&Array.isArray(m.a)){ const a=m.a.slice(0,4), k=a.findIndex(x=>x?.i===o.id); if(k<0){ if(inn) drop('Awak dah terkeluar dari bilik.'); else if(m.full) drop('Bilik dah penuh.'); return; }
      const md=mod(m.md); if(md!==o.mode){ o.mode=md; o.ready=false; } o.tw=String(m.tw||''); const old=o.ps, now=[]; for(const x of a){ if(!x||x.i===o.id||typeof x.i!=='string') continue; const q=check(x.p||{}); if(!q) continue; const w=old.find(p=>p.id===x.i)||{id:x.i,s:null,c:null,fin:0}; w.p=q; w.ready=!!x.r; now.push(w); } o.ps=now; place=k; const sg=JSON.stringify(m), lain=sg!==ros; ros=sg; if(!inn) set('sambung'); else if(lain) change(); if(o.ready!==!!a[k].r&&Date.now()-rdT>1500){ rdT=Date.now(); toHost({t:'rd',v:o.ready,md:o.mode}); } for(const p of old) if(!now.includes(p)) lost(p.id); }
    else if(m.t==='po'){ if(m.i===o.id&&num(m.k)) o.lat+=(lim((Date.now()-m.k)/2000,0,.5)-o.lat)*.3; }
    else if(m.t==='no'){ if(!inn) drop('Bilik dah penuh.'); }
    else if(m.t==='go'){ if(inn&&Array.isArray(m.a)&&num(m.n)&&m.n>o.n&&m.a.includes(o.id)){ o.n=m.n; o.slot=m.a.indexOf(o.id); begin(-3.6+o.lat+(num(m.e)?lim(m.e,0,5000)/1000:0)); } }
    else if(m.t==='u'){ if(m.n===o.n&&Array.isArray(m.a)) for(const x of m.a.slice(0,4)){ const p=o.ps.find(p=>p.id===x?.i); if(!p) continue; if(x.s) take(p,x.s); if(okFin(x.f)) p.fin=x.f; } }
    else if(m.t==='ct'){ if(inn&&m.i!==o.id&&o.ps.some(p=>p.id===m.i)&&ctOk(m.i,m.k,400)) pesan(m.i,m.k); }
    else if(m.t==='by') drop('Tuan bilik dah tutup bilik.'); }
  function openHost(){ o.ps=[]; seen=Date.now(); clearInterval(beat); beat=setInterval(()=>{ all({t:'pi'}); if(++dg%3===0&&o.ps.some(p=>p.link?.lalu)){ rosterSig=''; roster(); } const now=Date.now(); for(const p of [...o.ps]) if(now-p.seen>HAD()) gone(p); },1000); set('tunggu'); }
  function upGuest(l){ hub=l; seen=Date.now(); const hi=()=>toHost({t:'hi',i:o.id,...me()}); hi(); clearInterval(beat); beat=setInterval(()=>{ toHost({t:'pi',k:Date.now()}); if(o.st!=='sambung') hi(); if(Date.now()-seen>HAD()) drop('Sambungan dengan tuan bilik terputus.'); },1000); }
  // --- laluan kedua: mesej melalui pelayan game (Supabase Realtime). Dipakai bila dua telefon tak dapat bersambung terus, contohnya kedua-duanya guna data mudah alih
  const RT=()=>globalThis.RT_OPTS||globalThis.BK_SUPABASE;
  function saluran(kod,terima,naik){ let w=null,mati=false,ref=1,hb=0,cuba=0,siap=false; const topic='realtime:bk-'+kod;
    const tx=(topic,event,payload,x)=>{ if(w?.readyState===1) w.send(JSON.stringify({topic,event,payload,ref:String(++ref),...x})); };
    const buka=()=>{ if(mati) return; siap=false; const s=w=new WebSocket(RT().url.replace(/^http/,'ws')+'/realtime/v1/websocket?apikey='+encodeURIComponent(RT().key)+'&vsn=1.0.0');
      s.onopen=()=>{ s.send(JSON.stringify({topic,event:'phx_join',payload:{config:{broadcast:{ack:false,self:false},presence:{key:''},postgres_changes:[],private:false}},ref:'1',join_ref:'1'})); clearInterval(hb); hb=setInterval(()=>tx('phoenix','heartbeat',{}),25000); };
      s.onmessage=e=>{ if(mati||s!==w||typeof e.data!=='string'||e.data.length>9000) return; let m; try{ m=JSON.parse(e.data); }catch(x){ return; } if(m.event==='phx_reply'&&m.ref==='1'){ if(m.payload?.status==='ok'){ siap=true; cuba=0; naik(); } else s.close(); } else if(m.event==='broadcast'&&m.payload?.payload) terima(m.payload.payload); else if((m.event==='phx_error'||m.event==='phx_close')&&m.topic===topic) s.close(); };
      s.onclose=()=>{ if(s!==w) return; clearInterval(hb); siap=false; if(!mati) setTimeout(buka,Math.min(8000,600*2**cuba++)); }; };
    buka(); return {hantar:m=>{ if(siap) tx(topic,'broadcast',{type:'broadcast',event:'m',payload:m},{join_ref:'1'}); },siap:()=>siap,tutup:()=>{ mati=true; clearInterval(hb); try{ w?.close(); }catch(e){} }}; }
  const talian=(r,k,d)=>{ let t=0; const send=m=>r().hantar({k,...(d?{d}:{}),m}); return {send:m=>{ if(r()) send(m); },laju:m=>{ const n=performance.now(); if(r()&&n-t>=115){ t=n; send(m); } },close:()=>{},cepat:true,lalu:true}; };
  function rtTuan(my){ if(!RT()) return; const tamu=new Map(); rt=saluran(o.code,q=>{ if(my!==run||q.k!=='h'||typeof q.d!=='string'||q.d.length!==10) return; let g=tamu.get(q.d); if(!g||(g.p&&!o.ps.includes(g.p))){ if(tamu.size>60) tamu.clear(); tamu.set(q.d,g={link:talian(()=>rt,q.d),p:null}); } fromGuest(g,q.m); },()=>{ if(my===run&&o.st==='buka') openHost(); }); }
  function rtTamu(my){ if(!RT()||rt||hub||my!==run) return; const l=talian(()=>rt,'h',o.id), hi=()=>{ if(my===run&&rt&&!hub) l.send({t:'hi',i:o.id,...me()}); }; rt=saluran(o.code,q=>{ if(my!==run||q.k!==o.id) return; if(!hub) upGuest(l); if(hub===l) fromHost(q.m); },hi); const j=setInterval(()=>{ if(my!==run||hub) return clearInterval(j); hi(); },1200); }
  // --- PeerJS
  let lib; const load=()=>lib??=new Promise((ok,no)=>{ const s=document.createElement('script'); s.src='vendor/peerjs.min.js'; s.onload=()=>ok(); s.onerror=()=>{ lib=null; no(Error('x')); }; document.head.append(s); });
  // dua saluran: yang pasti sampai (bilik, mula, tamat) dan yang laju (kedudukan kereta). Paket kedudukan yang hilang dibiarkan sahaja,
  // supaya ia tidak menahan paket yang lebih baru. Saluran laju hanya dipakai selepas terbukti kawan juga menerimanya.
  const wire=(c,terima)=>{ let d=null, dengar=0, jam=0; const w={send:m=>c.open&&c.send(m),close:()=>{ clearInterval(jam); try{ d?.close(); }catch(e){} c.close(); },
      laju:m=>{ if(d?.readyState==='open'&&Date.now()-dengar<5000){ if(d.bufferedAmount<8000) d.send(JSON.stringify(m)); } else if((c.dataChannel?.bufferedAmount||0)<6000) w.send(m); }, get cepat(){ return d?.readyState==='open'&&Date.now()-dengar<5000; }};
    const buka=()=>{ if(d||!c.peerConnection) return; try{ d=c.peerConnection.createDataChannel('laju',{negotiated:true,id:100,ordered:false,maxRetransmits:0}); d.onmessage=e=>{ dengar=Date.now(); if(typeof e.data!=='string'||e.data.length>4000||e.data==='k') return; let m; try{ m=JSON.parse(e.data); }catch(x){ return; } if(m&&['s','c','d','g','u'].includes(m.t)) terima(m); }; jam=setInterval(()=>{ if(!c.open&&d.readyState==='closed') return clearInterval(jam); if(d.readyState==='open') try{ d.send('k'); }catch(x){} },700); }catch(e){ d=null; } };
    c.open?buka():c.on('open',buka); return w; };
  function guestIn(c,my){ const g={link:wire(c,m=>{ if(my===run) fromGuest(g,m); }),p:null,refuse:()=>setTimeout(()=>c.close(),300)}; c.on('data',m=>{ if(my===run) fromGuest(g,m); }); c.on('close',()=>{ if(my===run&&g.p) gone(g.p); }); }
  async function viaPeer(host,my){ try{ await load(); }catch(e){ return drop('Fail sambungan tak dapat dimuatkan.'); } if(my!==run) return; const P=globalThis.Peer, opt=globalThis.PEER_OPTS||{};
    if(host&&!rt) rtTuan(my);
    if(!host){ setTimeout(()=>rtTamu(my),5000); setTimeout(()=>{ if(my===run&&o.st==='cari'){ o.lama=true; change(); } },8000); setTimeout(()=>{ if(my===run&&o.st==='cari') drop('Bilik tak dijumpai. Semak kod, dan minta tuan bilik kekal dalam game.'); },35000); }
    else setTimeout(()=>{ if(my===run&&o.st==='buka') drop('Tak dapat buka bilik. Semak internet dan cuba lagi.'); },20000);
    peer=host?new P(PRE+o.code,opt):new P(opt); const p=peer; let tries=0, up=false;
    const call=()=>{ if(my!==run||hub||rt) return; const c=p.connect(PRE+o.code,{reliable:true}); c.on('open',()=>{ if(my===run&&(hub||rt)) return c.close(); if(my===run) upGuest(wire(c,m=>{ if(my===run) fromHost(m); })); }); c.on('data',m=>{ if(my===run&&!rt) fromHost(m); }); c.on('close',()=>{ if(my===run&&hub&&!hub.lalu) drop('Sambungan dengan tuan bilik terputus.'); }); };
    p.on('open',()=>{ if(my!==run) return; if(!host) return call(); if(!up){ up=true; if(o.st==='buka') openHost(); } });
    p.on('connection',c=>{ if(my===run&&host) guestIn(c,my); });
    p.on('disconnected',()=>{ if(my===run&&!p.destroyed) setTimeout(()=>{ if(my===run&&!p.destroyed&&p.disconnected) p.reconnect(); },900); });
    p.on('error',e=>{ if(my!==run) return; if(e.type==='unavailable-id'&&host&&!up){ p.destroy(); if(o.st!=='buka') return; rt?.tutup(); rt=null; o.code=newCode(); viaPeer(true,my); } else if(e.type==='peer-unavailable'){ if(host) return; if(RT()) return rtTamu(my); if(++tries<10) setTimeout(call,2500); else drop('Bilik tak dijumpai. Semak kod, dan pastikan kawan buka game.'); } else if(!hub&&!up&&['network','server-error','socket-error','browser-incompatible','webrtc'].includes(e.type)) RT()?!host&&rtTamu(my):drop('Tak dapat sambung ke pelayan. Semak internet dan cuba lagi.'); }); }
  document.addEventListener('visibilitychange',()=>{ if(document.hidden) return; if(peer&&peer.disconnected&&!peer.destroyed) peer.reconnect?.(); seen=Date.now(); for(const p of o.ps) p.seen=seen; });
  // --- versi claude.ai: satu ruang bersama untuk semua yang sedang buka game. Kehadiran (presence) setiap orang membawa nama, bilik dan mesejnya.
  const KEYS=['ro','hi','pi','po','rd','go','u','s','c','d','g','f','ct','no','by']; let L=null, q=0, onPeers=null; o.net='mula'; o.online=[];
  const pres=p=>L.presence(p).catch(e=>{ if(e?.code!=='upstream_error'){ o.net='gagal'; o.code2=e?.code||'?'; change(); } });
  o.connect=async()=>{ if(!globalThis.claude?.use) return; const slow=setTimeout(()=>{ if(!L){ o.net='lambat'; change(); } },12000); try{ L=await claude.use('room'); }catch(e){} clearTimeout(slow); if(!L){ o.net='tiada'; change(); return; }
    const dead=e=>{ o.net='gagal'; o.code2=e?.code||'?'; if(o.st!=='idle') drop('Sambungan bilik terputus.'); else change(); }; let sig='';
    const read=()=>{ const ps=L.peers(); o.online=ps.filter(p=>!p.sameTab&&p.kind!=='agent').map(p=>({peer:p.peer,name:String(p.presence?.me?.n||'Pemain'),rm:cleanCode(p.presence?.rm?.c),host:!!p.presence?.rm?.h,free:!p.presence?.rm?.b})); const k=JSON.stringify(o.online)+L.connected(); if(k!==sig){ sig=k; change(); } onPeers?.(ps); };
    o.net='ok'; L.onConnection(c=>{ o.net=c?'ok':'putus'; change(); },dead); L.onPeers(read,dead); setInterval(read,700); o.rename(); change(); };
  o.rename=()=>{ if(L) pres({me:{n:hello().name}}); };
  async function viaRoom(host,my){ for(let k=0;k<100&&!L&&o.net!=='tiada'&&my===run;k++) await new Promise(r=>setTimeout(r,300)); if(my!==run) return; if(!L) return drop('Tak dapat sambung. Pastikan awak log masuk Claude, dan pemilik game dah jemput awak melalui e-mel.');
    const clear=()=>pres(Object.fromEntries([...KEYS,'rm'].map(k=>[k,null]))), put=m=>pres({[m.t]:{...m,q:++q}}), t0=Date.now(), from=new Map();
    const fresh=(p,f)=>{ let got=from.get(p.peer); if(!got) from.set(p.peer,got={}); for(const t of KEYS){ const m=p.presence[t]; if(m&&typeof m==='object'&&m.q!==got[t]){ got[t]=m.q; f(m); if(my!==run) return; } } };
    await clear(); if(my!==run) return; pres({rm:{c:o.code,h:host,b:false}}); peer={destroy:()=>{ if(onPeers===look) onPeers=null; clear(); }}; const l={send:put,close:()=>{}}, guests=new Map(); let shut=false, boss=null;
    const inRoom=p=>!p.sameTab&&cleanCode(p.presence?.rm?.c)===o.code;
    const look=ps=>{ if(my!==run) return;
      if(host){ if(shut!==o.full){ shut=o.full; pres({rm:{c:o.code,h:true,b:shut}}); }
        for(const p of ps) if(inRoom(p)&&!p.presence.rm.h){ let g=guests.get(p.peer); if(!g||(g.p&&!o.ps.includes(g.p))){ if(g&&p.presence.hi?.i===g.p.id) continue; guests.set(p.peer,g={link:l,p:null}); } fresh(p,m=>fromGuest(g,m)); if(!g.p&&!o.full&&p.presence.hi) fromGuest(g,p.presence.hi); if(my!==run) return; }
        for(const [k,g] of guests) if(!ps.some(p=>p.peer===k&&inRoom(p))){ guests.delete(k); from.delete(k); if(g.p) gone(g.p); } return; }
      const p=ps.find(p=>boss?p.peer===boss&&inRoom(p):inRoom(p)&&p.presence.rm.h); if(!p){ if(boss) return drop('Tuan bilik dah keluar.'); if(Date.now()-t0>30000) drop('Bilik tak dijumpai. Kalau nama kawan tak muncul dalam senarai, dia belum bersambung ke game ini.'); return; }
      if(!boss){ boss=p.peer; upGuest(l); } fresh(p,fromHost); };
    onPeers=look; if(host){ cast=put; openHost(); } look(L.peers()); }
  const via=(h,my)=>globalThis.claude?.use?viaRoom(h,my):viaPeer(h,my);
  o.create=()=>{ drop(); o.host=true; o.id=uid(); o.n=0; o.code=newCode(); set('buka'); via(true,++run); };
  o.join=c=>{ c=cleanCode(c); if(c.length!==5) return set('idle','Kod bilik ada 5 aksara.'); drop(); o.host=false; o.id=uid(); o.n=0; o.code=c; set('cari'); via(false,++run); };
  return o; }
