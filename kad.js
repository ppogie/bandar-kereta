// Kod dan kad tune. Kod 16 huruf mengandungi semua nilai tune, jadi tak perlu pelayan: jenis kereta, trek, tala, bodykit, sayap dan skirt.
const AB='0123456789ABCDEFGHJKMNPQRSTVWXYZ', SL='drg', N=14;
export const cincang=k=>{ let h=2166136261; for(const c of k){ h^=c.charCodeAt(0); h=Math.imul(h,16777619)>>>0; } return (h^h>>>12^h>>>24)&4095; };
const semak=n=>Number(n*31n%127n);
export function kodTune(k,l,v,o={}){ let n=0n; for(let i=0;i<N;i++) n=n*11n+BigInt(Math.min(10,Math.max(0,v[i]??5|0))); const b=(x,s)=>{ n=n*BigInt(1<<s)+BigInt(x); }; b(SL.indexOf(l),2); b(cincang(k),12); b((o.kit|0)&15,4); b((o.sp|0)&31,5); b(o.sk?1:0,1); n=n*128n+BigInt(semak(n)); let t=''; for(let i=0;i<16;i++){ t=AB[Number(n&31n)]+t; n>>=5n; } return t; }
export const kemasKod=t=>String(t||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'').slice(0,16);
export function bacaKod(t,types,slot){ t=kemasKod(t); if(t.length!==16) return null; let n=0n; for(const c of t){ const i=AB.indexOf(c); if(i<0) return null; n=n*32n+BigInt(i); } if(Number(n%128n)!==semak(n/128n)) return null; n/=128n; const a=s=>{ const q=BigInt(1<<s), x=Number(n%q); n/=q; return x; };
  const sk=a(1), sp=a(5), kit=a(4), h=a(12), l=SL[a(2)], k=types.find(q=>cincang(q)===h); if(!k||!l) return null; const v=[]; for(let i=0;i<N;i++){ v.unshift(Number(n%11n)); n/=11n; } return n?null:{k,l,v:v.slice(0,slot(l)),kit,sp,sk}; }
export const papar=c=>c.match(/.{4}/g).join('-');
// lukis kad 1080 x 1350. q = {nama,oleh,mod,masa,bahagian:[[nama,nilai]],kiri,kanan,kod,alamat}, foto(x,y,w,h) melukis kereta
export async function lukisKad(q,foto){ try{ await Promise.race([Promise.all(['400 90px "Pixelify Sans"','700 90px "Pixelify Sans"','600 30px Lexend','700 30px Lexend'].map(f=>document.fonts.load(f,q.nama+'0123'))),new Promise(r=>setTimeout(r,2500))]); }catch(e){}
  const cv=document.createElement('canvas'), W=1080, H=1350; cv.width=W; cv.height=H; const x=cv.getContext('2d',{alpha:false}), L='Lexend,sans-serif', LN='#0b0a10', PN='#262431', AU='#ffc53d', TX='#fff3dc', MT='#dad5e2'; x.fillStyle='#121117'; x.fillRect(0,0,W,H);
  const t=(s,a,b,sz,c,wt=600,al='left',fm=L,mx=0)=>{ x.fillStyle=c; x.textAlign=al; x.textBaseline='alphabetic'; do x.font=`${wt} ${sz}px ${fm}`; while(mx&&x.measureText(s).width>mx&&--sz>14); x.fillText(s,a,b); return sz; }, box=(a,b,w,h,c=PN)=>{ x.fillStyle=LN; x.fillRect(a-4,b-4,w+8,h+8); x.fillStyle=c; x.fillRect(a,b,w,h); };
  foto(x,0,106,W,470); { const g=x.createLinearGradient(0,470,0,578); g.addColorStop(0,'#12111700'); g.addColorStop(1,'#121117'); x.fillStyle=g; x.fillRect(0,470,W,110); }
  const PF='"Pixelify Sans",Lexend,sans-serif', sz=t(q.nama,48,112,104,LN,700,'left',PF,q.masa?650:960); t(q.nama,48,106,sz,AU,700,'left',PF); t(`Tune ${q.mod}${q.oleh?' oleh '+q.oleh:''}`,50,164,34,TX,600,'left',L,640); if(q.masa){ t(q.masa[0],W-48,62,28,MT,600,'right'); t(q.masa[1],W-48,134,68,'#6df08a',700,'right'); }
  const nb=q.bahagian.length, bw=(W-96-14*(nb-1))/nb; q.bahagian.forEach(([a,b],i)=>{ const X=48+i*(bw+14); box(X,570,bw,96); t(a,X+20,606,25,MT); t(b,X+20,646,32,TX,600,'left',L,bw-36); });
  const jl=(X,w,tj,l)=>{ box(X,690,w,452); t(tj,X+26,732,27,MT,700); const h=Math.min(64,396/Math.max(7,l.length)); l.forEach(([a,b],i)=>{ const y=746+i*h; if(i){ x.fillStyle=LN; x.fillRect(X+26,y-1.5,w-52,3); } t(a,X+26,y+h/2+11,31,TX,600,'left',L,w-210); t(b,X+w-26,y+h/2+11,31,AU,700,'right'); }); };
  if(q.kanan.length){ jl(48,479,q.kiri[0],q.kiri[1]); jl(553,479,q.kanan[0],q.kanan[1]); } else jl(48,W-96,q.kiri[0],q.kiri[1]);
  t('Kod tune',48,1212,28,MT); t(papar(q.kod),W-48,1216,50,TX,700,'right'); x.fillStyle=LN; x.fillRect(0,1251,W,8); x.fillStyle='#d8302f'; x.fillRect(0,1258,W,92); t(q.alamat,W/2,1317,38,TX,700,'center'); return cv; }
