// Cari lawan global: masuk bilik orang yang sedang menunggu, atau buka bilik sendiri dan tunggu. Bila lawan dijumpai, lumba mula sendiri.
export function pencari({LIVE,tanya,tutup,hal,change,jumpa,nota}){
  const o={on:false,md:'',t0:0,kod:'',lawan:'',online:-1,baki:0,tahan:false,err:''};
  const keluar=LIVE.leave, langkau=new Map(), kini=()=>performance.now();
  let busy=false,next=0,sejak=0,st='',bil=0,mula=0,pergi=0,sedia=0,no=0,nampak=true;
  // keluar yang dibuat pemain sendiri menghentikan carian
  LIVE.leave=()=>{ o.henti(); keluar(); };
  o.global=()=>!!o.kod&&LIVE.code===o.kod;
  o.saat=()=>Math.floor((kini()-o.t0)/1000);
  const reset=()=>{ mula=pergi=sedia=0; o.baki=0; o.tahan=false; bil=0; };
  o.mula=(md,kod='')=>{ if(LIVE.st!=='idle') keluar(); no++; langkau.clear(); reset(); Object.assign(o,{on:true,md,t0:kini(),kod:'',lawan:'',err:''}); next=0; busy=false; if(kod) masuk(kod); else change(); };
  o.henti=()=>{ if(!o.on) return; o.on=false; no++; busy=false; reset(); tutup(); };
  o.lain=()=>{ const k=LIVE.code, md=o.md; keluar(); o.mula(md); langkau.set(k,kini()+90000); };
  function masuk(k){ o.kod=k; sejak=kini(); LIVE.join(k); }
  async function cuba(){ if(busy) return; busy=true; const my=no, host=LIVE.host&&(LIVE.st==='tunggu'||LIVE.st==='sambung'), kod=host?LIVE.code:'', t=kini(); for(const [k,v] of langkau) if(v<t) langkau.delete(k);
    const r=await tanya({kod,mod:o.md,bilik:LIVE.mode,bil:host?LIVE.ps.length+1:1,langkau:[...langkau.keys()]}); if(my!==no) return; busy=false; next=kini()+3000;
    if(!r?.ok){ o.err=r?.ralat==='sesi'?'Sila log masuk semula.':'Tak dapat sambung. Mencuba lagi…'; next=kini()+5000; return change(); }
    const ubah=o.err||o.online!==r.online; o.err=''; o.online=r.online|0; if(hal().sibuk) return;
    if(r.kod&&!langkau.has(r.kod)&&r.kod!==LIVE.code&&(LIVE.st==='idle'||(LIVE.st==='tunggu'&&LIVE.code===kod))){ if(LIVE.st!=='idle') keluar(); return masuk(r.kod); }
    if(LIVE.st==='idle'){ LIVE.mode=o.md||['drag','lereng','puncak','selekoh','gabung'][Math.random()*5|0]; LIVE.create(); } else if(ubah) change(); }
  o.tick=()=>{ const h=hal(), t=kini();
    // bilik global yang ditinggalkan: jangan biar lawan menunggu
    if(o.global()&&LIVE.st==='sambung'&&!h.sibuk&&!h.buka){ if(nampak){ nampak=false; pergi=t; } else if(t-pergi>20000){ LIVE.leave(); nota('Keluar dari bilik global','Tekan Cari lawan untuk main lagi'); return; } } else nampak=true;
    if(!o.on) return;
    if(st!==LIVE.st){ if(LIVE.st==='sambung'){ o.kod=LIVE.code; reset(); if(!h.sibuk) jumpa(); } st=LIVE.st; sejak=t; }
    if(h.sibuk){ reset(); return; }
    if(LIVE.st==='idle'){ if(o.kod&&!langkau.has(o.kod)) langkau.set(o.kod,t+60000); if(t>=next) cuba(); }
    else if(LIVE.st==='cari'){ if(t-sejak>16000){ langkau.set(LIVE.code,t+60000); keluar(); next=0; } }
    else if(LIVE.st==='buka'){ if(t-sejak>15000){ keluar(); next=t+2000; } }
    else if(LIVE.st==='tunggu'){ o.kod=LIVE.code; if(t>=next) cuba(); }
    else if(LIVE.st==='sambung'){ if(LIVE.host&&!LIVE.full&&t>=next) cuba();
      const n=LIVE.ps.length; if(n!==bil){ bil=n; mula=t+(LIVE.full?4000:o.md==='e6'?22000:9000); if(!LIVE.ready) o.tahan=false; }
      if(LIVE.ready){ o.baki=0; sedia||=t; if(t-sedia>30000){ nota('Lawan belum sedia','Mencari lawan lain'); o.lain(); } }
      else { sedia=0; if(o.tahan||!h.buka||h.tidur) { mula=t+(o.md==='e6'&&!LIVE.full?22000:9000); o.baki=0; } else { o.baki=Math.max(1,Math.ceil((mula-t)/1000)); if(t>=mula) LIVE.setReady(true); } } } };
  return o; }
