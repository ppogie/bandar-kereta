// Akaun pemain di laman web sendiri: disimpan dalam Supabase (fungsi bk), atau Google Sheet melalui Apps Script.
const AK='bk-akaun';
export const PERANTI=(()=>{ const u=navigator.userAgent; return /iPhone|iPod/.test(u)?'iPhone':/iPad|Tablet/.test(u)||(/Android/.test(u)&&!/Mobile/.test(u))?'Tablet':/Android/.test(u)?'Android':'Komputer'; })();
export function account({url,supa,state,record,apply,busy,change}){
  const loc=/^http:\/\/(localhost|127\.0\.0\.1):\d+$/, sb=supa&&(/^https:\/\/[a-z0-9]+\.supabase\.co$/.test(supa.url||'')||loc.test(supa.url||''))&&supa.key?supa:null;
  const o={on:!!sb||/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url||'')||/^http:\/\/(localhost|127\.0\.0\.1):\d+\/exec$/.test(url||''),me:null,st:'tiada',admin:false};
  let dirty=false,timer=0,sending=false,held=null,sec=0,last=0;
  try{ const m=JSON.parse(localStorage.getItem(AK)); if(m?.id&&m.token) o.me=m; }catch(e){}
  const keep=()=>{ try{ o.me?localStorage.setItem(AK,JSON.stringify(o.me)):localStorage.removeItem(AK); }catch(e){} };
  const set=s=>{ if(o.st!==s){ o.st=s; change(); } };
  const post=async(b,fn='bk')=>{ const c=new AbortController(), t=setTimeout(()=>c.abort(),25000); try{ const q={...b,peranti:PERANTI}, r=sb?await fetch(sb.url+'/rest/v1/rpc/'+fn,{method:'POST',headers:{'Content-Type':'application/json',apikey:sb.key},body:JSON.stringify({q}),signal:c.signal}):await fetch(url,{method:'POST',body:JSON.stringify(q),redirect:'follow',signal:c.signal}); const j=await r.json(); return typeof j?.ok==='boolean'?j:{ok:false,ralat:'pelayan'}; }catch(e){ return {ok:false,ralat:'talian'}; }finally{ clearTimeout(t); } };
  const take=p=>{ held=null; try{ const s=JSON.parse(p); if(s?.cars) apply(s,o.me.nama); }catch(e){} };
  const out=()=>{ o.me=null; o.admin=false; keep(); set('tiada'); };
  const lost=r=>{ if(r==='sesi'||r==='sekat'){ out(); o.why=r; change(); return true; } return false; };
  async function login(kind,nama,pin){ const r=await post({buat:kind,nama,pin}); if(!r.ok) return r.ralat; o.me={id:r.id,nama:r.nama,token:r.token,versi:r.versi}; o.why=''; keep(); if(r.progress) take(r.progress); else { apply(null,r.nama); dirty=true; later(500); } set('simpan'); semak(); return ''; }
  // admin ditentukan oleh pelayan, bukan oleh nama
  o.kawan=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_kawan'):{ok:false};
  o.profil=async siapa=>sb&&o.me?post({siapa,id:o.me.id,token:o.me.token},'bk_profil'):{ok:false};
  o.kad=async siapa=>sb&&o.me?post({siapa,id:o.me.id,token:o.me.token},'bk_kad'):{ok:false};
  o.cari=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_cari'):{ok:false};
  o.flush=()=>{ dirty=true; return push(); };
  o.malam=async buat=>sb&&o.me?post({buat,id:o.me.id,token:o.me.token},'bk_malam'):{ok:false};
  o.pasar=async()=>sb&&o.me?post({buat:'tengok',id:o.me.id,token:o.me.token},'bk_pasar'):{ok:false};
  // jual beli: simpan dahulu, kemudian pelayan ubah simpanan. fn(r) membuat perubahan yang sama di sini sebelum apa-apa dihantar lagi
  o.tukar=async(b,fn)=>{ if(!sb||!o.me) return {ok:false,ralat:'sesi'}; for(let i=0;sending&&i<80;i++) await new Promise(k=>setTimeout(k,100)); if(sending) return {ok:false,ralat:'talian'}; if(!held){ dirty=true; await push(); } if(!o.me) return {ok:false,ralat:'sesi'}; if(held) return {ok:false,ralat:'lama'}; if(dirty||sending||o.st!=='simpan') return {ok:false,ralat:'talian'};
    sending=true; const m=o.me, r=await post({...b,id:m.id,token:m.token,versi:m.versi},'bk_pasar'); sending=false; if(o.me!==m) return {ok:false,ralat:'sesi'};
    if(r.ok){ if(r.versi!=null){ m.versi=r.versi; keep(); fn(r); } } else if(r.ralat==='lama'){ m.versi=r.versi; keep(); if(r.progress){ if(busy()) held=r.progress; else take(r.progress); } } else lost(r.ralat); return r; };
  o.hadiah=async buat=>sb&&o.me?post({buat,id:o.me.id,token:o.me.token},'bk_hadiah'):{ok:false};
  o.papan=async()=>sb&&o.me?post({id:o.me.id,token:o.me.token},'bk_papan'):{ok:false};
  o.boss=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_boss'):{ok:false};
  o.event=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_event'):{ok:false};
  o.notis=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_notis'):{ok:false};
  o.sambut=async buat=>sb&&o.me?post({buat,id:o.me.id,token:o.me.token},'bk_sambut'):{ok:false};
  o.meet=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_meet'):{ok:false};
  o.jaga=async(b={buat:'tengok'})=>sb?post({...b,...(o.me?{id:o.me.id,token:o.me.token}:{})},'bk_jaga'):{ok:false};
  o.urus=async b=>sb&&o.me?post({...b,id:o.me.id,token:o.me.token},'bk_admin'):{ok:false};
  async function semak(){ const m=o.me, r=await o.urus({buat:'semak'}); if(o.me===m&&o.admin!==(r.admin===true)){ o.admin=r.admin===true; change(); } }
  o.daftar=(n,p)=>login('daftar',n,p); o.masuk=(n,p)=>login('masuk',n,p);
  o.keluar=async()=>{ if(!o.me) return; await push(); const m=o.me; out(); post({buat:'keluar',id:m.id,token:m.token}); };
  const body=()=>({buat:'simpan',id:o.me.id,token:o.me.token,versi:o.me.versi,progress:JSON.stringify(state()),rekod:record(),minit:Math.round(sec/6)/10});
  async function push(){ clearTimeout(timer); timer=0; if(!o.me||!dirty||sending||held) return; sending=true; dirty=false; const s=sec, r=await post(body()); sending=false; if(!o.me) return;
    if(r.ok){ sec-=s; o.me.versi=r.versi; keep(); set('simpan'); } else if(r.ralat==='lama'){ o.me.versi=r.versi; keep(); if(r.progress){ if(busy()) held=r.progress; else take(r.progress); } set('simpan'); } else if(!lost(r.ralat)){ dirty=true; set('gagal'); later(60000); } if(dirty&&!timer) later(); }
  const later=(t=40000)=>{ clearTimeout(timer); timer=setTimeout(push,t); };
  o.saved=()=>{ if(!o.me) return; dirty=true; if(!timer&&!sending) later(); };
  o.tick=()=>{ if(!o.me) return; const n=performance.now(); if(!document.hidden&&last) sec+=Math.min(2,(n-last)/1000); last=n; if(held&&!busy()) take(held); };
  o.start=async()=>{ if(!o.on||!o.me) return; set('sambung'); const r=await post({buat:'mula',id:o.me.id,token:o.me.token,versi:o.me.versi}); if(!o.me) return; if(r.ok){ o.me.nama=r.nama; o.me.versi=r.versi; keep(); if(r.progress){ if(busy()) held=r.progress; else take(r.progress); } set('simpan'); semak(); } else if(!lost(r.ralat)) set('gagal'); };
  addEventListener('visibilitychange',()=>{ if(document.hidden&&o.me&&(dirty||sec>30)&&!sending){ dirty=true; push(); } });
  return o; }
export const RALAT={talian:'Tak dapat sambung. Semak internet awak.',sibuk:'Pelayan sibuk. Cuba sekejap lagi.',nama:'Username 3 hingga 12 aksara: huruf, nombor, ruang, - atau _',pin:'PIN mesti 6 nombor',ada:'Username itu dah diambil. Pilih nama lain, atau tekan Log masuk.',salah:'Username atau PIN salah',kunci:'Terlalu banyak cubaan. Tunggu 10 minit.',sekat:'Akaun ini disekat oleh pemilik game.',sesi:'Sila log masuk semula.',pelayan:'Pelayan ada masalah. Cuba lagi.',permintaan:'Pelayan ada masalah. Cuba lagi.'};
