// Online: simpanan peribadi (data/users/<id>/save) dan papan masa (scores/<id>). Game tetap berjalan tanpa semua ini.
const SK='bandar-kereta-sync';
export function online({state,value,apply,busy,change,clean,look}){
  const o={st:'sambung',me:null,rows:[],canWrite:true,board:'muat'}, mine=new Set();
  let db=null,id=null,ready=false,timer=0,writing=false,meta={rev:'',dirty:false},held=null,scoring=false,again=false;
  try{ meta={...meta,...JSON.parse(localStorage.getItem(SK))}; }catch(e){}
  const keep=()=>{ try{ localStorage.setItem(SK,JSON.stringify(meta)); }catch(e){} };
  const plain=x=>JSON.parse(JSON.stringify(x));
  const set=s=>{ if(o.st!==s){ o.st=s; change(); } };
  async function push(){ clearTimeout(timer); timer=0; if(!ready||!o.canWrite||!meta.dirty) return; if(writing){ again=true; return; } writing=true; const rev=Math.random().toString(36).slice(2,10); mine.add(rev); meta.dirty=false;
    try{ await db.doc('data/users/'+id+'/save').set({rev,s:plain(state())}); meta.rev=rev; keep(); set('simpan'); }
    catch(e){ meta.dirty=true; keep(); if(e?.code==='invalid_argument'){ o.canWrite=false; set('baca'); } else { set('gagal'); if(e?.code!=='revoked'&&e?.code!=='quota_exceeded') timer=setTimeout(push,15000+Math.random()*5000); } }
    writing=false; if(again){ again=false; later(); } }
  const later=()=>{ clearTimeout(timer); timer=setTimeout(push,4000); };
  function got(snap){ if(snap.metadata.fromCache||snap.metadata.hasPendingWrites) return; const d=snap.exists?snap.data():null;
    if(!d||!d.s||!d.s.cars){ ready=true; meta.dirty=true; push(); return; }
    if(mine.has(d.rev)||d.rev===meta.rev){ ready=true; if(meta.dirty) later(); else set('simpan'); return; }
    // peranti lain ada simpanan lain: ambil yang lebih maju kalau kedua-dua berubah
    if(meta.dirty&&value(state())>value(d.s)){ ready=true; push(); return; }
    if(busy()){ held=d; return; } take(d); }
  function take(d){ held=null; ready=true; clearTimeout(timer); meta={rev:d.rev,dirty:false}; keep(); apply(plain(d.s)); set('simpan'); }
  o.tick=()=>{ if(held&&!busy()) take(held); };
  o.saved=()=>{ meta.dirty=true; keep(); if(ready) later(); };
  const n=(v,a,b)=>Number.isFinite(v)?Math.max(a,Math.min(b,Math.round(v))):0;
  function row(s){ const d=s.data()||{}, c=d.car||{}, name=clean(d.name).trim(); if(!(d.best>8&&d.best<60)||!name) return null; const tr=Array.isArray(d.tr)&&d.tr.length>30&&d.tr.length<320&&d.tr.every(x=>Number.isFinite(x)&&x>=0&&x<=410)?d.tr:null;
    return {id:s.id,name,best:d.best,type:String(c.type),...Object.fromEntries(Object.entries(look).map(([k,m])=>[k,n(c[k],0,m)])),tr}; }
  // hantar larian terbaik; hanya bila lebih laju atau nama berubah
  o.score=async()=>{ const S=state(), r=S.run; if(!r||!S.name||!db||!id||!o.canWrite||o.board!=='ada'||scoring) return; const old=o.rows.find(q=>q.id===id); if(old&&old.best<=r.best&&old.name===S.name.trim()) return; scoring=true; const body=old&&old.best<r.best?{name:S.name.trim()}:{name:S.name.trim(),best:r.best,car:r.car,tr:r.tr};
    try{ const ref=db.doc('scores/'+id); if(body.best) await ref.set(plain(body)); else await ref.update(body); }catch(e){ if(e?.code==='invalid_argument'){ o.canWrite=false; change(); } } scoring=false; };
  o.start=async()=>{ const use=globalThis.claude?.use; if(!use){ o.board='tiada'; return set('tiada'); }
    let user; try{ [db,user]=await Promise.all([use('db'),use('user')]); id=await user?.id(); }catch(e){} o.me=id; try{ o.owner=await user?.isOwner()===true; if(o.owner) change(); }catch(e){} if(!db){ o.board='tiada'; return set('tiada'); }
    try{ if(user&&await user.can('data.write')===false) o.canWrite=false; }catch(e){}
    const wait=setTimeout(()=>{ if(o.board==='muat'){ o.board='lambat'; change(); } },10000);
    db.collection('scores').orderBy('best').limit(50).onSnapshot(q=>{ o.rows=q.docs.map(row).filter(Boolean); if(!q.metadata.fromCache){ clearTimeout(wait); o.board='ada'; } change(); o.score(); },()=>{ clearTimeout(wait); o.board='tiada'; change(); });
    if(!id) return set('tiada'); if(!o.canWrite) return set('baca');
    const w2=setTimeout(()=>{ if(!ready&&!held) set('gagal'); },10000);
    db.doc('data/users/'+id+'/save').onSnapshot(s=>{ got(s); if(ready) clearTimeout(w2); },()=>{ clearTimeout(w2); ready=false; set('gagal'); }); };
  return o; }
