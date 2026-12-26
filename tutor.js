// Tutorial: jelajah langkah demi langkah untuk pemain baru, kad ringkas sebelum lumba pertama, dan buku Cara main.
const G='<div class="tgg"><i></i></div>', L='<div class="tll"><i></i><i></i><i></i><i class="g"></i></div>';
export const KAD={
  drag:['Cara drag race',[[L,'Tunggu <b>lampu hijau</b>, terus tekan <b>Jalan!</b> Jangan tekan awal.'],[G,'Bila jarum masuk <b>zon hijau</b>, tekan <b>Tukar gear</b>. Butang akan berkelip.'],['<span class="tns">NOS</span>','Kalau ada <b>NOS</b>, tekan selepas kereta mula laju. Sekali sahaja setiap lumba.']]],
  lereng:['Lereng Bukit',[['<span class="tns">↘</span>','Jalan turun, jadi kereta cepat laju dan jarum RPM naik lebih pantas.'],[G,'Tukar gear <b>lebih awal</b>. Kalau jarum sampai merah, enjin menahan kereta.']]],
  puncak:['Naik Puncak',[['<span class="tns">↗</span>','Jalan mendaki. Di bahagian curam, kereta boleh jadi makin perlahan.'],['<span class="tns r">▼</span>','Bila <b>▼</b> berkelip, tekan untuk <b>turun gear</b>. Gear rendah lebih kuat menarik.'],[G,'Tunggu jarum masuk zon hijau sebelum naik gear semula.']]],
  selekoh:['Selekoh Lereng',[['<span class="tns r">Lepas minyak!</span>','Butang bertukar bila dekat selekoh. Tekan bila ia <b>hijau</b>. Lambat, kereta langgar rel.'],['<span class="tns r">▼</span>','Dalam selekoh, tekan <b>▼</b> untuk <b>turun gear</b> supaya keluar selekoh dengan laju.']]],
  drift:['Cara drift',[['<span class="tns">◀ ▶</span>','Tekan <b>kiri</b> atau <b>kanan</b> untuk ikut selekoh. Kereta bergerak sendiri.'],['<span class="tns r">DRIFT</span>','Tahan <b>DRIFT</b> sambil membelok untuk kumpul mata.'],['<span class="tns">x3</span>','Sambung drift tanpa berhenti untuk naikkan <b>combo</b>. Langgar tepi, combo hilang.']]],
  gunung:['Cara panjat gunung',[['<span class="tns r">GAS</span>','Tahan <b>GAS</b> untuk mendaki, <b>BREK</b> untuk perlahan atau undur.'],['<span class="tns">◀ ▶</span>','Kawal arah. Elak batu, lubang dan tepi jalan runtuh.'],['<span class="tns">Set semula</span>','Tersangkut atau jatuh? Tekan <b>Set semula</b> untuk balik ke kem terakhir.']]]};
