// Notifikasi telefon untuk event. Hanya di laman web, untuk pemain yang log masuk dan membenarkannya sendiri.
const K='bk-notis', b=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)), u=k=>btoa(String.fromCharCode(...new Uint8Array(k))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
export function notis({acc,web,change}){
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1), app=()=>matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true, ada=()=>'serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window;
  const o={sibuk:false,hidup:false,ios}; let siapa=''; const ua=navigator.userAgent, dlm=()=>!app()&&(/musical_ly|Bytedance|TikTok|Instagram|FBAN|FBAV|FB_IAB|WhatsApp|; wv\)/i.test(ua)||ios&&!/Safari\//.test(ua));
  const mem=v=>{ try{ if(v===undefined) return JSON.parse(localStorage.getItem(K))||{}; localStorage.setItem(K,JSON.stringify({...mem(),...v})); }catch(e){} return {}; };
  // tiada | dalam (pelayar dalam aplikasi lain) | ios (perlu Home Screen) | akaun | sekat | mati | hidup
  o.st=()=>!web()?'tiada':!ada()?(dlm()?'dalam':ios&&!app()?'ios':'tiada'):!acc().me?'akaun':Notification.permission==='denied'?'sekat':o.hidup?'hidup':'mati';
  const reg=()=>Promise.race([navigator.serviceWorker.ready,new Promise((_,x)=>setTimeout(()=>x(new Error('sw')),12000))]);
  const daftar=async(s,uji)=>acc().notis({buat:'langgan',endpoint:s.endpoint,p256dh:u(s.getKey('p256dh')),auth:u(s.getKey('auth')),uji});
  o.buka=async()=>{ if(o.sibuk) return ''; o.sibuk=true; change(); let r='';
    try{ if(await Notification.requestPermission()!=='granted') r='Notifikasi tak dibenarkan. Boleh buka semula di tetapan pelayar.'; else { const g=await reg(), k=await acc().notis({buat:'kunci'}); if(!k.ok||!k.awam) throw 0; let s=await g.pushManager.getSubscription(); const lama=s?.options?.applicationServerKey; if(s&&lama&&u(lama)!==k.awam){ await s.unsubscribe(); s=null; } s??=await g.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b(k.awam)}); if(!(await daftar(s,true)).ok) throw 0; o.hidup=true; mem({on:1}); } }catch(e){ r='Tak dapat hidupkan sekarang. Cuba lagi sekejap.'; }
    o.sibuk=false; change(); return r; };
  o.tutup=async()=>{ if(o.sibuk) return; o.sibuk=true; change(); try{ const s=await (await reg()).pushManager.getSubscription(); if(s){ await acc().notis({buat:'henti',endpoint:s.endpoint}); await s.unsubscribe(); } }catch(e){} o.hidup=false; mem({on:0}); o.sibuk=false; change(); };
  // selepas log masuk: pastikan peranti ini masih berdaftar atas akaun yang betul
  o.tick=()=>{ const id=acc().me?.id||''; if(id===siapa||acc().st!=='simpan'&&id) return; siapa=id; o.hidup=false; if(!id||!web()||!ada()||Notification.permission!=='granted'||!mem().on) return; reg().then(g=>g.pushManager.getSubscription()).then(async s=>{ if(s&&(await daftar(s,false)).ok&&acc().me?.id===id){ o.hidup=true; change(); } }).catch(()=>{}); };
  // notis besar: paling banyak 3 kali, selang 3 hari. Yang tutup sendiri tak diganggu, yang sekat diberitahu sekali sahaja
  o.perlu=()=>{ const s=o.st(), m=mem(); return s==='ios'||s==='dalam'||s==='sekat'||s==='mati'&&m.on===undefined?s:''; };
  o.patut=()=>{ const s=o.perlu(), m=mem(); return !!s&&!o.sibuk&&Date.now()>(m.kn||0)&&(m.kb||0)<(s==='sekat'?1:3); };
  o.nanti=()=>mem({kn:Date.now()+3*864e5,kb:(mem().kb||0)+1}); o.titik=()=>!!o.perlu()&&!mem().td; o.tengok=()=>{ if(!mem().td) mem({td:1}); };
  return o; }
