// Sistem kawan (laman web sendiri, melalui Supabase): senarai, siapa online, permintaan dan jemputan bilik.
export const FR_RALAT={tiada:'Username atau ID itu tak dijumpai.',sendiri:'Itu akaun awak sendiri.',dah:'Dia dah jadi kawan awak.',tunggu:'Permintaan dah dihantar. Tunggu dia terima.',penuh:'Senarai kawan penuh.',banyak:'Terlalu banyak cubaan. Tunggu 10 minit.',talian:'Tak dapat sambung. Semak internet awak.'};
export function friends({urus,on,room,change,invited}){
  const o={kawan:[],minta:[],hantar:[],jemput:[],ready:false,busy:false,msg:'',good:false};
  let last=0,sig='',who='',lastRoom=''; const seen=new Set();
  const list=(v,n)=>Array.isArray(v)?v.slice(0,n).filter(x=>x&&typeof x.id==='string'):[];
  function take(r){ if(!r?.ok) return false; o.kawan=list(r.kawan,150); o.minta=list(r.minta,60); o.hantar=list(r.hantar,100); o.jemput=list(r.jemput,20); o.ready=true;
    const s=JSON.stringify([o.kawan.map(k=>[k.id,k.on,k.bilik,k.jenis,k.orang,k.kereta]),o.minta,o.hantar,o.jemput]); if(s!==sig){ sig=s; change(); }
    for(const j of o.jemput){ const k=j.id+j.bilik+j.masa; if(!seen.has(k)){ seen.add(k); invited(j); break; } } return true; }
  const send=b=>urus({...b,...room()});
  o.reset=()=>{ Object.assign(o,{kawan:[],minta:[],hantar:[],jemput:[],ready:false,msg:''}); sig=''; };
  // buat: tambah, terima, buang, jemput, tutup
  o.act=async(buat,siapa)=>{ if(o.busy) return false; o.busy=true; o.msg=''; change(); const me=on(), r=await send({buat,siapa}); o.busy=false; if(on()!==me) return false; if(r.ok) take(r); else { o.msg=FR_RALAT[r.ralat]||'Tak berjaya. Cuba lagi.'; o.good=false; } change(); return !!r.ok; };
  o.tick=fast=>{ const me=on(); if(me!==who){ who=me; o.reset(); last=0; } if(!me||document.hidden||o.busy) return; const rm=JSON.stringify(room()), now=performance.now(), gap=rm!==lastRoom?1500:fast?7000:25000; if(last&&now-last<gap) return; last=now; lastRoom=rm; send({buat:'tengok'}).then(r=>{ if(on()===me) take(r); }); };
  o.soon=()=>{ last=0; };
  return o; }