export const BUKU=[
  ['Bengkel','Kereta masuk, tekan gelembung untuk mula kerja. Tekan berulang kali untuk siap cepat, kemudian tekan lagi untuk kutip duit. Kotak kiri atas ialah matlamat. Bila bertukar kuning, tekan untuk ambil hadiah.'],
  ['Cepat kaya','Buka <b>Garaj</b>. Beli Mesin cuci dulu, kemudian buka kerja Tukar tayar, Tukar minyak, Servis enjin dan Servis elektrik sebab bayarannya lebih tinggi. Besarkan bengkel untuk tambah petak. <b>Pekerja robot</b> buat kerja tanpa awak tekan.'],
  ['Trek khas dan gear rendah','Di <b>Lumba</b>, tab Drag, ada tiga trek: <b>Lereng Bukit</b>, <b>Naik Puncak</b> dan <b>Selekoh Lereng</b>. Setiap trek ada 5 lawan dan rekod sendiri. Satu trek setiap hari bayar x2. Butang <b>▼</b> menurunkan gear: guna bila kereta lemah di bukit atau selepas selekoh. Jangan turun gear masa terlalu laju, enjin akan menjerit.'],
  ['VIP dan serpihan rare','Pelanggan <b>VIP</b> bayar 4 kali ganda kalau siap dalam 45 saat, dan beri 1 serpihan. Kumpul 15 serpihan boleh bina <b>Kapsul 60</b>, 125 serpihan boleh bina <b>Jentayu</b>.'],
  ['Kereta elektrik','Buka kerja <b>Servis elektrik</b> di Garaj, dan kereta elektrik mula datang tukar bateri. Lepas itu pasang <b>Pengecas elektrik</b> di tempat letak kereta sebelah kanan. Kereta elektrik cas sendiri dan terus bayar, awak tak perlu tekan apa-apa.'],
  ['Kereta dan enjin','Buka <b>Kereta</b>. Tekan &lt; dan &gt; untuk tengok kereta lain. Bahagian <b>Enjin</b> buat kereta lebih laju. Tekan warna atau barang untuk cuba dulu, duit hanya ditolak bila tekan Pasang.'],
  ['Tuning','Buka <b>Kereta</b>, kemudian <b>Enjin</b> dan <b>Tuning</b>. Beli Dyno sekali, dan semua kereta boleh dilaras. Ada tetapan berasingan untuk Drag, Drift dan Gunung. Tiada satu tetapan terbaik untuk semua: kereta asal suka gear pecut, kereta yang penuh naik taraf suka gear panjang. Boost tinggi buat zon hijau jadi kecil. Tekan <b>Uji Dyno</b> untuk tengok hasilnya.'],
  ['Drag race','Tekan <b>Jalan!</b> sebaik lampu hijau. Tukar gear bila jarum dalam <b>zon hijau</b>. Guna <b>NOS</b> selepas kereta mula laju. Kalau kalah, naik taraf enjin, turbo dan tayar.'],
  ['Drift','Tahan <b>DRIFT</b> sambil membelok. Lagi lama dan lagi serong, lagi banyak mata. Sambung drift untuk naikkan combo, tapi jangan langgar tepi.'],
  ['Panjat gunung','Perlukan kereta 4x4, atau sewa satu. Tahan <b>GAS</b> dan kawal arah sampai ke puncak. Set semula kalau jatuh.'],
  ['Drag Malam','Setiap malam, 9 malam hingga 12. Kalahkan 5 lawan untuk dapat <b>Halilintar GT</b> dan RM10,000. Ada malam istimewa dengan hadiah lain. Panel Drag Malam tunjuk masa kereta awak dan apa yang perlu dinaik taraf. Tahap 5 dan 6 separuh harga mulai 8 malam.'],
  ['Pusat kereta','Tekan <b>Kedai</b>. Beli kereta terpakai, beli daripada pemain lain, atau jual kereta awak kepada kawan dan Global. Bila laku, tekan <b>Ambil duit</b>.'],
  ['Kawan','Tekan <b>Kawan</b> untuk tambah guna username dan melawat garaj mereka. Nak lumba sama-sama sampai 4 orang? Buka <b>Lumba</b>, kemudian <b>Online</b>.'],
  ['Bila game ditutup','Garaj terus bekerja sampai 2 jam atau lebih, ikut tahap garaj. Buka semula untuk ambil hasilnya.'],
  ['Akaun','Ingat username dan PIN 6 nombor awak. Guna untuk masuk dari telefon lain. PIN tak boleh ditetapkan semula sendiri.']];
export function tutor(d){ const {$,clamp}=d, S=()=>d.S(), bay=st=>d.bays().find(b=>st.includes(b.st));
  const P=[
    {el:()=>bay(['tunggu'])?.el,t:()=>bay(['tunggu'])?'Kereta pertama dah sampai. <b>Tekan gelembung ini</b> untuk mula kerja.':'Selamat datang! Pelanggan pertama sedang masuk…',ok:()=>!!bay(['kerja','siap'])||S().served>o.n0},
    {el:()=>bay(['kerja'])?.el,t:()=>'<b>Tekan laju-laju</b> supaya cepat siap!',ok:()=>!!bay(['siap'])||S().served>o.n0},
    {el:()=>bay(['siap'])?.el,t:()=>'Siap! Tekan sekali lagi untuk <b>kutip duit</b>.',ok:()=>S().served>o.n0},
    {senyap:1,ok:()=>d.nbSiap()},
    {el:()=>$('#bUp'),t:()=>`Awak ada <b>RM${Math.floor(S().cash)}</b>. Tekan <b>Garaj</b> dan buka kerja <b>Tukar tayar</b>. Bayarannya 2.5 kali ganda.`,ok:()=>S().jobs.length>0,b:'Nanti'},
    {el:()=>$('#goal'),t:()=>'Ini <b>matlamat</b> awak. Bila jadi kuning, tekan untuk ambil hadiah. Selamat bermain!',b:'Mula main'}];
  const o={n0:0,kad:null}; let key='';
  const next=()=>{ const s=S(); s.tu=(s.tu|0)+1;  if(s.tu>=P.length) tamat(true); key=''; d.tap(); d.save(); };
  const tamat=done=>{ const s=S(); s.tu=-1; key=''; $('#tu').hidden=true; document.body.classList.remove('tut'); if(done&&!s.tuh){ s.tuh=1; s.cash+=20; d.toast('Tutorial siap!','Hadiah RM20 untuk mula'); d.buy(); } d.save(); };
  o.tick=()=>{ const s=S(), e=$('#tu'); if(s.tu==null||s.tu===undefined){ if(!s.name) return; s.tu=s.served>=3?-1:0; o.n0=s.served; d.save(); } if(s.tu<0){ if(!e.hidden){ e.hidden=true; document.body.classList.remove('tut'); } return; }
    const show=d.free(); if(e.hidden===show){ e.hidden=!show; key=''; document.body.classList.toggle('tut',show); } if(!show) return; const p=P[s.tu]; if(!p) return tamat(false); if(p.ok?.()) { s.tu++; key=''; d.save(); return o.tick(); } if(p.senyap){ e.hidden=true; document.body.classList.remove('tut'); return; }
    const el=p.el?.(), tx=p.t(), k=s.tu+tx; if(k!==key){ key=k; $('#tuT').innerHTML=tx; $('#tuN').textContent=`${s.tu+1}/${P.length}`; $('#tuB').hidden=!!p.ok&&!p.b; $('#tuB').textContent=p.b||'Seterusnya'; }
    const W=innerWidth,H=innerHeight, c=$('#tuC'), r=$('#tuR'), cw=c.offsetWidth, ch=c.offsetHeight, b=el&&!el.hidden?el.getBoundingClientRect():null; r.hidden=!b; let x=(W-cw)/2, y=(H-ch)*.42; if(b&&b.width){ const g=6; r.style.cssText=`left:${b.left-g}px;top:${b.top-g}px;width:${b.width+g*2}px;height:${b.height+g*2}px`; x=clamp(b.left+b.width/2-cw/2,10,W-cw-10); y=b.top>ch+34&&b.top+b.height/2>H*.4?b.top-ch-22:b.bottom+22; if(y+ch>H-8){ y=clamp(b.top+b.height/2-ch/2,8,H-ch-8); x=b.left+b.width/2>W/2?b.left-cw-20:b.right+20; x=clamp(x,8,W-cw-8); } } else if(p.ok) y=H*.2; c.style.transform=`translate(${Math.round(x)}px,${Math.round(y)}px)`; };
  $('#tuB').onclick=next; $('#tuS').onclick=()=>{ d.tap(); tamat(false); };
  o.ulang=()=>{ const s=S(); s.tu=0; o.n0=s.served; key=''; d.save(); };
  // kad sebelum lumba pertama; lumba ditahan sehingga ditutup
  o.buka=(k,fn)=>{ const [h,l]=KAD[k]; o.kad=k; $('#tkH').textContent=h; $('#tkL').innerHTML=l.map(([a,b])=>`<div class="tk"><div>${a}</div><p>${b}</p></div>`).join(''); $('#tk').hidden=false; $('#tkB').onclick=()=>{ $('#tk').hidden=true; o.kad=null; const s=S(); s.tk={...s.tk,[k]:1}; d.save(); d.tap(); fn?.(); }; };
  o.perlu=k=>!S().tk?.[k];
  o.panel=p=>{ p.innerHTML=`<h2>Cara main</h2><button class="act" id="tuU">Ulang tutorial</button>${BUKU.map(([h,t],i)=>`<details class="tb" ${i===0?'open':''}><summary>${h}</summary><p>${t}</p></details>`).join('')}`; $('#tuU').onclick=()=>{ d.tutup(); o.ulang(); }; };
  return o; }
