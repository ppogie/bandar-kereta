// Bentuk kereta original. x = depan, y = atas, z = sisi. Unit meter.
import * as T from 'three';

// mat: 0 biasa, 1 cat badan, 2 menyala, 3 cermin, 4 rim
// Data ditulis terus ke dalam tatasusunan padat: 28 bait setiap titik. rata = buang muka yang menghadap ke bawah (kamera sentiasa di atas)
const UB=(g=>[g.attributes.position.array,g.attributes.normal.array])(new T.BoxGeometry(1,1,1).toNonIndexed()), WRN=new Map(), TC=new T.Color();
const wrn=c=>{ if(typeof c!=='string'){ TC.set(c); return [TC.r*65535+.5|0,TC.g*65535+.5|0,TC.b*65535+.5|0]; } let q=WRN.get(c); if(!q){ TC.set(c); WRN.set(c,q=[TC.r*65535+.5|0,TC.g*65535+.5|0,TC.b*65535+.5|0]); } return q; };
const besar=(a,n)=>{ const b=new a.constructor(n); b.set(a); return b; };
export class Builder {
  constructor(rata=false){ this.rata=rata; this.k=0; this.muat=720; this.p=new Float32Array(2160); this.n=new Int8Array(2880); this.c=new Uint16Array(2880); this.m=new Uint16Array(1440); }
  _isi(P,N,color,mat,part,fn,X,Y,Z,W,H,L){
    const c=wrn(color), V=P.length/3; if(this.k+V>this.muat){ this.muat=Math.max(this.k+V,this.muat*2); this.p=besar(this.p,this.muat*3); this.n=besar(this.n,this.muat*4); this.c=besar(this.c,this.muat*4); this.m=besar(this.m,this.muat*2); }
    const p=this.p, n=this.n, cc=this.c, m=this.m; let k=this.k; const [c0,c1,c2]=c;
    for(let i=0;i<P.length;i+=9){ const a=k*3;
      for(let j=0;j<9;j+=3){ const x=P[i+j]*W+X, y=P[i+j+1]*H+Y, z=P[i+j+2]*L+Z; if(fn){ const v=fn(x,y,z); p[a+j]=v[0]; p[a+j+1]=v[1]; p[a+j+2]=v[2]; } else { p[a+j]=x; p[a+j+1]=y; p[a+j+2]=z; } }
      if(fn){ const ax=p[a]-p[a+3], ay=p[a+1]-p[a+4], az=p[a+2]-p[a+5], bx=p[a+6]-p[a+3], by=p[a+7]-p[a+4], bz=p[a+8]-p[a+5]; let nx=by*az-bz*ay, ny=bz*ax-bx*az, nz=bx*ay-by*ax; const l=Math.sqrt(nx*nx+ny*ny+nz*nz)||1; nx=Math.round(nx/l*127); ny=Math.round(ny/l*127); nz=Math.round(nz/l*127); if(this.rata&&ny<-125) continue; for(let j=0;j<3;j++){ const q=(k+j)*4; n[q]=nx; n[q+1]=ny; n[q+2]=nz; } }
      else { if(this.rata&&N[i+1]<-.985&&N[i+4]<-.985&&N[i+7]<-.985) continue; for(let j=0;j<3;j++){ const q=(k+j)*4; n[q]=Math.round(N[i+j*3]*127); n[q+1]=Math.round(N[i+j*3+1]*127); n[q+2]=Math.round(N[i+j*3+2]*127); } }
      for(let j=0;j<3;j++){ const q=(k+j)*4, u=(k+j)*2; cc[q]=c0; cc[q+1]=c1; cc[q+2]=c2; m[u]=mat; m[u+1]=part; } k+=3; }
    this.k=k; return this;
  }
  add(g,color,mat=0,part=1,fn){ g=g.index?g.toNonIndexed():g; return this._isi(g.attributes.position.array,g.attributes.normal.array,color,mat,part,fn,0,0,0,1,1,1); }
  box(x,y,z,w,h,d,color,mat=0,part=1,fn){ return this._isi(UB[0],UB[1],color,mat,part,fn,x,y,z,w,h,d); }
  build(){
    const g=new T.BufferGeometry(), k=this.k; g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,k*3),3)); g.setAttribute('normal',new T.BufferAttribute(this.n.slice(0,k*4),4,true)); g.setAttribute('aCol',new T.BufferAttribute(this.c.slice(0,k*4),4,true)); g.setAttribute('aMP',new T.BufferAttribute(this.m.slice(0,k*2),2));
    g.computeBoundingSphere(); return g;
  }
}
const shape=(pts,holes=[])=>{ const v=a=>a.map(p=>new T.Vector2(p[0],p[1])); const s=new T.Shape(v(pts)); holes.forEach(h=>s.holes.push(new T.Path(v(h)))); return s; };
function ext(pts,z0,z1,holes,bevel=0){
  const g=new T.ExtrudeGeometry(shape(pts,holes),{depth:z1-z0-2*bevel,bevelEnabled:bevel>0,bevelSize:bevel,bevelThickness:bevel,bevelOffset:-bevel,bevelSegments:2,curveSegments:1});
  g.translate(0,0,z0+bevel); return g;
}
export const WR=.33;
const HW=.82, BELT=.84;

// top: garis bumbung dari belakang ke depan; win: tingkap sisi; sep: tiang tingkap
export const TYPES={
  hatch:{name:'Lincah 3P',desc:'Hatchback 3 pintu, ringan dan nakal',price:0,rear:-1.93,front:1.95,ax:[-1.2,1.25],
    deck:[[-1.9,.84]],top:[[-1.9,.82],[-1.6,1.22],[-1.5,1.27],[.0,1.29],[.14,1.26],[.86,.82]],
    win:[[[-1.68,.88],[-1.45,1.19],[.03,1.21],[.62,.88]]],sep:[-.42],doors:[-.5,.78],handle:[-.3],spoil:'roof',seat:'#a8232b'},
  sedan:{name:'Santai 4P',desc:'Sedan 4 pintu, kemas untuk keluarga',price:800,rear:-2.15,front:2.1,ax:[-1.32,1.38],
    deck:[[-2.12,.83],[-1.4,.86]],top:[[-1.5,.82],[-.98,1.23],[-.86,1.27],[.12,1.29],[.26,1.26],[.98,.82]],
    win:[[[-1.12,.88],[-.8,1.19],[.15,1.21],[.74,.88]]],sep:[-.86,-.22],doors:[-.98,-.2,.9],handle:[-.78,0],spoil:'wing',seat:'#26418f'},
  wagon:{name:'Angkut 5P',desc:'Wagon 5 pintu, muat semua barang',price:1600,rear:-2.15,front:2.1,ax:[-1.3,1.38],
    deck:[[-2.12,.84]],top:[[-2.12,.82],[-1.8,1.32],[-1.7,1.37],[.05,1.36],[.2,1.32],[.98,.82]],
    win:[[[-1.92,.9],[-1.66,1.28],[-1.2,1.28],[-1.3,.9]],[[-1.16,.88],[-1.06,1.28],[.08,1.27],[.74,.88]]],sep:[-.86,-.22],doors:[-1.02,-.2,.9],handle:[-.82,0],spoil:'roof',seat:'#a8232b'},
  coupe:{name:'Kilat 2P',desc:'Coupe rendah dan pantas',price:4000,rear:-1.92,front:1.98,ax:[-1.18,1.28],
    deck:[[-1.9,.86]],top:[[-1.86,.82],[-1.3,1.05],[-.7,1.2],[-.45,1.23],[-.08,1.22],[.06,1.19],[.86,.82]],
    win:[[[-1.38,.89],[-.72,1.12],[-.45,1.155],[-.05,1.145],[.6,.88]]],sep:[-.5],doors:[-.52,.76],handle:[-.32],spoil:'duck',seat:'#26418f'},
  // tp = condong kabin, lift = tinggi badan, ws = saiz roda, extra = perincian tambahan
  cili:{dp:0,name:'Cili Padi',desc:'Kecil, comel, tapi pedas',price:400,rear:-1.64,front:1.62,ax:[-1.04,1.03],tp:.15,
    deck:[[-1.61,.84]],nose:[[1.12,.8],[1.47,.72],[1.57,.56]],top:[[-1.61,.82],[-1.52,1.37],[-1.42,1.43],[.34,1.43],[.48,1.39],[.98,.82]],
    win:[[[-1.44,.9],[-1.38,1.34],[-.72,1.35],[-.72,.9]],[[-.64,.9],[-.64,1.35],[.36,1.35],[.76,.9]]],sep:[-.2],doors:[-.7,.86],handle:[-.5],spoil:'roof',seat:'#e8b431',extra:b=>{
      b.box(-.55,1.45,0,1.5,.035,1.16,'#f4efe2',0,31); for(const s of[-1,1]) b.box(-.55,1.52,s*.48,1.2,.03,.03,'#cfd3da',0,32); for(const x of[-1,-.55,-.1]) b.box(x,1.52,0,.03,.03,.96,'#cfd3da',0,32);
      b.box(-.72,1.63,.05,.5,.19,.62,'#9a5a35',0,33); b.box(-.72,1.63,.05,.06,.2,.64,'#e9c98c',0,34); b.box(-.22,1.6,-.12,.34,.13,.42,'#3f7f86',0,33); }},
  pikap:{name:'Kerbau',desc:'Pikap kuat, bawa apa sahaja',price:2800,rear:-2.34,front:2.18,ax:[-1.42,1.4],tp:.13,lift:.09,ws:1.1,
    deck:[[-2.31,.93],[-.74,.93]],nose:[[1.2,.87],[1.9,.83],[2.08,.74],[2.13,.56]],cy:.88,top:[[-.76,.82],[-.7,1.42],[-.6,1.48],[.42,1.48],[.55,1.44],[1.1,.82]],
    win:[[[-.6,.93],[-.55,1.39],[.42,1.39],[.84,.93]]],sep:[-.32],doors:[-.66,.98],handle:[-.46],spoil:'none',seat:'#26418f',extra:b=>{
      b.box(-1.52,.94,0,1.4,.02,1.36,'#17161c',0,31); b.box(-1.98,1.09,.1,.6,.3,.7,'#a8743f',0,32); b.box(-1.98,1.12,.1,.62,.05,.72,'#6d4526',0,33); b.box(-1.98,1.2,.1,.08,.1,.73,'#6d4526',0,33);
      const g=new T.CylinderGeometry(.3,.3,.18,14); g.translate(-1.3,1.04,.12); b.add(g,'#26252d',0,34); const h=new T.CylinderGeometry(.15,.15,.02,12); h.translate(-1.3,1.14,.12); b.add(h,'#0e0d12',0,35);
      for(const s of[-1,1]) b.box(-.88,1.27,s*.52,.06,.66,.06,'#26252d',0,36); b.box(-.88,1.58,0,.07,.06,1.1,'#26252d',0,36); for(const z of[-.36,-.12,.12,.36]) b.box(-.83,1.66,z,.08,.11,.16,'#fff6cf',2,37); }},
  van:{dp:4,name:'Van Kopi',desc:'Jual kopi panas, dan boleh lumba',price:2200,rear:-2.1,front:2.12,ax:[-1.28,1.36],tp:.07,
    deck:[[-2.07,.84]],nose:[[1.9,.82],[2.0,.7],[2.07,.56]],cy:.84,top:[[-2.07,.82],[-2.04,1.7],[-1.95,1.77],[1.12,1.77],[1.3,1.7],[1.8,.82]],
    win:[[[-1.5,1.02],[-1.5,1.46],[.1,1.46],[.1,1.02]],[[.52,.92],[.52,1.6],[1.12,1.6],[1.5,.92]]],sep:[1.0],doors:[.42,1.5],handle:[.56],spoil:'none',roof:1,seat:'#a8232b',extra:b=>{
      for(const s of[-1,1]){ for(let i=0;i<8;i++) b.box(-1.5+i*.23+.0,1.5,s*.9,.23,.05,.34,i%2?'#f4efe2':'#d8302f',0,31,(x,y,z)=>[x,y-(Math.abs(z)-.73)*.42,z]); b.box(-.7,.985,s*.82,1.7,.045,.2,'#c99a5b',0,32); for(const x of[-1.2,-.95,-.3]) b.box(x,1.07,s*.84,.1,.13,.1,'#f4efe2',0,33);
        b.box(-.7,1.24,s*.715,1.5,.42,.012,'#f0c676',2,34); b.box(-.35,1.17,s*.727,.3,.27,.012,'#6d4526',2,35); }
      b.box(-.7,1.96,0,.34,.34,.34,'#f4efe2',0,36); b.box(-.7,2.0,0,.36,.12,.36,'#6d4526',0,37); b.box(-.47,1.98,0,.1,.18,.07,'#f4efe2',0,36); }},
  belalang:{name:'Belalang Turbo',desc:'Hatchback 5 pintu, kecil tapi garang',price:5000,modern:true,dp:12,dr:10,rear:-1.92,front:1.94,ax:[-1.2,1.28],tp:.17,lift:-.025,ws:1.1,wz:.79,
    deck:[[-1.89,.9]],cy:.87,nose:[[.98,.87],[1.64,.815],[1.84,.735],[1.91,.6]],top:[[-1.88,.86],[-1.66,1.3],[-1.5,1.39],[-.1,1.43],[.1,1.38],[.96,.85]],
    win:[[[-1.67,.97],[-1.5,1.26],[-1.24,1.3],[-1.24,.96]],[[-1.12,.95],[-1.12,1.31],[-.42,1.345],[-.42,.94]],[[-.33,.94],[-.33,1.35],[-.1,1.35],[.05,1.31],[.66,.92]]],sep:[],doors:[-1.02,-.375,.86],handle:[-.84,-.2],spoil:'none',roof:1,seat:'#d8302f',custom:belalang},
  rimba:{dp:3,name:'Rimba 4x4',desc:'Redah lumpur, sungai dan jalan raya',price:6000,rear:-1.96,front:1.96,ax:[-1.23,1.28],tp:.07,lift:.16,ws:1.24,
    deck:[[-1.93,.9]],nose:[[.8,.92],[1.76,.9],[1.88,.82],[1.92,.56]],cy:.92,top:[[-1.93,.82],[-1.9,1.5],[-1.83,1.56],[.26,1.56],[.36,1.52],[.62,.82]],
    win:[[[-1.78,.96],[-1.76,1.46],[-1.16,1.46],[-1.16,.96]],[[-1.06,.96],[-1.06,1.46],[.2,1.46],[.42,.96]]],sep:[-.44],doors:[-1.1,-.42,.54],handle:[-.92,-.26],spoil:'none',roof:1,seat:'#c99a5b',extra:b=>{
      const g=new T.CylinderGeometry(.36,.36,.18,14); g.rotateZ(Math.PI/2); g.translate(-2.07,.98,.1); b.add(g,'#1d1c23',0,31); const h=new T.CylinderGeometry(.2,.2,.2,12); h.rotateZ(Math.PI/2); h.translate(-2.08,.98,.1); b.add(h,'#e8e4da',0,32);
      for(const s of[-1,1]) b.box(-.8,1.66,s*.66,1.9,.04,.05,'#1d1c23',0,33); for(let i=0;i<6;i++) b.box(-1.7+i*.36,1.64,0,.05,.04,1.3,'#1d1c23',0,33); b.box(-1.25,1.77,.1,.62,.2,.7,'#5f7a4a',0,34); b.box(-.45,1.74,-.2,.5,.15,.4,'#c23a32',0,35);
      for(const z of[-.45,-.15,.15,.45]) b.box(.18,1.72,z,.09,.13,.2,'#fff6cf',2,36); b.box(.72,1.2,.79,.08,.82,.08,'#1d1c23',0,37); b.box(.72,1.6,.79,.14,.1,.12,'#1d1c23',0,37);
      b.box(1.99,.36,0,.16,.2,1.5,'#26252d',0,38); b.box(2.08,.38,0,.06,.1,.3,'#d8302f',0,39); for(const x of[1.02,1.4]) b.box(x,.915,0,.05,.02,1.2,'#26252d',0,40); }},
  otai:{dp:2,name:'Otai V8',desc:'Klasik lama, hon panjang, enjin garang',price:9000,rear:-2.24,front:2.28,ax:[-1.38,1.5],
    deck:[[-2.2,.86],[-1.6,.87]],nose:[[.82,.87],[2.02,.83],[2.18,.74],[2.23,.56]],cy:.87,top:[[-1.72,.82],[-1.02,1.17],[-.84,1.21],[-.12,1.21],[.0,1.18],[.62,.82]],
    win:[[[-1.12,.89],[-.84,1.12],[-.12,1.13],[.32,.89]]],sep:[-.62],doors:[-.68,.52],handle:[-.5],spoil:'none',seat:'#f4d9b0',extra:b=>{
      b.box(1.25,.905,0,.8,.1,.46,'#fff',1,31); b.box(1.66,.915,0,.03,.075,.38,'#0e0d12',0,32); for(const s of[-1,1]){ b.box(.06,.25,s*.84,1.9,.09,.09,'#c8ccd6',0,33); for(let i=0;i<3;i++) b.box(.95+i*.13,.6,s*.825,.07,.13,.02,'#17161c',0,34); }
      b.box(2.27,.36,0,.09,.11,1.66,'#dfe3ea',0,35); b.box(-2.25,.4,0,.09,.11,1.66,'#dfe3ea',0,35); b.box(-2.05,.89,0,.28,.05,1.4,'#fff',1,36); for(const z of[-.5]) { const g=new T.CylinderGeometry(.05,.05,.24,8); g.rotateZ(Math.PI/2); g.translate(-2.24,.19,z); b.add(g,'#c8ccd6',0,37); } }},
  bara:{name:'Bara 88',desc:'Coupe klasik 80-an, kotak tapi laju',price:7000,dp:0,rear:-2.08,front:2.06,ax:[-1.27,1.36],tp:.2,lift:-.01,ws:1.04,wz:.76,
    deck:[[-2.05,.85],[-1.3,.88]],cy:.85,nose:[[.9,.84],[1.9,.8],[2.0,.77],[2.03,.56]],top:[[-1.44,.82],[-1.02,1.25],[-.9,1.31],[-.02,1.33],[.12,1.3],[.74,.82]],
    win:[[[-1.12,.89],[-.88,1.21],[-.46,1.23],[-.46,.89]],[[-.38,.89],[-.38,1.23],[.0,1.24],[.46,.89]]],sep:[],doors:[-.42,.66],handle:[-.26],spoil:'none',seat:'#c99a5b',custom:bara},
  helang:{name:'Petir R4',desc:'Sedan rali turbo, cengkam semua tayar',price:12000,dp:1,rear:-2.14,front:2.16,ax:[-1.34,1.4],lift:.0,ws:1.12,wz:.8,tp:.24,
    deck:[[-2.1,.87],[-1.45,.89]],cy:.84,nose:[[1.04,.83],[1.74,.77],[2.05,.68],[2.13,.52]],top:[[-1.62,.82],[-1.04,1.17],[-.86,1.24],[.02,1.26],[.2,1.22],[1.04,.8]],
    win:[[[-1.26,.88],[-.92,1.15],[.06,1.18],[.74,.87]]],sep:[-.9,-.26],doors:[-1.0,-.25,.88],handle:[-.82,-.05],spoil:'none',seat:'#ff7a1c',custom:petir},
  volta:{name:'Volta E',desc:'Sedan elektrik, laju tanpa bunyi',price:14000,ev:true,modern:true,dp:1,dr:5,rear:-2.16,front:2.14,ax:[-1.36,1.42],tp:.28,lift:-.045,ws:1.17,wz:.8,
  deck:[[-2.12,.95],[-1.94,.97]],cy:.83,nose:[[1.2,.835],[1.74,.78],[2.0,.7],[2.08,.62]],top:[[-2.04,.9],[-1.36,1.19],[-.84,1.31],[-.22,1.34],[.18,1.28],[1.2,.81]],
  win:[[[-1.52,.96],[-1.2,1.1],[-.86,1.21],[-.47,1.25],[-.47,.93]],[[-.39,.93],[-.39,1.25],[-.12,1.26],[.14,1.21],[.82,.88]]],sep:[],doors:[-1.0,-.43,.9],handle:[-.82,-.24],spoil:'none',seat:'#e9edf2',custom:volta},
  pelanduk:{name:'Pelanduk 70',desc:'Pikap retro kecil, rendah dan lincah',price:15000,dp:9,dr:11,rear:-2.14,front:2.04,ax:[-1.32,1.3],tp:.17,lift:-.05,ws:1.07,wz:.79,
    deck:[[-2.11,.83],[-.64,.83]],cy:.855,nose:[[.96,.85],[1.84,.815],[1.96,.74],[2.0,.56]],top:[[-.68,.82],[-.6,1.28],[-.49,1.34],[.24,1.35],[.37,1.32],[.92,.82]],
    win:[[[-.5,.9],[-.46,1.26],[.24,1.27],[.66,.9]]],sep:[],doors:[-.56,.8],handle:[-.38],spoil:'none',seat:'#c99a5b',custom:pelanduk},
  daulat:{name:'Daulat V12',desc:'Sedan mewah panjang, senyap tapi berkuasa',price:18000,dp:9,dr:9,rear:-2.36,front:2.34,ax:[-1.46,1.52],tp:.22,lift:-.02,ws:1.14,wz:.78,
  deck:[[-2.32,.89],[-1.6,.93]],cy:.9,nose:[[.98,.9],[2.08,.855],[2.26,.78],[2.31,.56]],top:[[-1.8,.87],[-1.18,1.27],[-.94,1.34],[.06,1.36],[.22,1.32],[.96,.87]],
  win:[[[-1.46,.96],[-1.1,1.21],[-.92,1.27],[-.47,1.285],[-.47,.95]],[[-.39,.95],[-.39,1.285],[.05,1.29],[.64,.94]]],sep:[],doors:[-1.02,-.43,.84],handle:[-.84,-.24],spoil:'none',seat:'#f0dfc0',custom:daulat},
  kubik:{name:'Kubik X',desc:'4x4 kotak mini, rendah dan ganas',price:30000,adm:true,dp:5,dr:12,rear:-1.74,front:1.78,ax:[-1.13,1.13],tp:.09,lift:-.01,ws:1.16,wz:.92,
    deck:[[-1.71,.9]],nose:[[.66,.94],[1.58,.91],[1.7,.86],[1.74,.56]],cy:.94,top:[[-1.71,.82],[-1.68,1.47],[-1.6,1.53],[.16,1.55],[.29,1.51],[.6,.84]],
    win:[[[-1.56,.98],[-1.54,1.4],[-.98,1.42],[-.98,.98]],[[-.76,.96],[-.76,1.43],[.12,1.44],[.4,.96]]],sep:[],doors:[-.82,.56],handle:[-.64],spoil:'none',roof:1,seat:'#ef6a1f',custom:kubik},
  mawar:{name:'Mawar GT',desc:'Edisi terhad, comel tapi laju',price:0,ltd:true,modern:true,rear:-1.72,front:1.74,ax:[-1.1,1.13],tp:.25,lift:.0,ws:1.1,wz:.77,
    deck:[[-1.7,.84]],cy:.88,nose:[[.94,.87],[1.3,.84],[1.52,.77],[1.66,.66],[1.71,.52]],top:[[-1.68,.82],[-1.6,1.12],[-1.44,1.31],[-1.16,1.4],[-.5,1.44],[-.04,1.42],[.1,1.375],[.86,.84]],
    win:[[[-1.4,.93],[-1.36,1.12],[-1.22,1.25],[-.96,1.32],[-.62,1.34],[-.62,.91]],[[-.53,.91],[-.53,1.34],[-.12,1.33],[.14,1.25],[.38,1.08],[.55,.91]]],sep:[],doors:[-.58,.74],handle:[-.4],spoil:'none',roof:1,seat:'#ffe3ee',custom:mawar}
};
// kereta admin: hanya pemilik game boleh ambil
TYPES.taring={name:'Harimau W',desc:'Kereta admin, satu sahaja di bandar',price:0,ltd:true,admin:true,dp:16,dr:8,rear:-2.08,front:2.16,ax:[-1.32,1.4],tp:.36,lift:-.03,ws:1.15,wz:.86,
  deck:[[-2.04,.86],[-1.3,.92]],cy:.78,nose:[[1.12,.77],[1.66,.7],[2.02,.58],[2.13,.46]],top:[[-1.86,.86],[-1.1,1.02],[-.5,1.13],[-.2,1.15],[.12,1.14],[.28,1.1],[1.12,.75]],
  win:[[[-.86,.88],[-.52,1.05],[-.16,1.085],[.14,1.07],[.72,.84]]],sep:[],doors:[-.56,.84],handle:[-.4],spoil:'none',seat:'#f2c14e',custom:harimau};
// npc: kereta pelanggan sahaja (servis dan cuci) dan lawan Drag Sabtu. Senja 71 juga dijual (jual:true)
TYPES.senja={name:'Senja 71',desc:'Coupe retro 240 HP, garang di jalan lurus',price:120000,npc:true,jual:true,dp:1,dr:2,rear:-2.08,front:2.12,ax:[-1.26,1.36],tp:.3,lift:-.05,ws:1.08,wz:.82,
  deck:[[-2.04,.8]],cy:.83,nose:[[.78,.82],[1.72,.74],[2.0,.7],[2.1,.6]],top:[[-2.0,.8],[-1.12,1.1],[-.66,1.2],[-.22,1.21],[-.06,1.17],[.72,.8]],
  win:[[[-.56,.88],[-.56,1.11],[-.2,1.12],[.4,.86]],[[-1.16,.9],[-.98,1.0],[-.65,1.1],[-.65,.88]]],sep:[],doors:[-.6,.64],handle:[-.42],spoil:'none',seat:'#b5562f',custom:senja};
TYPES.taufan={name:'Taufan RS',desc:'Coupe rali, tetamu bengkel',price:0,npc:true,dp:3,dr:3,rear:-2.06,front:2.08,ax:[-1.28,1.34],tp:.23,lift:-.01,ws:1.1,wz:.82,
  deck:[[-2.02,.9],[-1.4,.92]],cy:.86,nose:[[.96,.86],[1.62,.81],[1.94,.74],[2.05,.58]],top:[[-1.56,.84],[-1.1,1.2],[-.94,1.27],[-.02,1.3],[.14,1.26],[.94,.83]],
  win:[[[-1.24,.92],[-.98,1.17],[-.58,1.2],[-.58,.91]],[[-.5,.91],[-.5,1.2],[.02,1.22],[.64,.89]]],sep:[],doors:[-.54,.82],handle:[-.36],spoil:'none',seat:'#6a45b8',custom:taufan};
// spesies rare: tak dijual di senarai kereta. Dibina dengan serpihan daripada pelanggan VIP, atau dibeli daripada pemain lain
TYPES.kapsul={name:'Kapsul 60',desc:'Spesies rare, van mini bermuka senyum',price:0,rare:true,modern:true,dp:18,dr:6,rear:-1.52,front:1.54,ax:[-1.0,1.02],tp:.1,lift:-.03,ws:1.14,wz:.8,
  deck:[[-1.49,.88]],cy:.86,nose:[[1.4,.85],[1.49,.74],[1.52,.56]],top:[[-1.48,.84],[-1.4,1.46],[-1.28,1.6],[-1.05,1.66],[.62,1.67],[.86,1.62],[1.04,1.5],[1.4,.86]],
  win:[Array.from({length:12},(_,i)=>[-1.06+Math.cos(i*.5236)*.23,1.24+Math.sin(i*.5236)*.23]),[[-.68,1.0],[-.68,1.46],[-.02,1.48],[-.02,1.0]],[[.1,.98],[.1,1.48],[.7,1.48],[.86,1.4],[1.12,.98]]],sep:[],doors:[-.75,.04],handle:[-.12],spoil:'none',roof:1,seat:'#b5562f',custom:kapsul};
TYPES.halilintar={name:'Halilintar GT',desc:'Spesies rare, hadiah Drag Malam',price:0,rare:true,dp:1,dr:9,rear:-2.08,front:2.1,ax:[-1.27,1.33],tp:.22,lift:-.045,ws:1.13,wz:.83,
  deck:[[-2.04,.93],[-1.52,.94]],cy:.86,nose:[[.96,.86],[1.62,.8],[1.96,.7],[2.07,.54]],top:[[-1.7,.86],[-1.08,1.16],[-.78,1.26],[-.1,1.28],[.12,1.24],[.96,.83]],
  win:[[[-1.2,.93],[-.86,1.15],[-.5,1.18],[-.5,.92]],[[-.42,.92],[-.42,1.18],[.03,1.2],[.68,.88]]],sep:[],doors:[-.46,.84],handle:[-.28],spoil:'none',seat:'#1f6fd0',custom:halilintar};
// Rancak RS: hatch JDM tinggi, hidung pendek. Badan kosong tanpa sayap atau bibir, senang diubah suai
TYPES.rancak={name:'Rancak RS',desc:'Spesies rare, hatch JDM hadiah Drag Malam',price:0,rare:true,modern:true,dp:10,dr:8,rear:-1.84,front:1.84,ax:[-1.2,1.22],tp:.17,lift:-.035,ws:1.12,wz:.79,
  deck:[[-1.82,.9]],cy:.9,nose:[[1.02,.895],[1.42,.85],[1.66,.775],[1.78,.67],[1.81,.52]],top:[[-1.82,.86],[-1.74,1.16],[-1.58,1.39],[-1.32,1.475],[-.4,1.52],[-.1,1.48],[1.0,.88]],
  win:[[[-1.62,1.02],[-1.52,1.3],[-1.2,1.37],[-1.2,1.0]],[[-1.1,.99],[-1.1,1.385],[-.42,1.41],[-.42,.965]],[[-.33,.96],[-.33,1.41],[-.12,1.385],[.36,1.12],[.46,.935]],[[.53,.93],[.5,1.045],[.72,.925]]],sep:[],doors:[-1.02,-.375,.84],handle:[-.84,-.2],spoil:'none',roof:1,seat:'#c8322e',custom:rancak};
// Jebat V8: muscle car dua pintu, hidung tegak dan bonet panjang. Badan kosong tanpa sayap
TYPES.jebat={name:'Jebat V8',desc:'Legendary dari Mesin Kapsul, muscle car V8',price:0,rare:true,lagenda:true,dp:3,dr:1,rear:-2.02,front:2.2,ax:[-1.27,1.42],tp:.24,lift:-.04,ws:1.15,wz:.85,
  deck:[[-1.98,.9],[-1.62,.955]],cy:.91,nose:[[.74,.91],[1.4,.915],[1.9,.9],[2.1,.88],[2.17,.835],[2.18,.5]],top:[[-1.7,.9],[-1.22,1.15],[-.84,1.285],[-.5,1.325],[-.08,1.325],[.08,1.285],[.74,.89]],
  win:[[[-1.14,.985],[-.94,1.12],[-.72,1.205],[-.72,.975]],[[-.62,.975],[-.62,1.23],[-.11,1.24],[.01,1.215],[.45,.945]]],sep:[],doors:[-.66,.6],handle:[-.48],spoil:'none',seat:'#b5562f',custom:jebat};
// Ciken Comel: hadiah khas untuk seorang pemain sahaja (ditentukan oleh pelayan)
TYPES.comel={name:'Ciken Comel',desc:'Satu sahaja di bandar, hadiah istimewa',price:0,rare:true,modern:true,dp:3,dr:2,rear:-1.6,front:1.62,ax:[-1.03,1.07],tp:.15,lift:-.01,ws:1.08,wz:.8,
  deck:[[-1.58,.86]],cy:.9,nose:[[.84,.89],[1.24,.87],[1.46,.8],[1.57,.68],[1.6,.52]],top:[[-1.56,.84],[-1.46,1.25],[-1.34,1.38],[-1.12,1.44],[.12,1.45],[.3,1.4],[.78,.86]],
  win:[[[-1.34,.95],[-1.28,1.22],[-1.16,1.33],[-.66,1.35],[-.66,.94]],[[-.57,.94],[-.57,1.35],[.12,1.35],[.24,1.28],[.52,.94]]],sep:[],doors:[-.62,.7],handle:[-.44],spoil:'none',roof:1,seat:'#ff8a3c',custom:comel};
// Gagak V8: coupe hitam badan kosong. Tiada sayap, kit atau bibir, supaya senang diubah suai
TYPES.gagak={name:'Gagak V8',desc:'Edisi 25 Disember, coupe hitam badan kosong',price:0,rare:true,dp:9,dr:1,rear:-2.02,front:1.88,ax:[-1.26,1.2],tp:.24,lift:-.05,ws:1.14,wz:.84,
  deck:[[-1.98,.84],[-1.72,.9]],cy:.86,nose:[[.84,.86],[1.28,.845],[1.54,.81],[1.7,.75],[1.8,.66],[1.84,.52]],top:[[-1.76,.86],[-1.16,1.14],[-.74,1.27],[-.46,1.31],[-.02,1.31],[.14,1.27],[.84,.84]],
  win:[[[-1.16,.93],[-.86,1.12],[-.6,1.21],[-.6,.92]],[[-.51,.92],[-.51,1.225],[-.04,1.235],[.08,1.21],[.56,.9]]],sep:[],doors:[-.55,.68],handle:[-.38],spoil:'none',seat:'#b9282c',custom:gagak};
TYPES.benua={name:'Rentap 26',desc:'Sedan hibrid 2026, pemburu kereta conti',price:25000,bulat:.32,dp:9,dr:10,drc:'#2b2a33',dbr:'#e2322d',rear:-2.12,front:2.14,ax:[-1.34,1.42],tp:.27,lift:-.045,ws:1.16,wz:.82,
  deck:[[-2.07,.92],[-1.96,.965],[-1.5,.985]],cy:.87,nose:[[1.02,.87],[1.5,.825],[1.76,.765],[1.86,.69]],top:[[-1.66,.95],[-1.2,1.155],[-.8,1.27],[-.3,1.315],[.12,1.275],[1.02,.85]],
  win:[[[-1.33,.975],[-1.12,1.09],[-.98,1.135],[-.98,.965]],[[-.92,.96],[-.92,1.155],[-.7,1.215],[-.32,1.24],[-.32,.94]],[[-.25,.935],[-.25,1.24],[-.08,1.235],[.12,1.2],[.74,.905]]],sep:[],doors:[-1.0,-.28,.82],handle:[],spoil:'none',seat:'#33313c',custom:benua};
// Jentayu: roadster rare tanpa bumbung, badan kosong. Dibina dengan 25 serpihan
TYPES.jentayu={name:'Jentayu',desc:'Spesies rare, roadster V12 tanpa bumbung',price:0,rare:true,open:true,bulat:.36,modern:true,dp:0,dr:10,rear:-2.06,front:2.12,ax:[-1.3,1.36],tp:.2,lift:-.055,ws:1.14,wz:.85,
  deck:[[-2.03,.8],[-1.7,.88],[-1.1,.93],[-.62,.92],[-.58,.6],[.34,.58],[.42,.8]],cy:.8,nose:[[1.2,.79],[1.32,.765],[1.5,.66],[1.72,.5]],np:[[1.32,.805],[1.6,.757],[1.86,.662],[2.06,.55],[2.16,.44]],top:[[-.62,.9],[-.56,1.0],[.3,1.17],[.36,1.17],[.96,.8]],
  win:[],sep:[],doors:[-.6,.74],handle:[-.42],spoil:'none',seat:'#c98a4b',custom:jentayu};
// Ombak 4: kereta pantai terbuka, hanya dijual di cawangan pantai
TYPES.ombak={name:'Ombak 4',desc:'Kereta pantai terbuka, bawa papan luncur',price:90000,pantai:true,open:true,dp:3,dr:3,rear:-1.72,front:1.76,ax:[-1.12,1.16],tp:.1,lift:.1,ws:1.2,wz:.9,
  deck:[[-1.66,.66],[-1.28,.78]],cy:.79,nose:[[.92,.78],[1.3,.7],[1.62,.58]],top:[[-1.0,.8],[-.86,1.34],[.1,1.36],[.62,.8]],
  win:[],sep:[],doors:[],handle:[],spoil:'none',roof:1,seat:'#f6ead0',custom:ombak};
TYPES.ketam={name:'Ketam 4x4',desc:'4x4 kecil tanpa bumbung, paling lincah di pasir',price:120000,pantai:true,open:true,dp:17,dr:0,rear:-1.6,front:1.58,ax:[-1.04,1.06],tp:.06,lift:.15,ws:1.26,wz:.86,
  deck:[[-1.58,.9]],cy:.93,nose:[[.74,.93],[1.36,.91],[1.5,.84],[1.54,.6]],top:[[-1.0,.92],[-.86,1.5],[.2,1.5],[.6,.92]],
  win:[],sep:[],doors:[],handle:[],spoil:'none',roof:1,seat:'#c99a5b',custom:ketam};
TYPES.camar={name:'Camar GT',desc:'Roadster dua tempat duduk, laju di pasir kering',price:200000,pantai:true,open:true,bulat:.2,dp:1,dr:5,rear:-2.0,front:2.06,ax:[-1.26,1.32],tp:.2,lift:-.02,ws:1.14,wz:.84,
  deck:[[-1.94,.84],[-1.5,.9]],cy:.84,nose:[[1.0,.83],[1.5,.77],[1.8,.68],[1.86,.58]],top:[[-.9,.9],[-.66,1.16],[.3,1.18],[.84,.86]],
  win:[],sep:[],doors:[-.52,.7],handle:[-.36],spoil:'none',roof:1,seat:'#b5562f',custom:camar};
TYPES.pari={name:'Pari X',desc:'Crossover coupe tinggi, tahan redah air',price:260000,pantai:true,bulat:.2,modern:true,dp:2,dr:9,rear:-2.04,front:2.04,ax:[-1.3,1.32],tp:.2,lift:.1,ws:1.26,wz:.84,
  deck:[[-1.98,.98],[-1.8,1.02]],cy:.95,nose:[[1.0,.95],[1.5,.9],[1.78,.82],[1.84,.66]],top:[[-1.86,1.0],[-1.3,1.33],[-.62,1.49],[.02,1.5],[.3,1.44],[1.04,.94]],
  win:[[[-1.32,1.02],[-1.1,1.27],[-.6,1.41],[-.48,1.42],[-.48,1.0]],[[-.38,1.0],[-.38,1.425],[.02,1.42],[.26,1.37],[.76,.99]]],sep:[],doors:[-1.02,-.42,.8],handle:[-.86,-.24],spoil:'none',seat:'#d9d4cc',custom:pari};
TYPES.jerung={name:'Jerung V8',desc:'Coupe V8 berotot, turbo paling ganas',price:350000,pantai:true,bulat:.12,dp:16,dr:3,rear:-2.12,front:2.1,ax:[-1.3,1.36],tp:.24,lift:-.01,ws:1.2,wz:.84,
  deck:[[-2.04,.92],[-1.6,.96]],cy:.91,nose:[[.92,.91],[1.6,.87],[1.9,.8],[1.96,.62]],top:[[-1.66,.95],[-1.06,1.2],[-.56,1.3],[-.08,1.31],[.16,1.27],[.86,.91]],
  win:[[[-1.12,.98],[-.94,1.14],[-.5,1.225],[-.4,1.23],[-.4,.96]],[[-.3,.96],[-.3,1.235],[-.04,1.23],[.12,1.2],[.6,.95]]],sep:[],doors:[-.66,.7],handle:[-.5],spoil:'none',seat:'#b9282c',custom:jerung};
// kereta boss: hanya dipandu KrazyMen, tidak dijual dan tidak masuk album
TYPES.krazy={name:'Krazy Drag-Drift',desc:'Kereta boss KrazyMen, separuh drag separuh drift',price:0,rare:true,boss:true,bulat:.34,dp:7,dr:5,drc:'#ff2436',dbr:'#f2b02e',rear:-2.02,front:2.18,ax:[-1.28,1.34],tp:.26,lift:-.05,ws:1.2,wz:.94,
  deck:[[-1.99,.92],[-1.62,.955]],cy:.9,nose:[[.68,.9],[1.4,.87],[1.86,.79],[2.0,.7],[2.04,.5]],top:[[-1.76,.92],[-1.02,1.17],[-.64,1.295],[-.12,1.315],[.08,1.275],[.7,.88]],
  win:[[[-1.14,.985],[-.92,1.115],[-.64,1.215],[-.64,.975]],[[-.55,.975],[-.55,1.23],[-.09,1.24],[.03,1.21],[.44,.945]]],sep:[],doors:[-.6,.58],handle:[-.44],spoil:'none',seat:'#c8191d',custom:krazy};
// lima supercar, hadiah menumbangkan KrazyMen
TYPES.cendera={name:'Cenderawasih',desc:'EPIC, supercar enjin tengah V10',price:0,rare:true,super:true,bulat:.34,dp:5,dr:9,rear:-2.08,front:2.12,ax:[-1.3,1.36],tp:.34,lift:-.06,ws:1.16,wz:.86,
  deck:[[-2.05,.83],[-1.5,.88]],cy:.76,nose:[[1.14,.755],[1.5,.7],[1.74,.61],[1.8,.54]],top:[[-1.62,.84],[-.86,1.07],[-.4,1.15],[.0,1.155],[.2,1.12],[1.16,.75]],
  win:[[[-.52,.88],[-.46,1.05],[-.02,1.09],[.17,1.06],[.78,.83]]],sep:[],doors:[-.52,.72],handle:[],spoil:'none',seat:'#33313c',custom:cendera};
TYPES.tedung={name:'Tedung V12',desc:'EPIC, supercar V12 bersegi tajam',price:0,rare:true,super:true,bulat:.3,dp:12,dr:10,drc:'#2b2a33',dbr:'#f2b02e',rear:-2.1,front:2.2,ax:[-1.3,1.4],tp:.4,lift:-.065,ws:1.18,wz:.87,
  deck:[[-2.08,.8],[-1.9,.9]],cy:.72,nose:[[1.36,.71],[1.7,.62],[1.86,.55]],top:[[-1.9,.86],[-.9,1.07],[-.3,1.13],[.0,1.13],[1.36,.7]],
  win:[[[-.6,.88],[-.42,1.04],[-.04,1.06],[.12,1.02],[.74,.82],[.2,.82]]],sep:[],doors:[-.56,.78],handle:[],spoil:'none',seat:'#d9a62e',custom:tedung};
TYPES.geroda={name:'Geroda H16',desc:'EPIC, hypercar enjin 16 silinder',price:0,rare:true,super:true,bulat:.36,dp:22,dr:9,drc:'#d9a62e',dbr:'#e2322d',rear:-2.2,front:2.2,ax:[-1.34,1.42],tp:.46,lift:-.065,ws:1.2,wz:.9,
  deck:[[-2.16,.82],[-1.7,.88]],cy:.76,nose:[[1.2,.755],[1.56,.7],[1.8,.61],[1.86,.55]],top:[[-1.5,.86],[-.9,1.06],[-.44,1.16],[-.04,1.17],[.18,1.13],[1.2,.75]],
  win:[[[-.72,.88],[-.5,1.04],[-.06,1.1],[.16,1.07],[.82,.83]]],sep:[],doors:[-.56,.76],handle:[],spoil:'none',seat:'#b9282c',custom:geroda};
TYPES.lipan={name:'Lipan E',desc:'EPIC, hypercar elektrik ekor panjang',price:0,rare:true,super:true,ev:true,bulat:.4,dp:1,dr:7,rear:-2.34,front:2.16,ax:[-1.34,1.4],tp:.42,lift:-.065,ws:1.18,wz:.87,
  deck:[[-2.3,.74],[-1.9,.84]],cy:.73,nose:[[1.3,.72],[1.6,.65],[1.72,.57]],top:[[-2.2,.76],[-1.2,1.02],[-.6,1.13],[-.1,1.15],[.16,1.11],[1.3,.71]],
  win:[[[-.86,.88],[-.6,1.02],[-.1,1.08],[.14,1.05],[.86,.81]]],sep:[],doors:[-.7,.86],handle:[],spoil:'none',seat:'#2a7be8',custom:lipan};
TYPES.naga={name:'Naga GT1',desc:'EPIC, kereta litar untuk jalan raya',price:0,rare:true,super:true,bulat:.34,dp:0,dr:9,drc:'#d9a62e',rear:-2.2,front:2.24,ax:[-1.34,1.42],tp:.36,lift:-.07,ws:1.2,wz:.9,
  deck:[[-2.16,.84],[-1.6,.87]],cy:.74,nose:[[1.1,.74],[1.5,.71],[1.8,.63],[1.9,.52]],top:[[-1.5,.86],[-.84,1.1],[-.36,1.19],[.0,1.19],[.2,1.15],[1.1,.73]],
  win:[[[-.46,.87],[-.42,1.08],[-.04,1.115],[.17,1.08],[.72,.82]]],sep:[],doors:[-.5,.72],handle:[],spoil:'none',seat:'#33313c',custom:naga};
// Harimau X: hypercar pendek berbahu besar. Tema tiga cakaran pada lampu, insang sisi dan belakang. Badan kosong tanpa sayap
TYPES.harimau={name:'Harimau X',desc:'LEGENDARY, hypercar tiga cakaran, dibina dengan serpihan',price:0,rare:true,super:true,lagenda:true,bulat:.52,dp:1,dr:9,df:11,drc:'#2b2a33',dbr:'#f2b02e',rear:-2.36,front:2.44,ax:[-1.36,1.4],tp:.5,lift:-.065,ws:1.2,wz:.9,
  deck:[[-2.32,.8],[-1.9,.88]],cy:.73,nose:[[1.2,.725],[1.56,.68],[1.8,.58],[1.86,.5]],top:[[-2.0,.86],[-1.3,.98],[-.7,1.1],[-.16,1.14],[.1,1.105],[1.2,.72]],
  win:[[[-.62,.86],[-.52,1.02],[-.12,1.07],[.08,1.04],[.8,.8]]],sep:[],doors:[-.56,.76],handle:[],spoil:'none',seat:'#f2b02e',custom:harimauX};
// Panglima GT: hidung panjang, muka tegak, kabin pendek dua tempat duduk. Badan kosong tanpa sayap
TYPES.panglima={name:'Panglima GT',desc:'Spesies rare, GT V8 hadiah Drag Malam',price:0,rare:true,bulat:.3,dp:5,dr:9,drc:'#2b2a33',dbr:'#f2b02e',rear:-2.06,front:2.3,ax:[-1.28,1.48],tp:.34,lift:-.06,ws:1.17,wz:.87,
  deck:[[-2.02,.86],[-1.72,.905]],cy:.865,nose:[[1.0,.855],[1.5,.815],[1.88,.755],[1.99,.7]],top:[[-1.74,.89],[-1.24,1.085],[-.88,1.2],[-.52,1.24],[-.2,1.23],[-.02,1.19],[.52,.86]],
  win:[[[-1.1,.94],[-.86,1.12],[-.52,1.175],[-.2,1.165],[-.08,1.135],[.27,.925]]],sep:[],doors:[-.6,.5],handle:[],spoil:'none',seat:'#c4502a',custom:panglima};
TYPES.kenanga={name:'Kenanga',desc:'Wagon V12 dua pintu, raja mekap',price:80000,npc:true,jual:true,mekap:true,bulat:.3,dp:13,dr:9,rear:-2.14,front:2.26,ax:[-1.34,1.46],tp:.36,lift:-.03,ws:1.17,wz:.88,
  deck:[[-2.1,.84],[-2.08,.86]],cy:.85,nose:[[1.0,.84],[1.45,.805],[1.8,.745],[1.92,.7]],top:[[-2.1,.86],[-1.84,1.075],[-1.45,1.165],[-.8,1.215],[-.3,1.21],[-.06,1.17],[.56,.85]],
  win:[[[-1.7,.945],[-1.52,1.06],[-1.2,1.115],[-.8,1.15],[-.32,1.145],[-.14,1.11],[.27,.925]]],sep:[],doors:[-.72,.6],handle:[],spoil:'none',seat:'#c9a27a',custom:kenanga};
TYPES.seroja={name:'Auro ST8',desc:'Sedan sport V8 empat pintu, rendah dan lebar',price:60000,npc:true,jual:true,bulat:.28,dp:24,dr:3,rear:-2.16,front:2.18,ax:[-1.36,1.44],tp:.34,lift:-.04,ws:1.17,wz:.9,
  deck:[[-2.12,.85],[-1.46,.905]],cy:.88,nose:[[1.05,.87],[1.5,.85],[1.82,.81],[1.94,.775]],top:[[-1.5,.905],[-.92,1.2],[-.7,1.245],[-.4,1.262],[-.05,1.235],[.08,1.2],[.66,.88]],
  win:[[[-1.16,.955],[-.84,1.145],[-.68,1.18],[-.42,1.192],[-.36,1.192],[-.36,.935]],[[-.3,.935],[-.3,1.185],[-.06,1.175],[.06,1.145],[.38,.935]]],sep:[],doors:[-1.02,-.33,.72],handle:[],spoil:'none',seat:'#a8322c',custom:seroja};
TYPES.gerhana={name:'Gerhana',desc:'LEGENDARY terhad, hadiah Raja PRO',price:0,rare:true,super:true,lagenda:true,had:true,bulat:.44,dp:9,dr:14,df:11,drc:'#f2b02e',dbr:'#f2b02e',rear:-2.3,front:2.48,ax:[-1.36,1.42],tp:.46,lift:-.07,ws:1.2,wz:.9,
  deck:[[-2.26,.78],[-1.8,.86]],cy:.72,nose:[[1.24,.71],[1.6,.65],[1.8,.59]],top:[[-2.1,.82],[-1.3,1.0],[-.72,1.105],[-.2,1.14],[.08,1.105],[1.22,.71]],
  win:[[[-.7,.87],[-.52,1.02],[-.16,1.07],[.06,1.04],[.82,.79]]],sep:[],doors:[-.62,.8],handle:[],spoil:'none',seat:'#b5562f',custom:gerhana};
// Pemintas: kereta peronda, hanya muncul dalam babak kejar di depan garaj. polis:true = bukan untuk dibeli atau dilayan
TYPES.polis={name:'Pemintas',desc:'Supercar peronda bandar',price:0,rare:true,polis:true,modern:true,bulat:.32,dp:24,dr:5,rear:-2.18,front:2.3,ax:[-1.34,1.4],tp:.42,lift:-.05,ws:1.17,wz:.88,
  deck:[[-2.14,.82],[-1.7,.9]],cy:.77,nose:[[1.2,.755],[1.6,.69],[1.95,.6]],top:[[-2.0,.86],[-1.3,1.03],[-.74,1.15],[-.3,1.185],[.0,1.16],[1.1,.77]],
  win:[[[-.72,.88],[-.56,1.07],[-.22,1.11],[-.02,1.085],[.74,.83]]],sep:[],doors:[-.5,.84],handle:[],spoil:'none',seat:'#1d3f9c',custom:pemintas};
TYPES.matahari={name:'Matahari',desc:'LEGENDARY terhad, hadiah Fasa 3',price:0,rare:true,super:true,lagenda:true,had:true,bulat:.44,dp:24,dr:9,df:3,drc:'#ffb52e',dbr:'#ff4d1a',rear:-2.38,front:2.42,ax:[-1.42,1.45],tp:.46,lift:-.07,ws:1.2,wz:.9,
  deck:[[-2.32,.8],[-1.85,.87]],cy:.76,nose:[[1.36,.75],[1.62,.71],[2.06,.64]],top:[[-2.1,.84],[-1.35,1.02],[-.72,1.15],[-.15,1.2],[.25,1.15],[1.34,.75]],
  win:[[[-.66,.89],[-.5,1.06],[-.14,1.125],[.2,1.09],[.98,.815]]],sep:[],doors:[-.62,.86],handle:[],spoil:'none',seat:'#ff7a1c',custom:matahari};
// Semut 660: kei truck rekaan sendiri. Kabin tegak atas roda depan, bak rata berdinding, muka jalur gelap dengan dua lampu petak bulat
TYPES.semut={name:'Semut 660',desc:'Kei truck kecil dengan bak belakang, ada set khas sendiri',price:6500,modern:true,dp:1,dr:11,rear:-1.72,front:1.52,ax:[-1.04,.98],tp:.12,lift:0,ws:.94,wz:.73,
  deck:[[-1.69,.76],[.29,.76],[.3,.9]],cy:.92,nose:[[1.47,.9],[1.5,.7],[1.51,.52]],top:[[.3,.84],[.33,1.5],[.4,1.6],[.56,1.65],[1.06,1.64],[1.2,1.58],[1.45,.9]],
  win:[[[.44,1.0],[.44,1.5],[1.09,1.5],[1.3,.97]]],sep:[.47],doors:[.38,1.3],handle:[.5],spoil:'none',seat:'#3d5a73',custom:semut};
function semut(b,R,F,taper){
  const blk='#17161c', gry='#45434f', stl='#cfd4dd', S=[-1,1], bx=(R+.3)/2-.0, L=.3-R;
  // muka: jalur gelap, lampu petak, gril tiga bilah, bampar kelabu
  b.box(F-.0,.7,0,.05,.2,1.6,blk,0,18); for(const y of[.655,.7,.745]) b.box(F+.028,y,0,.012,.016,.74,gry,0,19); b.box(F+.034,.7,0,.012,.07,.15,'#e2433f',0,20);
  for(const s of S){ b.box(F+.03,.7,s*.57,.03,.19,.3,stl,0,21); b.box(F+.05,.7,s*.57,.02,.15,.25,'#fff6d6',2,16); b.box(F+.062,.7,s*.57,.006,.15,.016,gry,0,22); b.box(F+.02,.7,s*.765,.05,.15,.07,'#ff9a2a',2,17); b.box(F+.04,.4,s*.56,.03,.07,.16,'#ffe9a8',2,17); }
  b.box(F+.0,.4,0,.09,.2,1.62,gry,0,45); b.box(F+.05,.4,0,.012,.12,.8,blk,0,46); b.box(F+.06,.4,0,.012,.09,.36,'#f4f1e6',0,24); b.box(F-.04,.25,0,.1,.08,1.5,blk,0,47);
  // pengelap dan garis panel bawah cermin
  for(const z of[-.3,.24]) b.box(F-.055,.97,z,.02,.02,.42,blk,0,25,(x,y,q)=>[x-(q-z)*.0-.02*((q-z)/.42+.5),y+(q-z)*.18+.03,q]); b.box(F-.02,.86,0,.03,.03,1.3,'#dcdfe6',0,26);
  // dinding belakang kabin dan tingkap kecil
  b.box(.3,1.08,0,.05,.5,1.4,'#fff',1,27,taper); b.box(.268,1.36,0,.02,.26,1.0,'#0b0c12',3,28,taper); b.box(.285,1.57,0,.05,.1,1.36,'#fff',1,27,taper);
  // lantai bak bergelombang, dinding sisi dengan rusuk dan selak
  b.box(bx,.775,0,L-.04,.02,1.52,'#5a5966',0,38); for(let i=-4;i<5;i++) b.box(bx,.79,i*.155,L-.1,.014,.07,'#6d6b7a',0,39);
  for(const s of S){
    b.box(bx,.92,s*.8,L,.3,.045,'#fff',1,40); b.box(bx,1.075,s*.8,L+.02,.03,.075,stl,0,41); for(let i=0;i<5;i++) b.box(R+.16+i*(L-.3)/4,.915,s*.828,.05,.24,.022,'#fff',1,42+(i&1)); for(const x of[R+.06,.22]) b.box(x,1.02,s*.835,.07,.05,.03,blk,0,44); b.box(bx,.772,s*.825,L,.03,.03,blk,0,44);
    // bawah bak: rangka terdedah, tangki dan kotak alat
    b.box(-.06,.46,s*.822,.94,.5,.012,'#0d0d12',0,30); b.box(-.06,.63,s*.829,.98,.07,.014,gry,0,31); if(s>0){ const g=new T.CylinderGeometry(.13,.13,.5,14); g.rotateZ(Math.PI/2); g.translate(-.02,.4,.78); b.add(g,stl,0,32); for(const x of[-.16,.12]) b.box(x,.4,.785,.03,.275,.275,gry,0,33); } else { b.box(0,.42,-.79,.46,.24,.1,'#8b94a5',0,32); b.box(0,.45,-.845,.08,.05,.015,blk,0,33); }
    // sepatbor belakang dan lampu ekor
    b.box(R+.12,.36,s*.7,.02,.24,.24,blk,0,34); b.box(R-.01,.56,s*.62,.05,.13,.36,blk,0,23); b.box(R-.04,.56,s*.7,.02,.1,.12,'#ff9a2a',2,17); b.box(R-.04,.56,s*.55,.02,.1,.16,'#e0242a',2,16);
  }
  b.box(R+.02,.92,0,.045,.3,1.6,'#fff',1,40); b.box(R+.01,1.075,0,.075,.03,1.66,stl,0,41); for(const z of[-.5,0,.5]) b.box(R-.012,.915,z,.02,.24,.05,'#fff',1,42); b.box(R-.02,.56,0,.03,.12,.42,'#f4f1e6',0,24); b.box(R+.03,.4,0,.07,.08,1.44,gry,0,45); tube(b,R+.0,.27,.45,.05,.22,stl);
  { const r=TYPES.semut.top.slice(1,-1); b.add(ext([...r.map(([x,y])=>[x,y+.009]),...r.slice().reverse().map(([x,y])=>[x,y-.03])],-.768,.768),'#fff',1,13,taper); }
  // palang kepala di belakang kabin
  for(const s of S) b.box(.2,1.3,s*.68,.05,.46,.05,gry,0,43); for(const y of[1.3,1.52]) b.box(.2,y,0,.045,.045,1.4,gry,0,43);
}
// ---- badan lengkung: satu permukaan licin dari ekor ke hidung, fender menyatu dengan badan
const pch=L=>{ const n=L.length, h=[],d=[],m=[]; for(let i=0;i<n-1;i++){ h[i]=L[i+1][0]-L[i][0]; d[i]=(L[i+1][1]-L[i][1])/h[i]; } m[0]=d[0]; m[n-1]=d[n-2]; for(let i=1;i<n-1;i++) m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]); return x=>{ if(x<=L[0][0]) return L[0][1]; if(x>=L[n-1][0]) return L[n-1][1]; let i=0; while(x>L[i+1][0]) i++; const s=(x-L[i][0])/h[i], q=s*s, r=q*s; return (2*r-3*q+1)*L[i][1]+(r-2*q+s)*h[i]*m[i]+(3*q-2*r)*L[i+1][1]+(r-q)*h[i]*m[i+1]; }; };
// garis licin melalui titik; titik ketiga = 1 kekal sebagai bucu
const lik=(P,k=5,tutup=true)=>{ const n=P.length, o=[], g=i=>P[tutup?(i+n)%n:Math.max(0,Math.min(n-1,i))]; for(let i=0;i<(tutup?n:n-1);i++){ const a=g(i-1),p=g(i),q=g(i+1),c=g(i+2), m0=p[2]?[0,0]:[(q[0]-a[0])/2,(q[1]-a[1])/2], m1=q[2]?[0,0]:[(c[0]-p[0])/2,(c[1]-p[1])/2]; if(p[2]&&q[2]){ o.push([p[0],p[1]]); continue; } for(let j=0;j<k;j++){ const s=j/k,s2=s*s,s3=s2*s,h=[2*s3-3*s2+1,s3-2*s2+s,3*s2-2*s3,s3-s2]; o.push([0,1].map(e=>h[0]*p[e]+h[1]*m0[e]*(p[2]?0:1)+h[2]*q[e]+h[3]*m1[e]*(q[2]?0:1))); } } if(!tutup) o.push([P[n-1][0],P[n-1][1]]); return o; };
const jaring=(b,G,c,m,p,balik,pilih)=>{ const R=G.length, C=G[0].length, v=[], ix=[]; for(const r of G) for(const q of r) v.push(...q); for(let i=0;i<R-1;i++) for(let j=0;j<C-1;j++){ if(pilih&&!pilih(i,j)) continue; const a=i*C+j,e=a+1,d=a+C,f=d+1; balik?ix.push(a,e,d,e,f,d):ix.push(a,d,e,e,d,f); } const g=new T.BufferGeometry(); g.setAttribute('position',new T.Float32BufferAttribute(v,3)); g.setIndex(ix); g.computeVertexNormals(); b.add(g,c,m,p); };
const stp=(a,b,x)=>{ const t=Math.max(0,Math.min(1,(x-a)/(b-a))); return t*t*(3-2*t); };
function loft(b,t,c){
  const R=t.rear, F=t.front, S=[-1,1], W=pch(c.W), YC=pch(c.yc), YT=pch(c.yt), SH=pch(c.sh), yb=c.yb||.17, ra=c.ra||.4, cy=c.cy||.365, blk='#141319', f0=t.ax[1]+ra+.03, r0=t.ax[0]-ra-.03, PF=pch(c.pf), PR=pch(c.pr), ef=c.ef||2.3, er=c.er||2.6;
  const bg=x=>{ let g=0; t.ax.forEach((a,i)=>{ const q=Math.abs(x-a)/(c.bl||.66); if(q<1) g=Math.max(g,c.bg[i]*Math.pow(Math.cos(q*Math.PI/2),1.3)); }); return g; };
  const yA=x=>{ for(const a of t.ax){ const d=Math.abs(x-a); if(d<ra-.0005) return cy+Math.sqrt(ra*ra-d*d); } return yb; };
  const geser=(x,y,z)=>{ const a=Math.abs(z)/.8; if(x>f0){ const k=stp(f0,F,x), l=(x-f0)/(F-f0); return [x+l*(PF(y)-c.kf*Math.pow(a,ef)),y,z]; } if(x<r0){ const l=(r0-x)/(r0-R); return [x+l*(PR(y)+c.kr*Math.pow(a,er)),y,z]; } return [x,y,z]; };
  const mx2=(a,q,k)=>{ const h=Math.max(0,k-Math.abs(a-q))/k; return Math.max(a,q)+h*h*k/4; }, shy=x=>{ let y=SH(x); for(const a of t.ax){ const d=Math.abs(x-a), e=ra+.04; if(d<e) y=mx2(y,cy+Math.sqrt(e*e-d*d)+.01,.09); } return y; };
  const NS=6, tepi=(x,s)=>{ const w=W(x), g=bg(x), y0=yA(x), y1=shy(x), v=s/NS, y=y0+(y1-y0)*v, h=(y-yb)/(y1-yb); return [w+g*(1-.12*h)-.045*Math.pow(1-h,3)+.012*Math.sin(h*Math.PI)-(c.cekung||0)*Math.sin(Math.min(1,h/.8)*Math.PI)*(1-Math.min(1,g/.05)),y]; };
  const atasT=(x)=>{ const w=W(x), g=bg(x), y1=shy(x), [z4]=tepi(x,NS), yt=mx2(YT(x)+g*.35,y1+.03,.05), yc=YC(x); return [[z4,y1],[z4-.02,y1+(yt-y1)*.45],[z4-.055,y1+(yt-y1)*.82],[z4-.11,yt],[z4-.2,yt+(yc-yt)*.2],[w*.56,yt+(yc-yt)*.55],[w*.28,yt+(yc-yt)*.86],[0,yc]]; };
  const X=[]; { const tb=(a,e,n)=>{ for(let i=0;i<=n;i++) X.push(a+(e-a)*i/n); }; tb(R,r0,6); for(const [i,a] of t.ax.entries()){ X.push(a-ra-.0004); for(let k=0;k<=12;k++) X.push(a-Math.cos(k/12*Math.PI)*(ra-.001)); X.push(a+ra+.0004); if(!i) tb(t.ax[0]+ra+.03,t.ax[1]-ra-.03,10); } tb(f0,F,7); }
  for(const s of S){ jaring(b,X.map(x=>Array.from({length:NS+1},(_,i)=>{ const [z,y]=tepi(x,i); return geser(x,y,s*z); })),'#fff',1,10,s<0); jaring(b,X.map(x=>atasT(x).map(([z,y])=>geser(x,y,s*z))),'#fff',1,c.pt||10,s<0);
    // dinding dalam fender
    for(const a of t.ax) jaring(b,Array.from({length:13},(_,k)=>{ const x=a-Math.cos(k/12*Math.PI)*(ra-.001), [z,y]=tepi(x,0); return [[x,y,s*z],[x,y,s*(c.dlm||.5)]]; }),'#0b0b10',0,9,s<0); }
  if(c.bawah){ const Q=[...X]; for(let x=R;x<=F;x+=.05) if(!t.ax.some(a=>Math.abs(x-a)<ra+.01)) Q.push(x); Q.sort((a,q)=>a-q); const lap=(u0,u1,o,cl,p)=>{ const zt=(x,y)=>{ let q=tepi(x,0); for(let i=1;i<=NS;i++){ const w=tepi(x,i); if(y<=w[1]) return q[0]+(w[0]-q[0])*Math.max(0,(y-q[1])/Math.max(.001,w[1]-q[1])); q=w; } return q[0]; }; for(const s of S) jaring(b,Q.map(x=>{ const y0=yA(x), e=Math.max(y0,c.bawah(x)+u1), a=u0===null?y0:Math.max(y0,c.bawah(x)+u0); return [0,.25,.5,.75,1].map(k=>{ const y=a+(e-a)*k; return geser(x,y,s*(zt(x,y)+o)); }); }),cl,0,p,s<0); }; lap(null,0,c.lapO||.006,c.gelap,51); lap(-.004,.022,(c.lapO||.006)+.003,c.buih,52); }
  const tutup=(x,p,bal)=>{ const L=[...Array.from({length:NS+1},(_,i)=>tepi(x,i)),...atasT(x).slice(1)]; jaring(b,L.map(([z,y])=>Array.from({length:13},(_,j)=>geser(x,y,(j/6-1)*z))),'#fff',1,p,bal); };
  tutup(F,46,false); tutup(R,47,true);
  b.box((R+F)/2,.4-(.4-(c.tt||.4))/2,0,F-R-.7,c.tt||.4,1.0,'#08080b',0,9); b.box((t.ax[0]+t.ax[1])/2,.17,0,t.ax[1]-t.ax[0]-.86,.09,1.5,blk,0,11);
  const fx=(z,y)=>F+PF(y)-c.kf*Math.pow(Math.abs(z)/.8,ef), rx=(z,y)=>R+PR(y)+c.kr*Math.pow(Math.abs(z)/.8,er), zs=(x,y)=>{ let p=tepi(x,0); for(let i=1;i<=NS;i++){ const q=tepi(x,i); if(y<=q[1]) return p[0]+(q[0]-p[0])*Math.max(0,(y-p[1])/Math.max(.001,q[1]-p[1])); p=q; } return p[0]; };
  // bentuk pada muka depan (z,y), jalur melintang, bentuk pada sisi (x,y)
  const muka=(P,o,cl,m,p,d=.05)=>{ for(const s of S) b.add(ext(s>0?P:P.slice().reverse(),0,1),cl,m,p,(u,v,q)=>[fx(u,v)+o-(s>0?q:1-q)*d,v,s*u]); }, blkg=(P,o,cl,m,p,d=.05)=>{ for(const s of S) b.add(ext(s<0?P:P.slice().reverse(),0,1),cl,m,p,(u,v,q)=>[rx(u,v)-o+(s>0?1-q:q)*d,v,s*u]); };
  const lintang=(fn,w,y0,y1,o,cl,m,p,n=12)=>{ const a=typeof y0==='function'?y0:()=>y0, e=typeof y1==='function'?y1:()=>y1, tp=e(0)-a(0), G=Array.from({length:n+1},(_,i)=>{ const z=-w+2*w*i/n, k=Math.abs(z), A=a(k), E=e(k), q=fn===fx?1:-1; return [[fn(z,A)-q*.06,A,z],...(tp<.05?[0,1]:[0,.33,.67,1]).map(u=>{ const y=A+(E-A)*u; return [fn(z,y)+q*o,y,z]; }),[fn(z,E)-q*.06,E,z]]; }); const E0=G[0].length; for(const [k,l] of[[0,2],[1,E0-1],[E0-2,E0]]) jaring(b,G.map(r=>r.slice(k,l)),cl,m,p,fn===fx); };
  const sisi=(P,o,cl,m,p,tb=.03)=>{ for(const s of S) b.add(ext(P,s>0?0:-1,s>0?1:0),cl,m,p,(x,y,q)=>[x,y,s*(zs(x,y)-tb+Math.abs(q)*(tb+o))]); }, garis=(L,w,o,cl,m,p)=>{ for(let i=0;i<L.length-1;i++){ const [a,q]=L[i],[e,r]=L[i+1], l=Math.hypot(e-a,r-q)||1, nx=-(r-q)/l*w/2, ny=(e-a)/l*w/2; sisi([[a+nx,q+ny],[a-nx,q-ny],[e-nx,r-ny],[e+nx,r+ny]],o,cl,m,p); } };
  t._L={ya:(x,z)=>{ const A=atasT(x); z=Math.abs(z); for(let i=A.length-1;i>0;i--) if(z<=A[i-1][0]) return A[i][1]+(A[i-1][1]-A[i][1])*(z-A[i][0])/Math.max(.001,A[i-1][0]-A[i][0]); return A[0][1]; },zm:x=>atasT(x)[3][0],zs,geser,ra,cy,luar:(x,y)=>{ const A=atasT(x); if(y<=A[0][1]) return [zs(x,y),y]; for(let i=1;i<4;i++) if(y<=A[i][1]) return [A[i-1][0]+(A[i][0]-A[i-1][0])*(y-A[i-1][1])/Math.max(.001,A[i][1]-A[i-1][1]),y]; return [A[3][0],A[3][1]+.004]; }};
  return {S,R,F,fx,rx,zs,YC,YT,shy,W,muka,blkg,lintang,sisi,garis,geser,atasT,blk}; }
// kabin lengkung: garis bumbung licin, cermin depan dan belakang membulat, tiang nipis
function kabin(b,t,c){
  const S=[-1,1], bl=c.belt||.86, z0=c.z0||.73, top=lik(c.top,4,false), xm=c.xm, tp=c.tp||.34, zc=y=>z0-tp*Math.max(0,y-bl)-.35*Math.pow(Math.max(0,y-bl),2), pj=(x,y,z)=>{ const u=Math.min(1.1,Math.abs(z)/zc(y)), k=x>xm?-c.kf*stp(xm,xm+.5,x):c.kr*stp(xm,xm-.5,x); return [x+k*u*u,y-(c.lengkung||.035)*u*u*u*stp(bl,bl+.3,y),z]; };
  const n=12, ia=top.findIndex(p=>p[0]>=c.kaca[0]), ib=top.findIndex(p=>p[0]>=c.kaca[1]), G=top.map(([x,y])=>Array.from({length:n+1},(_,j)=>pj(x,y,(j/n*2-1)*zc(y)))), tk=(d)=>top.map(([x,y])=>Array.from({length:n+1},(_,j)=>{ const q=pj(x,y,(j/n*2-1)*zc(y)); return [q[0],q[1]+d,q[2]]; }));
  jaring(b,G,c.bumbung||'#fff',c.bumbung?0:1,13,true,(i,j)=>i>=ia&&i<ib||((j<1||j>n-2)&&true)); jaring(b,tk(-.006),'#0d0f17',3,20,true,(i,j)=>i<ia||i>=ib); if(c.bingkai!==0){ jaring(b,tk(.004),'#101018',0,21,true,(i,j)=>(i===ia-1||i===ib)&&j>=1&&j<=n-2); }
  const poli=[...top,[top[top.length-1][0],bl-.06],[top[0][0],bl-.06]], sp=(P,H,a,e,cl,m,p)=>{ for(const s of S) b.add(ext(P,s>0?0:-1,s>0?1:0,H),cl,m,p,(x,y,q)=>{ const z=zc(y)-a+Math.abs(q)*(a+e), r=pj(x,y,zc(y)); return [r[0],r[1],s*z]; }); };
  const win=c.win.map(w=>lik(w,4)); sp(poli,win,.03,0,c.bumbung||'#fff',c.bumbung?0:1,12); sp(poli.map(([x,y])=>[x,y-.004]),[],.05,-.03,'#0d0f17',3,20); if(c.krom){ for(const w of win) for(let i=0;i<w.length;i++){ const p=w[i],q=w[(i+1)%w.length]; if(p[1]>bl+.09&&c.krom===2||p[1]<bl+.13&&c.krom===1&&q[1]<bl+.13) sp([[p[0],p[1]-.011],[q[0],q[1]-.011],[q[0],q[1]+.011],[p[0],p[1]+.011]],[],.01,.006,c.kc||'#cfd4dd',0,37); } }
  for(const s of S){ b.box(c.kerusi,c.ky||.98,s*.4,.13,.24,.3,t.seat,0,22); // spion ramping bertangkai
    const x=c.spion[0], y=c.spion[1], zz=c.spion[2]||.86; b.box(x+.02,y-.05,s*(zz-.08),.05,.035,.16,'#16151c',0,14); const g=ext(lik([[x+.1,y-.02],[x+.06,y+.045],[x-.05,y+.055],[x-.06,y-.04],[x+.05,y-.045]],4),s*zz-.075,s*zz+.075); b.add(g,'#fff',1,15); b.box(x-.062,y+.006,s*zz,.012,.075,.12,'#9fc4d8',0,15); }
  return {zc,pj,sp}; }
const pintu=(L,xs,hd,yb=.24)=>{ for(const x of xs) L.garis(typeof x==='number'?[[x,yb],[x,L.shy(x)-.01]]:x,.014,.008,'#17161c',5,10); for(const [x,y] of hd) L.sisi([[x-.075,y-.018],[x+.075,y-.018],[x+.075,y+.018],[x-.075,y+.018]],.012,'#141319',0,14); };

// Resah S: coupe drift. Lampu bilah berkembar, dagu tajam, lipatan bahu dari pintu ke ekor, lampu ekor bilah panjang
TYPES.kilas={name:'Resah S',desc:'Coupe drift turbo, raja selekoh Turun Gunung',price:350000,npc:true,jual:true,loft:true,bulat:.2,dp:24,dr:5,drc:'#dfe3ea',rear:-2.12,front:2.2,ax:[-1.29,1.34],tp:.3,lift:-.035,ws:1.1,wz:.775,
  deck:[[-2.1,.92],[-1.6,.92]],cy:.865,nose:[[.85,.86],[1.3,.825],[1.75,.755],[2.05,.675],[2.2,.6]],top:[[-1.62,.91],[-1.0,1.19],[-.7,1.235],[-.2,1.24],[.05,1.2],[.88,.86]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#b9282c',custom:kilas};
function kilas(b){ const t=TYPES.kilas, stl='#cfd4dd', bk='#121117';
  const L=loft(b,t,{W:[[-2.12,.76],[-1.9,.8],[-1.2,.82],[-.4,.805],[.5,.81],[1.3,.8],[1.9,.75],[2.2,.7]],yc:[[-2.12,.925],[-1.7,.92],[-1.3,.9],[.5,.88],[.88,.862],[1.3,.83],[1.75,.76],[2.05,.68],[2.2,.61]],yt:[[-2.12,.895],[-1.7,.9],[-1.2,.9],[-.2,.865],[.6,.845],[1.1,.835],[1.45,.815],[1.85,.725],[2.2,.595]],sh:[[-2.12,.79],[-1.3,.79],[-.3,.735],[.6,.72],[1.3,.72],[1.8,.64],[2.2,.53]],bg:[.135,.105],kf:.3,kr:.13,pf:[[.17,-.02],[.24,.02],[.4,.03],[.5,.0],[.6,-.06]],pr:[[.17,.12],[.3,.02],[.48,-.02],[.6,.0],[.88,-.02],[.93,.0]],cekung:.014});
  kabin(b,t,{top:[[-1.66,.9,1],[-1.12,1.135],[-.8,1.215],[-.45,1.245],[-.12,1.235],[.08,1.19],[.92,.845,1]],xm:-.35,kf:.13,kr:.1,kaca:[-.86,.02],kerusi:-.28,spion:[.52,.955,.88],win:[[[-1.16,.925,1],[-1.02,1.03],[-.8,1.1],[-.68,1.12,1],[-.62,.925,1]],[[-.53,.92,1],[-.58,1.135,1],[-.3,1.165],[-.08,1.155],[.1,1.09],[.52,.9,1]]]});
  pintu(L,[[[-.62,.86],[-.64,.62],[-.6,.26],[.52,.24],[.6,.5],[.6,.8]]],[[-.46,.755]]);
  // muka: topeng gelap nipis menyambung dua lampu, corong tengah lebar, corong sisi, dagu
  L.muka(lik([[.3,.525,1],[.52,.545],[.71,.6,1],[.715,.545],[.7,.475,1],[.5,.455],[.33,.475,1]],4),.006,bk,0,24); L.muka([[.36,.512],[.52,.53],[.69,.572],[.69,.553],[.53,.512],[.37,.496]],.016,'#f4f8ff',2,16); for(const q of[.43,.56]) L.muka(lik([[q-.045,.472],[q+.04,.476],[q+.048,.504],[q-.03,.5]],3),.016,'#e2edff',2,16); L.muka([[.65,.48],[.695,.487],[.695,.535],[.655,.52]],.014,'#ff9a2a',2,17);
  L.lintang(L.fx,.47,k=>.215+Math.max(0,k-.36)*.5,k=>.41-Math.max(0,k-.32)*.55,.008,bk,0,18); for(const y of[.27,.315,.36]) L.lintang(L.fx,.36,y,y+.01,.014,'#4a4856',0,19); L.lintang(L.fx,.3,.462,.478,.006,bk,0,20);
  L.muka(lik([[.55,.4,1],[.66,.42],[.7,.4,1],[.69,.25,1],[.6,.225,1]],3),.006,bk,0,21); L.muka([[.595,.345],[.675,.36],[.675,.378],[.59,.362]],.016,'#ffe9b0',2,17); L.lintang(L.fx,.72,.15,.185,.045,bk,0,47);
  // sisi: bahu, skirt, sirip belakang roda depan
  L.garis([[.86,.655],[.3,.672],[-.4,.7],[-.84,.735]],.014,.012,'#fff',1,36); L.sisi([[-.86,.13],[.9,.13],[.9,.19],[.6,.205],[-.6,.21],[-.86,.24]],.035,bk,0,45); L.sisi([[.86,.4],[.72,.42],[.7,.5],[.84,.56]],.004,bk,0,38); L.sisi([[1.79,.56],[1.92,.52],[1.92,.5],[1.79,.535]],.01,'#ff9a2a',2,17);
  // belakang
  L.lintang(L.rx,.71,k=>.63,k=>.79+k*.02,.008,bk,0,18); L.blkg([[.3,.76],[.7,.785],[.7,.65],[.62,.65],[.6,.735],[.3,.72]],.02,'#ff2a36',2,16); L.blkg([[.34,.695],[.57,.71],[.58,.66],[.36,.66]],.018,'#ff9a2a',2,17); b.box(L.rx(0,.7)-.012,.705,0,.02,.1,.36,'#f4f1e6',0,25); L.lintang(L.rx,.68,k=>.16,k=>.3-k*.06,.01,bk,0,58); for(const z of[-.3,-.1,.1,.3]) b.box(L.rx(z,.2)-.02,.215,z,.08,.1,.016,'#45434f',0,59); tube(b.ek,L.rx(.5,.24)+0.020,.24,.5,.085,.22,stl); tube(b.ek,L.rx(.5,.24)+-0.095,.24,.5,.066,.02,'#07070a');
  { const n=16,G=Array.from({length:n+1},(_,i)=>{ const z=-.7+1.4*i/n, x=L.rx(z,.9), y=.92-.03*Math.pow(Math.abs(z)/.7,3); return [[x+.22,y-.005,z],[x+.04,y+.03,z],[x-.045,y+.055,z],[x-.03,y+.02,z],[x+.02,y-.03,z]]; }); jaring(b,G,'#fff',1,42,true); }
}
// Kabus 83: hatch retro gunung. Empat lampu bulat dalam gril nipis, jalur kabus tiga warna, kisi cermin belakang
TYPES.kabus={name:'Kabus 83',desc:'Hatch retro ringan, licik di selekoh gunung',price:180000,npc:true,jual:true,loft:true,bulat:.12,dp:3,dr:0,drc:'#f4e2b8',rear:-1.95,front:2.02,ax:[-1.2,1.24],tp:.2,lift:-.025,ws:1.04,wz:.725,
  dw:'#231f42',deck:[[-1.93,.9],[-1.8,.91]],cy:.865,nose:[[.8,.865],[1.3,.84],[1.75,.8],[2.02,.75]],top:[[-1.84,.9],[-1.3,1.2],[-.9,1.305],[-.2,1.315],[.05,1.27],[.82,.86]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#b5562f',custom:kabus};
function kabus(b){ const t=TYPES.kabus, stl='#d5dae2', bk='#15141a', crm='#f4e2b8', S=[-1,1];
  const L=loft(b,t,{W:[[-1.95,.75],[-1.8,.775],[-1.1,.79],[0,.79],[1.2,.785],[1.8,.765],[2.02,.745]],yc:[[-1.95,.905],[-1.5,.9],[.5,.885],[.82,.868],[1.3,.848],[1.75,.812],[2.02,.77]],yt:[[-1.95,.87],[-1.2,.875],[0,.86],[.8,.845],[1.4,.82],[1.8,.785],[2.02,.745]],sh:[[-1.95,.775],[-1.2,.775],[0,.745],[1.2,.74],[1.8,.725],[2.02,.7]],bg:[.085,.075],bl:.56,ra:.385,cy:.35,kf:.12,kr:.07,ef:3,er:3.5,pf:[[.17,-.04],[.3,.01],[.45,.025],[.6,.0],[.72,-.01],[.76,-.03]],pr:[[.17,.08],[.34,.0],[.54,-.01],[.86,.02],[.91,.05]],gelap:'#231f42',buih:'#f4e2b8',bawah:x=>.47+.075*stp(1.9,-1.9,x)+.045*Math.abs(Math.sin(x*4.1+.5))+.02*Math.abs(Math.sin(x*9.3))});
  kabin(b,t,{top:[[-1.86,.885,1],[-1.62,1.04],[-1.28,1.2],[-.95,1.29],[-.5,1.325],[-.15,1.315],[.04,1.275],[.84,.85,1]],xm:-.4,kf:.09,kr:.07,tp:.3,kaca:[-1.24,-.0],kerusi:-.2,spion:[.5,.95,.85],krom:2,win:[[[-1.5,.93,1],[-1.36,1.05],[-1.05,1.165],[-.74,1.205,1],[-.66,.925,1]],[[-.57,.92,1],[-.62,1.215,1],[-.3,1.24],[-.12,1.23],[.02,1.18],[.48,.905,1]]]});
  pintu(L,[[[-.6,.86],[-.62,.3],[-.56,.24],[.56,.24],[.6,.4],[.6,.82]]],[[-.44,.78]]);
  // muka: topeng gelap nipis, mata serong dan jalur lampu kabus melintang
  L.lintang(L.fx,.735,k=>.585+k*.03,k=>.715,.005,bk,0,18); L.muka([[.36,.632],[.7,.668],[.72,.7],[.4,.678]],.018,'#fff3cf',2,16); L.muka([[.44,.618],[.7,.642],[.7,.655],[.42,.628]],.018,'#ff9a2a',2,17); for(let i=0;i<3;i++) L.lintang(L.fx,.3-i*.05,.612+i*.028,.622+i*.028,.012,'#4a4856',0,19);
  L.lintang(L.fx,.75,.17,.55,.008,'#231f42',0,45); L.lintang(L.fx,.745,k=>.535+.018*Math.abs(Math.sin(k*9)),k=>.56+.018*Math.abs(Math.sin(k*9)),.014,crm,0,46);
  L.lintang(L.fx,.6,.405,.495,.02,bk,0,47); L.lintang(L.fx,.56,.428,.472,.032,'#ffd23a',2,17); for(const z of[-.37,-.185,0,.185,.37]) b.box(L.fx(z,.45)+.028,.45,z,.02,.06,.016,bk,0,48);
  L.lintang(L.fx,.5,k=>.215+Math.max(0,k-.34)*.4,.34,.016,'#0b0b10',0,49); for(const z of[-.24,0,.24]) b.box(L.fx(z,.28)+.02,.278,z,.014,.12,.014,'#4a4856',0,50); L.lintang(L.fx,.75,.13,.17,.05,bk,0,53);
  // sisi: jalur kabus menipis ke belakang
  L.sisi([[-.8,.13],[.84,.13],[.84,.2],[-.8,.2]],.03,bk,0,45); for(let i=0;i<4;i++) L.S.forEach(s=>b.box(-1.66+i*.05,.935,s*.69,.02,.06,.02,bk,0,40)); L.sisi([[1.72,.63],[1.86,.63],[1.86,.59],[1.72,.59]],.01,'#ff9a2a',2,17);
  // belakang
  L.lintang(L.rx,.715,.585,.8,.004,bk,0,18); for(let i=0;i<3;i++) L.blkg([[.3+i*.0,.77-i*.063],[.69,.77-i*.063],[.69,.727-i*.063],[.3,.727-i*.063]],.016,i===1?'#ff9a2a':'#ff2a36',2,i===1?17:16); b.box(L.rx(0,.69)-.012,.69,0,.02,.11,.38,'#f4f1e6',0,25); L.lintang(L.rx,.752,.17,.54,.008,'#231f42',0,45); L.lintang(L.rx,.748,k=>.535+.018*Math.abs(Math.sin(k*9)),k=>.56+.018*Math.abs(Math.sin(k*9)),.014,crm,0,46); L.lintang(L.rx,.5,.18,.28,.014,bk,0,58); for(const z of[.36,.5]){ tube(b.ek,L.rx(z,.21)+0.000,.21,z,.05,.2,stl); tube(b.ek,L.rx(z,.21)+-0.105,.21,z,.036,.02,'#07070a'); }
  for(let i=0;i<5;i++){ const u=i/4, x=-1.68+u*.42, y=1.05+u*.17; b.add(ext([[x-.05,y+.01],[x+.05,y+.035],[x+.05,y+.05],[x-.05,y+.025]],-.5+u*.02,.5-u*.02),bk,0,42,(X,Y,Z)=>[X+.07*Z*Z*2.4,Y-.02*Z*Z*4,Z]); }
  for(const s of S) for(let i=0;i<3;i++) b.box(1.0+i*.09,.868-i*.005,s*.3,.045,.014,.26,bk,0,32);
}
// Badai 4P: sedan drift besar. Topeng hitam dengan jalur cahaya dan tiga bilah, garis bahu lurus, lampu ekor tegak di bucu
TYPES.badai={name:'Badai 4P',desc:'Sedan besar enam silinder, gelincir panjang dan stabil',price:240000,npc:true,jual:true,loft:true,bulat:.14,dp:7,dr:4,drc:'#dfe3ea',rear:-2.26,front:2.2,ax:[-1.37,1.36],tp:.24,lift:-.035,ws:1.1,wz:.775,
  deck:[[-2.24,.93],[-1.7,.935]],cy:.88,nose:[[.92,.875],[1.4,.85],[1.85,.8],[2.2,.73]],top:[[-1.72,.92],[-1.15,1.2],[-.75,1.275],[-.1,1.285],[.15,1.24],[.95,.87]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#2f5fb8',custom:badai};
function badai(b){ const t=TYPES.badai, stl='#d3d8e1', bk='#121117';
  const L=loft(b,t,{W:[[-2.26,.765],[-2.05,.8],[-1.3,.82],[-.4,.815],[.5,.815],[1.35,.81],[1.95,.775],[2.2,.735]],yc:[[-2.26,.935],[-1.7,.935],[.5,.895],[.95,.878],[1.4,.858],[1.85,.812],[2.2,.735]],yt:[[-2.26,.9],[-1.6,.905],[-.3,.875],[.8,.86],[1.4,.838],[1.9,.785],[2.2,.71]],sh:[[-2.26,.8],[-1.35,.795],[-.3,.765],[1.3,.745],[1.9,.71],[2.2,.665]],bg:[.115,.095],kf:.2,kr:.1,ef:2.6,er:3,pf:[[.17,-.02],[.26,.02],[.44,.04],[.5,.03],[.53,-.01],[.68,-.03],[.74,-.06]],pr:[[.17,.12],[.3,.0],[.5,-.03],[.56,.0],[.88,.0],[.94,-.02]],cekung:.01});
  kabin(b,t,{top:[[-1.78,.905,1],[-1.3,1.125],[-1.0,1.225],[-.6,1.28],[-.15,1.285],[.1,1.245],[1.0,.86,1]],xm:-.4,kf:.12,kr:.1,tp:.3,kaca:[-1.06,.04],kerusi:-.22,spion:[.62,.97,.88],krom:1,win:[[[-1.34,.945,1],[-1.18,1.06],[-.98,1.14],[-.7,1.185],[-.42,1.195,1],[-.4,.945,1]],[[-.32,.945,1],[-.34,1.2,1],[-.14,1.2],[.04,1.17],[.2,1.09],[.62,.915,1]]]});
  pintu(L,[[[-.36,.88],[-.37,.3],[-.32,.24],[.6,.24],[.66,.4],[.66,.84]],[[-.37,.24],[-.86,.24]],[[-.92,.8],[-1.06,.9]]],[[-.22,.79],[-.95,.8]]);
  L.lintang(L.fx,.725,k=>.545,k=>.69-k*.02,.004,bk,0,18); L.lintang(L.fx,.71,k=>.66-k*.02,k=>.674-k*.02,.014,'#eaf3ff',2,16); for(let i=0;i<3;i++) L.muka([[.4+i*.105,.56],[.47+i*.105,.56],[.49+i*.105,.635],[.42+i*.105,.635]],.014,'#f6f9ff',2,16); L.muka([[.7,.565],[.725,.565],[.725,.63],[.71,.63]],.014,'#ff9a2a',2,17); L.muka([[0,.7],[.12,.695],[.045,.535],[0,.535]],.02,'#fff',1,50); L.lintang(L.fx,.73,.505,.53,.012,'#fff',1,45);
  L.lintang(L.fx,.5,k=>.21+Math.max(0,k-.4)*.3,k=>.41-Math.max(0,k-.38)*.5,.006,bk,0,47); for(let i=-5;i<6;i++) b.box(L.fx(i*.075,.31)+.01,.31,i*.075,.014,.16,.012,'#4a4856',0,48); L.muka(lik([[.58,.42,1],[.72,.4,1],[.715,.22,1],[.62,.22,1]],3),.006,bk,0,51); L.muka([[.625,.25],[.705,.25],[.705,.272],[.63,.272]],.014,'#ffe9b0',2,17); L.lintang(L.fx,.75,.14,.178,.045,bk,0,49);
  L.garis([[.9,.71],[-.9,.745]],.013,.01,'#fff',1,36); L.garis([[.9,.31],[-.92,.31]],.02,.01,'#fff',1,38); L.sisi([[-.94,.13],[.92,.13],[.92,.2],[-.94,.22]],.035,bk,0,45); L.sisi([[1.82,.63],[1.98,.61],[1.98,.585],[1.82,.605]],.01,'#ff9a2a',2,17);
  L.lintang(L.rx,.73,.56,.85,.004,bk,0,18); for(const q of[.61,.685]) L.blkg([[q,.585],[q+.042,.585],[q+.042,.835],[q,.835]],.016,q>.65?'#ff2a36':'#ff5a2a',2,16); L.lintang(L.rx,.59,.808,.83,.014,'#ff2a36',2,16); L.lintang(L.rx,.58,.575,.785,.012,'#fff',1,46); b.box(L.rx(0,.68)-.02,.68,0,.02,.12,.42,'#f4f1e6',0,25); L.blkg([[.42,.6],[.56,.6],[.56,.64],[.42,.64]],.022,'#ff9a2a',2,17); L.lintang(L.rx,.7,.16,.28,.01,bk,0,58); for(const s of L.S) for(const q of[.42,.57]){ tube(b.ek,L.rx(s*q,.225)+0.020,.225,s*q,.058,.2,stl); tube(b.ek,L.rx(s*q,.225)+-0.085,.225,s*q,.042,.02,'#07070a'); }
  { const n=16,G=Array.from({length:n+1},(_,i)=>{ const z=-.68+1.36*i/n, x=L.rx(z,.92), y=.935-.03*Math.pow(Math.abs(z)/.7,3); return [[x+.2,y-.005,z],[x+.03,y+.022,z],[x-.03,y+.035,z],[x-.015,y+.0,z],[x+.02,y-.04,z]]; }); jaring(b,G,'#fff',1,42,true); }
}
// Kapak Z: fastback hidung panjang. Mata tiga bilah serong, insang mata kapak, ekor petak piksel
TYPES.kapak={name:'Kapak Z',desc:'Hidung panjang, ekor pendek, sudut drift paling lebar',price:290000,npc:true,jual:true,loft:true,bulat:.2,dp:3,dr:7,drc:'#dfe3ea',rear:-2.0,front:2.3,ax:[-1.24,1.44],tp:.32,lift:-.04,ws:1.12,wz:.8,
  deck:[[-1.98,.93],[-1.8,.93]],cy:.85,nose:[[.62,.86],[1.2,.835],[1.75,.76],[2.1,.66],[2.3,.56]],top:[[-1.86,.92],[-1.1,1.1],[-.7,1.185],[-.3,1.195],[-.1,1.155],[.65,.86]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#7fbf2a',custom:kapak};
function kapak(b){ const t=TYPES.kapak, stl='#cfd4dd', bk='#121117';
  const L=loft(b,t,{W:[[-2.0,.75],[-1.8,.8],[-1.2,.83],[-.4,.8],[.3,.79],[.9,.8],[1.45,.8],[2.0,.73],[2.3,.66]],yc:[[-2.0,.94],[-1.6,.93],[.3,.875],[.65,.86],[1.2,.838],[1.75,.765],[2.1,.665],[2.3,.565]],yt:[[-2.0,.9],[-1.3,.91],[-.5,.865],[.4,.835],[1.0,.835],[1.45,.83],[1.9,.735],[2.3,.55]],sh:[[-2.0,.79],[-1.25,.8],[-.4,.72],[.5,.7],[1.4,.72],[1.9,.62],[2.3,.49]],bg:[.165,.13],bl:.72,ra:.405,kf:.38,kr:.16,ef:2.1,pf:[[.17,-.06],[.24,.0],[.38,.03],[.46,.04],[.5,.02],[.57,-.05]],pr:[[.17,.14],[.3,.02],[.5,-.02],[.6,.0],[.9,-.02],[.95,-.04]],cekung:.022});
  kabin(b,t,{top:[[-1.9,.92,1],[-1.45,1.02],[-1.1,1.105],[-.75,1.18],[-.4,1.205],[-.18,1.19],[-.02,1.145],[.7,.845,1]],xm:-.42,kf:.13,kr:.1,tp:.36,kaca:[-.82,-.08],kerusi:-.42,spion:[.36,.945,.87],win:[[[-1.24,.93,1],[-1.05,1.01],[-.84,1.065],[-.66,1.09,1],[-.62,.92,1]],[[-.53,.915,1],[-.57,1.1,1],[-.38,1.125],[-.18,1.11],[-.02,1.06],[.36,.895,1]]]});
  pintu(L,[[[-.6,.84],[-.62,.6],[-.56,.26],[.36,.24],[.44,.5],[.44,.78]]],[[-.44,.735]]);
  L.muka(lik([[.3,.5,1],[.46,.52],[.68,.5,1],[.69,.42,1],[.52,.4],[.38,.41,1]],4),.006,bk,0,24); for(let i=0;i<3;i++) L.muka([[.42+i*.09,.42],[.47+i*.09,.42],[.455+i*.09-.02,.5],[.405+i*.09-.02,.5]],.018,i===2?'#ffd98a':'#f4f8ff',2,i===2?17:16);
  L.lintang(L.fx,.56,k=>.215+Math.max(0,k-.3)*.25,k=>.355-Math.max(0,k-.2)*.12,.008,bk,0,47); L.lintang(L.fx,.5,.283,.295,.016,'#4a4856',0,48); L.lintang(L.fx,.24,.45,.466,.006,bk,0,20); L.muka(lik([[.6,.33],[.68,.33],[.68,.26],[.61,.255]],4),.012,'#ffe9b0',2,17); L.lintang(L.fx,.7,.145,.185,.05,bk,0,49);
  L.sisi(lik([[.96,.7,1],[.6,.63],[.56,.52],[.64,.38],[.96,.28,1],[.9,.48]],4),.005,bk,0,38); for(let i=0;i<4;i++) L.garis([[.88-i*.07,.635-i*.012],[.9-i*.065,.37+i*.014]],.022,.016,'#fff',1,39); L.garis([[.52,.585],[-.1,.62],[-.78,.7]],.014,.012,'#fff',1,36); L.sisi([[-.8,.13],[1.0,.13],[1.0,.18],[.5,.2],[-.6,.21],[-.8,.25]],.04,bk,0,45); L.sisi([[1.9,.53],[2.03,.49],[2.03,.47],[1.9,.505]],.01,'#ff9a2a',2,17);
  L.lintang(L.rx,.7,.6,.83,.006,bk,0,18); for(let i=0;i<3;i++) for(let j=0;j<2;j++) L.blkg([[.3+i*.135,.73-j*.1],[.41+i*.135,.73-j*.1],[.41+i*.135,.805-j*.1],[.3+i*.135,.805-j*.1]],.018,i===0&&j?'#ff9a2a':'#ff2a36',2,i===0&&j?17:16); b.box(L.rx(0,.71)-.014,.71,0,.02,.1,.36,'#f4f1e6',0,25); L.lintang(L.rx,.66,k=>.16,k=>.33-k*.1,.01,bk,0,58); for(let i=-4;i<5;i++) if(Math.abs(i)>1) b.box(L.rx(i*.13,.2)-.02,.215,i*.13,.07,.11,.016,'#45434f',0,59); for(const s of L.S){ tube(b.ek,L.rx(s*.095,.245)+0.020,.245,s*.095,.078,.2,stl); tube(b.ek,L.rx(s*.095,.245)+-0.085,.245,s*.095,.06,.02,'#07070a'); }
  { const n=16,G=Array.from({length:n+1},(_,i)=>{ const z=-.7+1.4*i/n, x=L.rx(z,.92), y=.935-.035*Math.pow(Math.abs(z)/.7,3); return [[x+.24,y-.0,z],[x+.05,y+.045,z],[x-.06,y+.085,z],[x-.045,y+.04,z],[x+.01,y-.03,z]]; }); jaring(b,G,'#fff',1,42,true); }
  for(let i=0;i<3;i++) b.box(1.25+i*.12,.835-i*.018,0,.05,.014,.56-i*.08,bk,0,23,(X,Y,Z)=>[X-.2*Z*Z,Y-(X-1.25-i*.12)*.15,Z]);
}
// Cengkerik 190: hot hatch tiga pintu. Hidung pendek, kabin besar, bahu gemuk
const CKT={name:'Cengkerik 190',desc:'Hot hatch 3 pintu, kecil, padat dan pantas melompat',price:45000,npc:true,jual:true,loft:true,bulat:.12,dp:0,dr:8,drc:'#26252d',rear:-1.8,front:1.9,ax:[-1.14,1.17],tp:.24,lift:-.03,ws:1.12,wz:.765,
  deck:[[-1.78,.96],[-1.7,.98]],cy:.93,nose:[[.95,.93],[1.3,.9],[1.6,.85],[1.8,.79],[1.9,.73]],top:[[-1.76,.96],[-1.4,1.38],[-1.0,1.43],[-.3,1.43],[.1,1.36],[1.0,.92]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#d8302f'};
TYPES.cengkerik={...CKT,custom:b=>cengkerik(b,'A')};
/*UJI*/
function cengkerik(b,V){ const t=TYPES.cengkerik, bk='#121117', gr='#4a4856', stl='#d5dae2', ac='#e2322d', S=[-1,1], kap=(z0,z1,y,r,n=7)=>{ const P=[]; for(let i=0;i<=n;i++){ const g=-Math.PI/2+Math.PI*i/n; P.push([z1-r+Math.cos(g)*r,y+Math.sin(g)*r]); } for(let i=0;i<=n;i++){ const g=Math.PI/2+Math.PI*i/n; P.push([z0+r+Math.cos(g)*r,y+Math.sin(g)*r]); } return P; };
  const L=loft(b,t,{W:[[-1.8,.7],[-1.6,.765],[-1.14,.805],[0,.8],[1.1,.8],[1.5,.785],[1.9,.69]],yc:[[-1.8,.975],[-1.4,.98],[.6,.96],[1.0,.938],[1.3,.908],[1.6,.857],[1.8,.795],[1.9,.735]],yt:[[-1.8,.9],[-1.4,.915],[-.4,.89],[.8,.87],[1.2,.865],[1.55,.835],[1.78,.765],[1.9,.7]],sh:[[-1.8,.76],[-1.14,.78],[-.3,.735],[.9,.71],[1.45,.69],[1.9,.6]],bg:[.16,.135],bl:.74,ra:.41,cy:.37,kf:.2,kr:.17,ef:2.4,er:2.6,pf:[[.17,-.05],[.26,.01],[.42,.03],[.55,.02],[.66,-.01],[.74,-.06]],pr:[[.17,.1],[.3,.01],[.5,-.03],[.66,-.015],[.86,.015],[.98,.06]],cekung:.008});
  const K=kabin(b,t,{top:[[-1.77,.94,1],[-1.68,1.13],[-1.54,1.3],[-1.34,1.4],[-1.0,1.445],[-.5,1.455],[-.1,1.42],[.2,1.34],[.6,1.155],[1.02,.915,1]],xm:-.35,kf:.17,kr:.12,tp:.3,z0:.765,belt:.88,lengkung:.05,kaca:[-1.35,.04],kerusi:-.15,spion:[.62,1.0,.89],win:[[[-1.4,1.03],[-1.32,1.15],[-1.12,1.255],[-.78,1.3,1],[-.72,.985,1],[-1.22,.975]],[[-.64,.98,1],[-.69,1.31,1],[-.36,1.32],[-.04,1.285],[.24,1.185],[.64,.965,1]]]});
  b.box(-1.395,1.383,0,.02,.016,.3,'#ff2a36',2,72);
  // pintu dan bonet
  { const rapat=P=>{ const o=[]; for(let i=0;i<P.length-1;i++){ const [a,q]=P[i],[c,d]=P[i+1], n=Math.max(1,Math.ceil(Math.hypot(c-a,d-q)/.05)); for(let k=0;k<n;k++) o.push([a+(c-a)*k/n,q+(d-q)*k/n]); } o.push(P[P.length-1]); return o; }, yb=x=>L.shy(x)-.004;
    L.garis(rapat(lik([[-.65,yb(-.65),1],[-.67,.5],[-.6,.28],[-.5,.235],[0,.232],[.5,.235],[.6,.29],[.65,.5],[.65,yb(.65),1]],4,false)),.012,.012,'#17161c',0,34); L.sisi(kap(-.56,-.38,.69,.02,4),.012,bk,0,14);
    const at=(x,z)=>{ const A=L.atasT(x); for(let i=A.length-1;i>0;i--) if(z<=A[i-1][0]) return A[i][1]+(A[i-1][1]-A[i][1])*(z-A[i][0])/Math.max(.001,A[i-1][0]-A[i][0]); return A[0][1]; };
    // dua lurah bonet warna badan
    for(const s of S){ const P=lik([[1.0,.4,1],[1.3,.37],[1.6,.31],[1.78,.24,1]],5,false); jaring(b,P.map(([x,z])=>[[z+.016,0],[z,.012],[z-.016,0]].map(([v,o])=>L.geser(x,at(x,v)+o+.002,s*v))),'#fff',1,35,s>0); } }
  // sisi: satu garis bersih dari fender ke lampu, skirt nipis
  L.garis([[.72,.655],[.3,.665],[-.2,.68],[-.68,.71]],.014,.012,'#fff',1,36); L.sisi([[-.72,.13],[.74,.13],[.74,.195],[-.72,.21]],.045,bk,0,45); L.sisi([[-.7,.207],[.73,.193],[.73,.205],[-.7,.219]],.042,ac,0,46);
  L.lintang(L.fx,.71,.13,.168,.055,bk,0,53); b.box(L.fx(0,.6)+.02,.6,0,.02,.05,.05,ac,0,21,(x,y,z)=>[x,y,z*(1-(y-.6)*6)]);
  if(V==='A'){ // bilah serong nipis, mulut lebar tersenyum, corong tepi
    L.muka(lik([[.36,.565,1],[.52,.6],[.7,.655,1],[.705,.6,1],[.56,.555],[.4,.54,1]],4),.012,bk,0,24); L.muka([[.4,.562],[.54,.587],[.685,.634],[.685,.617],[.54,.572],[.41,.549]],.024,'#f4f8ff',2,16);
    L.lintang(L.fx,.3,.555,.572,.008,bk,0,20); { const y1=k=>.44+.16*k*k, y0=k=>.21+.32*Math.pow(k/.5,4)*.35; L.lintang(L.fx,.5,y0,y1,.01,bk,0,47,20); for(let i=0;i<4;i++) L.lintang(L.fx,[.36,.42,.44,.44][i],.255+i*.048,.263+i*.048,.018,gr,0,48,16); }
    L.muka(lik([[.57,.46],[.68,.5],[.69,.27],[.6,.23]],4),.01,bk,0,49); L.muka(kap(.61,.665,.4,.014,4),.02,'#ffb03a',2,17); }
  if(V==='B'){ // visor hitam menyambung
    const y0=k=>.58+.045*Math.pow(k/.68,2), hh=k=>.05*Math.sqrt(Math.max(.03,1-Math.pow(Math.max(0,k-.62)/.07,2))); L.lintang(L.fx,.688,k=>y0(k)-hh(k),k=>y0(k)+hh(k),.012,bk,0,24,28); L.muka([[.36,.608],[.52,.622],[.67,.643],[.67,.626],[.52,.604],[.36,.59]],.026,'#f4f8ff',2,16); for(let i=0;i<4;i++) L.muka(kap(.39+i*.062,.43+i*.062,.565+i*.006,.012,4),.024,'#cfe2ff',2,16);
    { const h=k=>.1*Math.sqrt(Math.max(.02,1-Math.pow(Math.max(0,k-.4)/.13,2))); L.lintang(L.fx,.53,k=>.33-h(k),k=>.33+h(k),.01,bk,0,47,22); for(let i=-5;i<6;i++) b.box(L.fx(i*.08,.33)+.012,.33,i*.08,.014,.15,.011,gr,0,48); } L.muka(kap(.6,.665,.33,.03,6),.012,bk,0,49); L.muka(kap(.615,.65,.33,.014,4),.022,'#ffb03a',2,17); }
  if(V==='C'){ // kurungan tegak dan mulut enam segi besar
    L.muka([[.42,.655],[.7,.68],[.705,.36],[.61,.35],[.61,.4],[.65,.41],[.65,.6],[.42,.585]],.01,bk,0,24); L.muka([[.45,.64],[.685,.662],[.685,.636],[.45,.612]],.022,'#f4f8ff',2,16); L.muka([[.662,.64],[.688,.64],[.688,.4],[.662,.4]],.022,'#f4f8ff',2,16); L.muka([[.62,.39],[.688,.395],[.688,.372],[.62,.368]],.022,'#ffb03a',2,17);
    L.lintang(L.fx,.55,k=>.21+Math.max(0,k-.36)*.8,k=>.54-Math.max(0,k-.3)*.65,.008,bk,0,47,22); for(let i=0;i<5;i++) L.lintang(L.fx,[.37,.43,.46,.42,.35][i],.26+i*.055,.268+i*.055,.016,gr,0,48,16); }
  // belakang: jalur cahaya nipis penuh dengan hujung bilah, difuser dan dua ekzos bujur
  L.lintang(L.rx,.7,k=>.68+.02*k,k=>.79+.03*k,.01,bk,0,18,26); L.blkg([[0,.752],[.4,.758],[.69,.79],[.69,.768],[.4,.736],[0,.73]],.022,'#ff2a36',2,16); L.blkg([[.5,.735],[.69,.76],[.69,.702],[.56,.695]],.02,'#ff2a36',2,16); L.blkg([[.42,.72],[.485,.728],[.54,.695],[.45,.695]],.02,'#ffb03a',2,17); L.lintang(L.rx,.27,.5,.64,.004,'#fff',1,19); b.box(L.rx(0,.57)-.014,.57,0,.02,.1,.36,'#f4f1e6',0,25);
  L.lintang(L.rx,.62,k=>.17,k=>.37-k*k*.3,.012,bk,0,58,20); for(const z of[-.2,-.07,.07,.2]) b.box(L.rx(z,.23)-.03,.23,z,.07,.12,.014,gr,0,59); for(const s of S){ const x=L.rx(.45,.255), o=(w,h,dx,l,c,p)=>{ const g=new T.CylinderGeometry(1,1,l,14); g.rotateZ(Math.PI/2); g.scale(1,h,w); g.translate(x+dx,.255,s*.45); b.ek.add(g,c,0,p); }; o(.088,.05,-.01,.14,stl,60); o(.07,.034,-.083,.012,'#07070a',61); }
}
// sayap atas bumbung untuk Cengkerik: bilah tebal, tiang padat, plat tepi berbingkai
function sayapCk(b,t,opt){ const S=[-1,1], bl='#15141b', gr='#45434f', mr='#ff5a2a', ch='#dfe3ea', X=-1.26, Y=1.412;
  const foil=(x,y,l,tb,nk)=>{ const P=[], n=9; for(let i=0;i<=n;i++){ const u=i/n; P.push([x+l*(.5-u),y+tb*(1.9*Math.sqrt(u)*(1-u)+.1)+nk*u*u]); } for(let i=n;i>=0;i--){ const u=i/n; P.push([x+l*(.5-u),y-tb*.55*Math.sqrt(u)*(1-u)+nk*u*u]); } return P; };
  const bil=(x,y,w,l,tb,nk,c,m=0,p=43)=>{ b.add(ext(foil(x,y,l,tb,nk),-w,w),c,m,p); b.box(x-l*.5+.004,y+nk+tb*.05+.02,0,.026,.05,w*2-.01,c===bl?mr:bl,0,p+1); }, tiang=(P,z,c=bl,tb=.026)=>{ for(const s of S) b.add(ext(P,s*z-tb,s*z+tb),c,0,41); }, plat=(P,z,c,m=0)=>{ const c4=.05, q=[]; P.forEach((p,k)=>{ const a=P[(k+3)%4], b2=P[(k+1)%4], t=(u,l=Math.hypot(u[0]-p[0],u[1]-p[1]))=>[p[0]+(u[0]-p[0])/l*c4,p[1]+(u[1]-p[1])/l*c4]; q.push(t(a),t(b2)); }); for(const s of S){ b.add(ext(q,s*z-.022,s*z+.022),bl,0,42); const cx=q.reduce((a,r)=>a+r[0],0)/q.length, cy=q.reduce((a,r)=>a+r[1],0)/q.length; b.add(ext(q.map(([x,y])=>[cx+(x-cx)*.86,cy+(y-cy)*.78]),s>0?z:-z-.03,s>0?z+.03:-z),c,m,45); } }, tapak=(z,x=X+.12)=>{ for(const s of S) b.box(x,Y+.004,s*z,.3,.03,.1,gr,0,46); };
  if(opt===3){ tapak(.34); tiang([[X+.24,Y],[X-.02,Y],[X-.18,Y+.2],[X+.06,Y+.2]],.34); bil(X-.08,Y+.2,.64,.42,.11,.07,'#fff',1); plat([[X+.16,Y+.13],[X-.32,Y+.15],[X-.34,Y+.36],[X+.12,Y+.31]],.655,mr); }
  if(opt===4){ const bk=bl;
  { const n=14, zz=.575, G=Array.from({length:n+1},(_,i)=>{ const z=-zz+2*zz*i/n, u=Math.abs(z)/zz, q=.07*u*u, y=-.055*u*u; return [[-1.02,1.43],[-1.3,1.437],[-1.56,1.447],[-1.7,1.462],[-1.735,1.452],[-1.735,1.405],[-1.7,1.385],[-1.5,1.352],[-1.3,1.33]].map(([a,q2],k)=>[a+q,q2+y,z*[.62,.86,.97,1,1,1,1,.93,.8][k]]); }); jaring(b,G,'#fff',1,42,true); for(const [r,bal] of[[G[0],false],[G[n],true]]) jaring(b,[r,r.map(()=>[-1.45,1.37,r[2][2]*.96])],'#fff',1,42,bal);
    jaring(b,G.map(r=>[[r[5][0]-.004,r[5][1]+.006,r[5][2]],[r[6][0]-.002,r[6][1]-.004,r[6][2]],[r[7][0],r[7][1]-.004,r[7][2]]]),bk,0,43,true);
    for(const s of S) b.add(ext(lik([[-1.47,1.35,1],[-1.67,1.4,1],[-1.665,1.34],[-1.62,1.2],[-1.6,1.08,1],[-1.53,1.12],[-1.44,1.24]],4),0,.05),'#fff',1,41,(x,y,q)=>[x+.02,y,s*((.6+(1.4-y)*.42)-.05+q)]);
    b.box(-1.738,1.43,0,.012,.02,.4,'#ff2a36',2,72); b.box(-1.7,1.468,0,.05,.014,1.0,mr,0,44); } }
  if(opt===6){ for(const s of S){ b.add(ext(lik([[X+.5,Y-.02,1],[X+.1,Y+.13],[X-.26,Y+.24,1],[X-.32,Y+.2],[X-.2,Y-.02,1]],4),s*.44-.03,s*.44+.03),'#fff',1,43); b.box(X-.27,Y+.215,s*.44,.08,.03,.07,mr,0,44); } bil(X-.16,Y+.09,.42,.28,.08,.03,bl); }
  if(opt===13){ tapak(.4); tiang([[X+.18,Y],[X-.06,Y],[X-.14,Y+.1],[X+.08,Y+.1]],.4); bil(X-.08,Y+.1,.66,.44,.11,.08,'#fff',1); plat([[X+.18,Y+.04],[X-.34,Y+.05],[X-.35,Y+.27],[X+.12,Y+.2]],.675,'#fff',1); }
  if(opt===14){ tapak(.32); for(const s of S){ const P=lik([[X+.3,Y,1],[X+.08,Y,1],[X-.02,Y+.22],[X-.1,Y+.4],[X-.24,Y+.42,1],[X-.24,Y+.36,1],[X-.16,Y+.32],[X+.12,Y+.36],[X+.22,Y+.2]],3); b.add(ext(lik([[X+.32,Y,1],[X+.08,Y,1],[X+.02,Y+.2],[X-.02,Y+.36],[X-.2,Y+.39,1],[X-.2,Y+.44,1],[X+.06,Y+.44],[X+.17,Y+.26]],3),s*.32-.026,s*.32+.026),bl,0,41); } bil(X-.16,Y+.32,.72,.44,.11,.07,'#fff',1); plat([[X+.1,Y+.22],[X-.4,Y+.24],[X-.42,Y+.48],[X+.06,Y+.42]],.735,mr); }
  if(opt===15){ tapak(.42); tiang([[X+.24,Y],[X-.04,Y],[X-.18,Y+.34],[X+.06,Y+.34]],.42); bil(X-.04,Y+.13,.62,.34,.09,.05,bl); bil(X-.12,Y+.34,.64,.4,.11,.07,'#fff',1); plat([[X+.18,Y+.05],[X-.3,Y+.07],[X-.38,Y+.49],[X+.1,Y+.44]],.655,mr); }
  return b.build(); }
// Amuk: coupe drift badan lebar, hadiah KrazyMen. Garisan menyapu di sisi, enjin terdedah di bonet, radiator dan kipas di belakang
TYPES.amuk={name:'Amuk',desc:'EPIC, kereta drift hadiah menumbangkan KrazyMen',price:0,rare:true,epik:true,loft:true,bulat:.2,dp:4,dr:3,drc:'#ff2436',dbr:'#f2b02e',rear:-2.06,front:2.16,ax:[-1.27,1.34],tp:.34,lift:-.05,ws:1.14,wz:.9,
  deck:[[-2.04,.92],[-1.6,.92]],cy:.86,nose:[[.8,.86],[1.3,.825],[1.75,.75],[2.0,.67],[2.16,.58]],top:[[-1.66,.91],[-1.0,1.1],[-.7,1.16],[-.2,1.17],[.05,1.13],[.85,.86]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#c8191d',custom:amuk};
function amuk(b){ const t=TYPES.amuk, bk='#121117', gr='#45434f', stl='#cfd4dd', mr='#ff2436', gd='#f4efe2', S=[-1,1];
  const L=loft(b,t,{W:[[-2.06,.74],[-1.85,.79],[-1.25,.82],[-.4,.79],[.4,.785],[1.34,.8],[1.85,.76],[2.16,.7]],yc:[[-2.06,.93],[-1.7,.93],[-1.3,.905],[.5,.88],[.85,.862],[1.3,.83],[1.75,.76],[2.0,.68],[2.16,.59]],yt:[[-2.06,.9],[-1.7,.92],[-1.2,.92],[-.3,.86],[.6,.845],[1.1,.85],[1.45,.835],[1.85,.73],[2.16,.57]],sh:[[-2.06,.79],[-1.3,.81],[-.3,.725],[.5,.71],[1.3,.74],[1.8,.64],[2.16,.5]],bg:[.245,.215],bl:.66,ra:.42,cy:.375,kf:.3,kr:.12,pf:[[.17,.02],[.24,.03],[.4,.02],[.5,.0],[.6,-.07]],pr:[[.17,.1],[.3,.03],[.5,.0],[.7,.01],[.9,-.04],[.95,.0]],cekung:.03,gelap:'#121117',buih:mr,lapO:.02,bawah:x=>.33+.2*stp(1.0,-1.7,x)});
  const K=kabin(b,t,{top:[[-1.72,.9,1],[-1.2,1.04],[-.85,1.135],[-.5,1.175],[-.16,1.17],[.06,1.125],[.9,.845,1]],xm:-.35,kf:.13,kr:.1,kaca:[-.9,.0],kerusi:-.28,ky:.86,spion:[.52,.95,.93],win:[[[-1.2,.925,1],[-1.04,1.0],[-.82,1.055],[-.7,1.07,1],[-.64,.925,1]],[[-.55,.92,1],[-.6,1.08,1],[-.3,1.105],[-.1,1.095],[.08,1.04],[.52,.9,1]]]});
  pintu(L,[[[-.62,.86],[-.64,.62],[-.6,.26],[.52,.24],[.6,.5],[.6,.8]]],[[-.46,.755]]);
  // spatbor bolt-on: bibir hitam tebal ikut lengkung tayar dengan skru
  for(const [i,a] of t.ax.entries()){ const r=.42, n=18, fl=(r0,r1,o0,o1,c,p)=>{ for(const s of S) jaring(b,Array.from({length:n+1},(_,k)=>{ const g=-.12+(Math.PI+.24)*k/n, q=[[r0,o0],[r1,o1],[r1+.012,-.02]]; return q.map(([R,o])=>{ const x=a-Math.cos(g)*R, y=Math.max(.17,.375+Math.sin(g)*R), y2=Math.min(y,L.shy(x)-.005); return [x,y,s*(L.zs(x,y2)+o)]; }); }),c,0,p,s<0); }; fl(r-.012,r+.075,.075,.045,bk,25+i);
    for(const s of S) for(let k=1;k<7;k++){ const g=Math.PI*k/7, x=a-Math.cos(g)*(r+.045), y=.375+Math.sin(g)*(r+.045); b.box(x,y,s*(L.zs(x,Math.min(y,L.shy(x)-.005))+.066),.026,.026,.02,stl,0,27); } }
  // muka: mata sepet merah putih, mulut penuh gigi, dagu merah
  { const y0=k=>.195+.16*k*k, y1=k=>.395+.24*k*k; L.lintang(L.fx,.62,y0,y1,.008,bk,0,47,24); L.lintang(L.fx,.6,k=>y1(k)-.004,k=>y1(k)+.01,.022,mr,2,20,24);
    for(let i=0;i<4;i++){ const a=k=>y0(k)+(y1(k)-y0(k))*(.2+i*.2); L.lintang(L.fx,.5,a,k=>a(k)+.013,.02,'#8d929e',0,48,20); } for(const z of[-.25,0,.25]) b.box(L.fx(z,.3)+.018,(y0(Math.abs(z))+y1(Math.abs(z)))/2,z,.016,(y1(Math.abs(z))-y0(Math.abs(z)))*.86,.014,gr,0,49);
    L.muka([[.55,.44],[.6,.455],[.6,.3],[.55,.285]],.024,mr,2,17); }
  L.muka(lik([[.3,.51,1],[.5,.545],[.72,.645,1],[.725,.55,1],[.54,.475],[.36,.465,1]],4),.012,bk,0,24); L.muka([[.39,.505],[.54,.538],[.7,.612],[.7,.588],[.55,.515],[.4,.486]],.028,'#fff1ec',2,16); L.muka([[.56,.505],[.705,.572],[.705,.555],[.58,.492]],.026,mr,2,17);
  L.lintang(L.fx,.76,.13,.165,.09,bk,0,53); L.lintang(L.fx,.75,.165,.178,.086,mr,0,54); for(const s of S) b.add(ext([[2.0,.17],[2.2,.17],[2.12,.3],[2.0,.34]],s*.74-.012,s*.74+.012),mr,0,55,(x,y,z)=>[x-.17,y,z]);
  // bonet dipotong: enjin dengan enam corong menyala dan turbo
  { const yB=pch([[.5,.88],[.85,.862],[1.3,.83],[1.75,.76]]), P=lik([[.98,.2],[1.1,.25],[1.5,.22],[1.6,.12],[1.6,-.12],[1.5,-.22],[1.1,-.25],[.98,-.2]],4), m=[1.29,0], cc=P.map(([x,z])=>[x,yB(x)+.012-.05*z*z,z]); const at=(x,z)=>{ const A=L.atasT(x); for(let i=A.length-1;i>0;i--) if(z<=A[i-1][0]) return A[i][1]+(A[i-1][1]-A[i][1])*(z-A[i][0])/Math.max(.001,A[i-1][0]-A[i][0]); return A[0][1]; }, cin=k=>{ const q=P.map(([x,z])=>[m[0]+(x-m[0])*k,z*k]); return [...q,q[0]].map(([x,z])=>L.geser(x,at(x,Math.abs(z))+.01,z)); }; for(const bal of[false,true]) jaring(b,[1,.8,.6,.4,.2,0].map(cin),bk,0,23,bal); jaring(b,[1.1,1].map(cin),mr,0,24,false); jaring(b,[1.1,1].map(cin),mr,0,24,true);
    b.box(1.27,.84,0,.46,.09,.2,gr,0,28); b.box(1.27,.893,0,.42,.03,.075,mr,0,29); for(let i=0;i<4;i++) for(const s of S){ const x=1.12+i*.105, g=new T.CylinderGeometry(.043,.026,.1,10); g.translate(x,.925-i*.006,s*.095); b.add(g,stl,0,30); const h=new T.CylinderGeometry(.031,.031,.012,10); h.translate(x,.973-i*.006,s*.095); b.add(h,'#ff6a1c',2,31); } }
  // empat ekzos keluar di belakang tayar depan
  for(const s of S) for(let i=0;i<3;i++){ const x=.8-i*.115, y=.3-i*.012, z=L.zs(x,.3); const g=new T.CylinderGeometry(.036,.036,.17,10); g.rotateX(s*1.15); g.rotateY(s*-.5); g.translate(x,y,s*(z+.05)); b.ek.add(g,stl,0,60); const h=new T.CylinderGeometry(.026,.026,.012,10); h.translate(0,.088,0); h.rotateX(s*1.15); h.rotateY(s*-.5); h.translate(x,y,s*(z+.05)); b.ek.add(h,'#ff5a1c',2,61); }
  L.sisi([[-.8,.13],[.86,.13],[.86,.185],[-.8,.2]],.09,bk,0,45);
  // belakang: bampar dibuang, radiator dua kipas, bar tiub merah, lampu bilah
  L.lintang(L.rx,.72,k=>.62,k=>.8+k*.02,.008,bk,0,18); L.blkg([[.28,.715],[.7,.775],[.7,.7],[.5,.665],[.28,.69]],.022,'#ff2a36',2,16); L.blkg([[.36,.672],[.48,.69],[.48,.664],[.4,.652]],.02,'#ffb03a',2,17); b.box(L.rx(0,.71)-.014,.71,0,.02,.1,.36,gd,0,25);
  L.lintang(L.rx,.66,.17,.585,.006,bk,0,58,16); { const x=L.rx(0,.38)-.03; b.box(x,.39,0,.05,.27,.84,'#8d929e',0,32); for(let i=0;i<9;i++) b.box(x-.027,.275+i*.029,0,.006,.008,.82,gr,0,33); for(const s of S){ const g=new T.CylinderGeometry(.118,.118,.03,20); g.rotateZ(Math.PI/2); g.translate(x-.04,.39,s*.2); b.add(g,bk,0,34); for(let k=0;k<5;k++){ const q=k*Math.PI*2/5+.3, h=new T.BoxGeometry(.012,.085,.042); h.translate(0,.055,0); h.rotateX(q); h.translate(x-.058,.39,s*.2); b.add(h,mr,0,35); } const c=new T.CylinderGeometry(.026,.026,.03,10); c.rotateZ(Math.PI/2); c.translate(x-.062,.39,s*.2); b.add(c,stl,0,36); } }
  { const bar=(y,w,r=.026)=>{ const n=14; for(let i=0;i<n;i++){ const z0=-w+2*w*i/n, z1=-w+2*w*(i+1)/n, f=z=>L.rx(z,y)-.13+.1*Math.pow(Math.abs(z)/w,4), l=Math.hypot(z1-z0,f(z1)-f(z0)), g=new T.CylinderGeometry(r,r,l*1.06,8); g.rotateX(Math.PI/2); g.rotateY(Math.atan2(f(z1)-f(z0),z1-z0)); g.translate((f(z0)+f(z1))/2,y,(z0+z1)/2); b.add(g,mr,0,37); } }; bar(.555,.6); bar(.225,.6); for(const s of S) for(const z of[.42]) b.box(L.rx(z,.39)-.115,.39,s*z,.034,.33,.034,mr,0,37); }
  { const n=16,G=Array.from({length:n+1},(_,i)=>{ const z=-.7+1.4*i/n, x=L.rx(z,.92), y=.935-.03*Math.pow(Math.abs(z)/.7,3); return [[x+.22,y-.005,z],[x+.04,y+.035,z],[x-.05,y+.07,z],[x-.035,y+.03,z],[x+.02,y-.03,z]]; }); jaring(b,G,'#fff',1,42,true); }
}
// Chefkiss V1: coupe enjin tengah. Lampu tiga bilah, bibir senyum krim, insang dapur di sisi, lampu belakang cincin api, enjin dalam kuali menyala
TYPES.chef={name:'Chefkiss V1',desc:'EPIC, coupe enjin tengah, V8 bising dan cengkaman padat',price:480000,epik:true,npc:true,jual:true,loft:true,bulat:.2,dp:5,dr:3,drc:'#f4efe2',rear:-2.14,front:2.2,ax:[-1.27,1.4],tp:.32,lift:-.05,ws:1.14,wz:.835,
  deck:[[-2.1,.9],[-1.7,.92]],cy:.84,nose:[[1.1,.8],[1.45,.75],[1.8,.67],[2.05,.58],[2.2,.5]],top:[[-1.72,.92],[-1.1,1.03],[-.6,1.11],[-.1,1.135],[.2,1.1],[1.16,.8]],win:[],sep:[],doors:[],handle:[],spoil:'none',seat:'#b9282c',custom:chef};
function chef(b){ const t=TYPES.chef, bk='#121117', gr='#45434f', stl='#cfd4dd', kr='#f4efe2', ap='#ff7a1c', br='#4fb4ff', S=[-1,1];
  const L=loft(b,t,{W:[[-2.14,.76],[-1.9,.8],[-1.25,.82],[-.5,.76],[.3,.745],[1.4,.79],[1.9,.75],[2.2,.66]],yc:[[-2.14,.9],[-1.7,.93],[-1.2,.93],[.4,.86],[1.1,.8],[1.45,.755],[1.8,.68],[2.05,.59],[2.2,.5]],yt:[[-2.14,.885],[-1.7,.93],[-1.2,.945],[-.6,.87],[.3,.81],[.9,.8],[1.4,.8],[1.8,.69],[2.2,.48]],sh:[[-2.14,.77],[-1.3,.8],[-.5,.72],[.3,.66],[1.3,.69],[1.8,.58],[2.2,.42]],bg:[.225,.165],bl:.7,ra:.415,cy:.372,kf:.34,kr:.12,pf:[[.17,-.02],[.24,.02],[.34,.03],[.44,.0],[.52,-.06]],pr:[[.17,.12],[.3,.04],[.5,-.01],[.68,.0],[.86,-.03],[.93,.0]],cekung:.045});
  const K=kabin(b,t,{belt:.82,top:[[-1.8,.9,1],[-1.25,1.0],[-.8,1.085],[-.4,1.135],[-.05,1.14],[.22,1.09],[1.2,.775,1]],xm:-.1,kf:.16,kr:.08,tp:.36,kaca:[-.62,.16],kerusi:-.02,ky:.82,spion:[.72,.9,.9],win:[[[-.66,.9,1],[-.62,1.0],[-.35,1.06],[-.02,1.065],[.2,1.02],[.74,.85,1]]]});
  pintu(L,[[[-.5,.86],[-.56,.6],[-.5,.25],[.62,.23],[.74,.5],[.74,.79]]],[[-.34,.7]]);
  // jalur krim dari hidung ke bumbung
  // muka: tiga bilah lampu condong, mulut senyum dengan bibir krim, sayap dagu
  L.muka(lik([[.34,.415,1],[.72,.455,1],[.735,.56],[.72,.645,1],[.56,.575],[.4,.49]],4),.008,bk,0,24); for(let i=0;i<3;i++){ const z=.43+i*.095, y=.44+i*.016, h=.05+i*.038; L.muka([[z,y],[z+.042,y+.004],[z+.072,y+h+.022],[z+.036,y+h]],.022,'#f7fbff',2,16); } L.muka([[.715,.37],[.745,.38],[.745,.44],[.72,.43]],.02,'#ff9a2a',2,17);
  { const y0=k=>.2+.2*k*k, y1=k=>.345+.13*k*k; L.lintang(L.fx,.62,y0,y1,.006,bk,0,47,20); L.lintang(L.fx,.66,k=>y0(k)-.03,y0,.03,kr,0,20,20); for(let i=1;i<4;i++) L.lintang(L.fx,.54,k=>y0(k)+(y1(k)-y0(k))*i/4,k=>y0(k)+(y1(k)-y0(k))*i/4+.01,.014,gr,0,48,20); }
  L.lintang(L.fx,.74,.115,.15,.075,bk,0,53,16); for(const s of S) b.add(ext([[1.98,.13],[2.16,.13],[2.1,.27],[1.99,.3]],s*.755-.011,s*.755+.011),bk,0,55,(x,y,z)=>[x-.15,y,z]);
  // bonet: dua lubang angin panjang
  { const yB=pch([[1.1,.8],[1.45,.755],[1.8,.68],[2.05,.59]]), at=(x,z)=>{ const A=L.atasT(x); for(let i=A.length-1;i>0;i--) if(z<=A[i-1][0]) return A[i][1]+(A[i-1][1]-A[i][1])*(z-A[i][0])/Math.max(.001,A[i-1][0]-A[i][0]); return yB(x); }, lurah=(za,zb,w,x0,x1,o,c,p)=>{ for(const s of S) jaring(b,Array.from({length:13},(_,i)=>{ const k=i/12, x=x0+(x1-x0)*k, z=za+(zb-za)*k, q=w*Math.sin(Math.min(1,k*3+.05)*Math.PI/2)*(k>.75?1-(k-.75)*3.2:1); return [-1,0,1].map(j=>L.geser(x,at(x,z+j*q)+o,s*(z+j*q))); }),c,0,p,s>0); }; lurah(.2,.34,.085,1.26,1.86,.008,kr,23); lurah(.2,.335,.062,1.3,1.82,.014,bk,24); }
  L.sisi([[.9,.6],[1.0,.5],[.965,.66],[.9,.7]],.02,bk,0,25);
  // insang dapur: empat bilah menegak dalam corong sisi
  L.sisi(lik([[-.98,.42,1],[-.6,.36],[-.46,.5,1],[-.62,.72],[-.84,.78,1],[-.96,.66]],4),.012,bk,0,24); for(let i=0;i<4;i++){ const x=-.9+i*.1; L.sisi([[x,.455-i*.012],[x+.034,.45-i*.012],[x+.008,.725-i*.03],[x-.026,.73-i*.03]],.034,i===3?kr:gr,0,25); }
  L.sisi([[-.84,.115],[.96,.115],[.96,.165],[-.84,.19]],.085,bk,0,45); L.sisi([[-.84,.19],[.96,.165],[.96,.18],[-.84,.208]],.09,kr,0,46);
  // enjin dalam kuali: cincin api di bawah kaca belakang
  { const x=-1.44, y=.985; for(const [r0,h,c,m,p] of [[.235,.05,bk,0,28],[.2,.06,gr,0,29]]){ const g=new T.CylinderGeometry(r0,r0,h,24); g.rotateZ(.16); g.translate(x,y,0); b.add(g,c,m,p); } for(let k=0;k<14;k++){ const q=k*Math.PI/7, g=new T.BoxGeometry(.05,.03,.026); g.rotateY(-q); g.translate(x+Math.cos(q)*.165,y+.036+Math.cos(q)*.026,Math.sin(q)*.165); b.add(g,k%2?br:ap,2,31); } const c=new T.CylinderGeometry(.09,.1,.07,16); c.rotateZ(.16); c.translate(x,y+.03,0); b.add(c,kr,0,30); }
  // belakang: cincin api, jejaring, empat ekzos tengah, peresap
  L.lintang(L.rx,.74,.6,.79,.006,bk,0,18,16); for(const s of S) for(const [z,r] of[[.56,.082],[.35,.068]]){ const P=Array.from({length:12},(_,k)=>k*Math.PI/6); for(const a of P){ const u=z+Math.cos(a)*r, v=.695+Math.sin(a)*r; b.box(L.rx(u,v)-.022,v,s*u,.03,.034,.034,'#ff2a36',2,16); } b.box(L.rx(z,.695)-.02,.695,s*z,.03,.04,.04,z>.5?'#ffb03a':kr,2,17); }
  L.lintang(L.rx,.7,.17,.42,.006,bk,0,58,16); for(let i=0;i<5;i++) b.box(L.rx(-.4+i*.2,.24)-.03,.245,-.4+i*.2,.07,.13,.018,gr,0,49); for(const z of[-.21,-.07,.07,.21]){ const x=L.rx(0,.4)-.02, g=new T.CylinderGeometry(.056,.056,.16,14); g.rotateZ(Math.PI/2); g.translate(x,.43,z); b.ek.add(g,stl,0,60); const h=new T.CylinderGeometry(.04,.04,.012,14); h.rotateZ(Math.PI/2); h.translate(x-.082,.43,z); b.ek.add(h,ap,2,61); }
  // ekor itik
  { const n=16,G=Array.from({length:n+1},(_,i)=>{ const z=-.74+1.48*i/n, x=L.rx(z,.9), y=.915-.025*Math.pow(Math.abs(z)/.74,3); return [[x+.24,y-.005,z],[x+.05,y+.03,z],[x-.05,y+.075,z],[x-.035,y+.035,z],[x+.02,y-.03,z]]; }); jaring(b,G,'#fff',1,42,true); }
}
export const SUPER=Object.keys(TYPES).filter(k=>TYPES[k].super);
export const PANTAI=Object.keys(TYPES).filter(k=>TYPES[k].pantai);
export const NPC=Object.keys(TYPES).filter(k=>TYPES[k].npc);
export const COMMON=Object.keys(TYPES).filter(k=>!TYPES[k].ltd&&!TYPES[k].adm&&!TYPES[k].npc&&!TYPES[k].rare&&!TYPES[k].pantai);
// fender kembung sewarna badan, tepi menirus ke dalam
const flare=(b,ax,cy,s,r0,r1,z0,z1,a0,part=55)=>{ const N=12, out=[], inn=[]; for(let i=0;i<=N;i++){ const a=-a0+(Math.PI+2*a0)*i/N; out.push([ax+Math.cos(a)*r1,cy+Math.sin(a)*r1]); inn.push([ax+Math.cos(a)*r0,cy+Math.sin(a)*r0]); } b.add(ext([...out,...inn.reverse()],Math.min(s*z0,s*z1),Math.max(s*z0,s*z1)),'#fff',1,part,(x,y,z)=>{ const d=Math.hypot(x-ax,y-cy); return d>(r0+r1)/2&&Math.abs(z)>(z0+z1)/2?[x,y,s*(z1-.09)]:[x,y,z]; }); };
const tube=(b,x,y,z,r,l,c,m=0,part=57)=>{ const g=new T.CylinderGeometry(r,r,l,12); g.rotateZ(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,part); };
// Harimau W: enjin tengah, kabin ke depan, bahu belakang lebar. Rekaan sendiri: cakar cahaya tiga jalur, tulang belakang bersirip dan sirip kembar
function harimau(b,R,F,taper){
  const blk='#131218', gry='#3a3943', gold='#f2b02e', lamp='#ffe45c', stl='#c8ccd6';
  // muka: tiga cakar cahaya menyerong setiap sisi, mulut rendah lebar
  for(const s of[-1,1]){ b.add(ext([[1.74,.6],[2.1,.47],[2.17,.42],[2.17,.36],[2.02,.36],[1.74,.44]],s>0?.42:-.82,s>0?.82:-.42),blk,0,18); for(let i=0;i<3;i++) b.box(F+.015,.41,s*(.5+i*.12),.03,.12,.045,lamp,2,16,(x,y,z)=>[x,y,z+s*(y-.41)*.5]); b.box(F-.13,.59,s*.62,.36,.03,.38,blk,0,17,(x,y,z)=>[x,y-(x-F+.16)*.42,z]); b.box(F-.13,.602,s*.62,.07,.03,.32,lamp,2,16,(x,y,z)=>[x,y-(x-F+.16)*.42,z]); }
  b.box(F-.01,.25,0,.06,.16,1.2,blk,0,18); for(let i=-2;i<3;i++) b.box(F+.025,.25,i*.22,.02,.13,.025,gry,0,19); b.box(F+.0,.12,0,.36,.04,1.9,blk,0,45); for(const s of[-1,1]) b.box(F+.02,.2,s*.93,.32,.16,.03,blk,0,45);
  // bonet: dua lurah pembuang angin
  for(const s of[-1,1]){ b.box(1.6,.715,s*.3,.42,.03,.3,blk,0,31,(x,y,z)=>[x,y-(x-1.6)*.26,z]); b.box(1.46,.765,s*.3,.05,.03,.3,'#fff',1,32); }
  for(const s of[-1,1]){
    flare(b,1.4,.37,s,.41,.55,.74,1.0,.12); flare(b,-1.32,.38,s,.42,.6,.74,1.06,.2);
    for(let i=0;i<6;i++){ const a=.35+i*.5; b.box(1.4+Math.cos(a)*.49,.37+Math.sin(a)*.49,s*.975,.035,.035,.02,stl,0,56); b.box(-1.32+Math.cos(a)*.52,.38+Math.sin(a)*.52,s*1.035,.035,.035,.02,stl,0,56); }
    // corong sisi besar ke enjin dan skirt
    b.add(ext([[-.36,.78],[-.76,.86],[-.76,.42],[-.6,.4]],s>0?.8:-.9,s>0?.9:-.8),blk,0,31); b.add(ext([[-.3,.8],[-.8,.9],[-.8,.86],[-.36,.77]],s>0?.8:-.95,s>0?.95:-.8),'#fff',1,32);
    b.add(ext([[-.8,.12],[.92,.12],[.92,.18],[-.5,.24],[-.8,.24]],s>0?.78:-.99,s>0?.99:-.78),blk,0,45); b.box(.06,.2,s*.99,1.4,.02,.015,gold,0,46);
    // sirip kembar belakang
    b.add(ext([[-1.5,.9],[-2.06,.9],[-2.24,1.24],[-2.06,1.24]],s>0?.7:-.75,s>0?.75:-.7),'#fff',1,42);
    b.box(R-.0,.7,s*.5,.06,.035,.66,'#ff2f3d',2,16); for(let i=0;i<3;i++) b.box(R-.0,.62,s*(.6+i*.1),.06,.11,.035,'#ff2f3d',2,16);
  }
  b.box(-2.14,1.24,0,.34,.045,1.6,blk,0,43,(x,y,z)=>[x,y-(x+2.14)*.14-Math.abs(z)*.03,z]); b.box(-2.31,1.265,0,.03,.05,1.56,gold,0,44,(x,y,z)=>[x,y-Math.abs(z)*.03,z]);
  // penutup enjin bersirip
  for(let i=0;i<5;i++) b.box(-.78-i*.2,1.095-i*.045,0,.13,.03,.74-i*.03,blk,0,48,(x,y,z)=>[x,y+(x+.78+i*.2)*.45,z]); b.box(-1.16,1.05,0,.98,.05,.07,'#fff',1,49,(x,y,z)=>[x,y+(x+1.16)*.24,z]);
  b.box(R,.32,0,.1,.26,1.5,blk,0,18); for(let i=-3;i<4;i++) b.box(R-.07,.2,i*.21,.26,.18,.03,gry,0,47); for(const z of[-.13,.13]){ tube(b,R-.06,.46,z,.085,.16,stl); tube(b,R-.13,.46,z,.06,.03,'#07070a'); } b.box(R-.01,.58,0,.03,.09,.38,'#f4f1e6',0,19);
}
// Bara 88: coupe klasik rekaan sendiri. Muka bilah mendatar dengan satu lampu petak lebar setiap sisi, fender bersegi, kisi cermin belakang dan jalur tiga warna senja
function bara(b,R,F,taper){
  const blk='#17161c', gry='#45434f', crm='#dfe3ea', sun=['#ffd257','#ff8a1f','#8b2f6b'];
  b.box(F-.03,.645,0,.07,.2,1.58,blk,0,18); for(let j=0;j<4;j++) b.box(F+.01,.575+j*.047,0,.03,.016,.82,crm,0,19); b.box(F+.02,.645,.2,.03,.09,.13,'#ff8a1f',0,20);
  for(const s of[-1,1]){ b.box(F+.005,.645,s*.6,.05,.17,.34,crm,0,21); b.box(F+.025,.645,s*.6,.03,.135,.3,'#fff3c4',2,16); b.box(F+.035,.645,s*.6,.02,.135,.016,gry,0,21); b.box(F-.06,.645,s*.79,.16,.13,.07,'#ff9a2a',2,17); }
  // bampar petak dengan jalur krom, lampu kabut kuning dan bibir
  b.box(F+.05,.44,0,.16,.13,1.7,blk,0,45); b.box(F+.135,.465,0,.015,.025,1.66,crm,0,46); b.box(F+.14,.41,0,.015,.07,.36,'#f4f1e6',0,19); for(const s of[-1,1]) b.box(F+.03,.28,s*.52,.05,.1,.22,'#ffd21f',2,17); b.box(F+.0,.27,0,.05,.12,.7,blk,0,18); b.box(F+.03,.15,0,.24,.05,1.66,blk,0,45);
  // bonet: bonjol kuasa dan kisi
  b.add(ext([[.86,.84],[1.88,.795],[1.8,.835],[.98,.885]],-.26,.26),'#fff',1,31); for(let i=0;i<4;i++) b.box(1.02+i*.09,.886-i*.0045,0,.045,.014,.34,blk,0,32);
  for(const s of[-1,1]){
    // fender bersegi sewarna badan
    for(const ax of[-1.27,1.36]) b.add(ext([[ax-.56,.24],[ax-.5,.62],[ax-.34,.76],[ax+.34,.76],[ax+.5,.62],[ax+.56,.24],[ax+.4,.24],...Array.from({length:9},(_,i)=>{ const a=-.2+(Math.PI+.4)*i/8; return [ax+Math.cos(a)*.395,.345+Math.sin(a)*.395]; }),[ax-.4,.24]],s>0?.76:-.93,s>0?.93:-.76),'#fff',1,55);
    b.box(.045,.19,s*.88,1.62,.1,.12,blk,0,45); sun.forEach((c,i)=>b.box(.045,.48-i*.042,s*.823,1.6,.036,.012,c,0,36+i)); b.box(-.74,1.0,s*.7,.02,.02,.02,blk);
    // tiang belakang berkisi, bingkai krom bumbung
    b.box(-.45,.868,s*.79,1.9,.018,.02,crm,0,27);
    b.box(R+.0,.69,s*.56,.06,.17,.52,blk,0,18); for(let i=0;i<3;i++) b.box(R-.02,.69,s*(.38+i*.165),.05,.12,.145,i===2?'#ff9a2a':'#e0242a',2,16);
  }
  // kisi cermin belakang dan sayap ekor itik
  for(let i=0;i<5;i++) b.box(-1.07-i*.075,1.235-i*.077,0,.1,.022,1.0+i*.03,blk,0,41);
  b.add(ext([[R+.36,.87],[R-.03,1.03],[R-.05,.98],[R+.06,.86]],-.7,.7),blk,0,42); b.box(R-.035,1.01,0,.03,.03,1.4,sun[1],0,43);
  b.box(R-.05,.44,0,.16,.13,1.7,blk,0,45); b.box(R-.135,.465,0,.015,.025,1.66,crm,0,46); b.box(R-.02,.68,0,.03,.1,.4,'#f4f1e6',0,19); for(const z of[.46,.6]) tube(b,R-.06,.24,z,.045,.24,crm);
}
// Pelanduk 70: pikap retro kecil rekaan sendiri. Muka gril tegak di tengah dengan lampu kapsul berdiri, jalur emas krim di pinggang, bak kayu dan palang lampu
function pelanduk(b,R,F,taper){
  const blk='#16151b', gry='#413f4a', crm='#f1e6cc', gold='#e0a52e', stl='#d3d7df', kayu='#a8743f';
  b.box(F-.03,.64,0,.08,.23,1.56,blk,0,18); for(let i=-5;i<6;i++) b.box(F+.015,.64,i*.075,.03,.19,.028,stl,0,19); b.box(F+.03,.64,0,.03,.1,.1,gold,0,20);
  for(const s of[-1,1]){ // lampu kapsul berdiri
    const cap=(r,h,l,x,c,m,p)=>{ const pt=[]; for(let i=0;i<=8;i++){ const a=Math.PI*i/8; pt.push([Math.cos(a)*r,h+Math.sin(a)*r]); } for(let i=0;i<=8;i++){ const a=Math.PI+Math.PI*i/8; pt.push([Math.cos(a)*r,-h+Math.sin(a)*r]); } const g=ext(pt,-l/2,l/2); g.rotateY(Math.PI/2); g.translate(x,.64,s*.62); b.add(g,c,m,p); };
    cap(.115,.03,.07,F+.0,stl,0,21); cap(.09,.03,.05,F+.025,'#fff3c4',2,16); b.box(F+.055,.64,s*.62,.012,.012,.17,gry,0,22); b.box(F-.0,.64,s*.42,.05,.12,.07,'#ff9a2a',2,17);
    flare(b,1.3,.35,s,.405,.5,.72,.935,.06); flare(b,-1.32,.35,s,.405,.51,.72,.955,.08);
    // jalur pinggang emas dan krim, menirus ke belakang
    b.add(ext([[1.92,.735],[1.92,.68],[-2.08,.715],[-2.08,.735]],s>0?.818:-.829,s>0?.829:-.818),gold,0,36); b.add(ext([[.8,.655],[.8,.628],[-.84,.648],[-.84,.66]],s>0?.818:-.829,s>0?.829:-.818),crm,0,37);
    b.box(-.01,.17,s*.87,1.62,.09,.13,blk,0,45); b.box(-.01,.215,s*.935,1.6,.018,.015,gold,0,46);
    // dinding bak dan palang rel
    b.box(-1.39,.9,s*.77,1.46,.17,.07,'#fff',1,40); b.box(-1.39,.995,s*.77,1.5,.025,.1,stl,0,41); for(const x of[-1.95,-1.4,-.85]) b.box(x,1.05,s*.77,.035,.1,.035,stl,0,41); b.box(-1.4,1.1,s*.77,1.14,.03,.035,stl,0,41);
    b.box(R+.0,.62,s*.68,.06,.24,.13,blk,0,23); b.box(R-.02,.685,s*.68,.05,.1,.1,'#e0242a',2,16); b.box(R-.02,.565,s*.68,.05,.09,.1,'#ff9a2a',2,17);
    // spion bulat di fender
    const m=new T.CylinderGeometry(.065,.065,.07,10); m.rotateZ(Math.PI/2); m.translate(1.12,.98,s*.72); b.add(m,blk,0,26); b.box(1.12,.9,s*.72,.025,.1,.025,stl,0,26);
    b.box(-.66,1.18,s*.5,.055,.62,.055,blk,0,43);
  }
  // bak kayu, pintu belakang dan palang dengan dua lampu
  b.box(-1.39,.838,0,1.42,.02,1.47,'#201d22',0,38); for(let i=-3;i<4;i++) b.box(-1.39,.856,i*.2,1.38,.02,.165,i%2?kayu:'#b98552',0,39); b.box(R+.05,.9,0,.07,.17,1.54,'#fff',1,40); b.box(R+.05,.995,0,.1,.025,1.6,stl,0,41); b.box(R-.005,.79,0,.03,.09,.5,gold,0,42);
  b.box(-.66,1.48,0,.055,.055,1.05,blk,0,43); for(const s of[-1,1]) tube(b,-.61,1.56,s*.26,.085,.07,blk,0,44), tube(b,-.57,1.56,s*.26,.065,.02,'#fff6cf',2,16);
  // tong alat dan tayar ganti dalam bak
  const g=new T.CylinderGeometry(.29,.29,.17,14); g.translate(-1.72,.95,-.3); b.add(g,'#26252d',0,34); const h=new T.CylinderGeometry(.15,.15,.02,12); h.translate(-1.72,1.045,-.3); b.add(h,stl,0,35); b.box(-1.05,.98,.25,.4,.22,.55,'#b5432c',0,33); b.box(-1.05,1.1,.25,.42,.03,.57,'#8e3323',0,32); b.box(-1.05,1.13,.25,.05,.04,.22,stl,0,31);
  // bampar, bibir, dan kisi bonet
  b.box(F+.04,.43,0,.13,.1,1.68,blk,0,45); b.box(F+.11,.43,0,.015,.03,1.64,stl,0,46); b.box(F+.01,.25,0,.06,.17,1.5,'#fff',1,47); b.box(F+.045,.25,0,.02,.09,.74,blk,0,48); for(const s of[-1,1]) tube(b,F+.05,.26,s*.55,.065,.03,'#ffd21f',2,17); b.box(F+.03,.14,0,.26,.04,1.7,blk,0,45); b.box(F+.12,.33,0,.015,.09,.38,'#f4f1e6',0,19);
  for(const s of[-1,1]) for(let i=0;i<4;i++) b.box(1.06+i*.075,.868-i*.004,s*.34,.035,.016,.3,blk,0,32); b.box(1.42,.848,0,.92,.016,.16,gold,0,31,(x,y,z)=>[x,y-(x-1.42)*.04,z]);
  b.box(R-.04,.42,0,.13,.1,1.66,blk,0,45); b.box(R-.11,.42,0,.015,.03,1.62,stl,0,46); b.box(R-.06,.56,0,.03,.1,.38,'#f4f1e6',0,19); tube(b,R-.04,.22,.52,.055,.26,stl);
}
// Kapsul 60: van mini rekaan sendiri. Lampu bujur tegak dalam bingkai krim, garis senyum, tingkap bulat, papan luncur kecil dan skirt krim
function kapsul(b,R,F,taper){
  const crm='#fff1e6', blk='#17161c', crmm='#dfe3ea', wood='#b9814f', org='#ff8a3c';
  const oval=(x,y,z,w,h,d,c,m,p)=>{ const g=new T.CylinderGeometry(.5,.5,1,16); g.rotateZ(Math.PI/2); g.scale(d,h,w); g.translate(x,y,z); b.add(g,c,m,p); };
  // muka: topeng krim lebar dengan lampu bujur dan senyum
  b.box(F-.02,.73,0,.07,.24,1.5,crm,0,18); for(const s of[-1,1]){ oval(F+.02,.72,s*.56,.24,.33,.06,crmm,0,19); oval(F+.045,.72,s*.56,.18,.27,.05,'#fff3b8',2,16); b.box(F+.075,.72,s*.56,.01,.27,.02,crmm,0,19); oval(F+.02,.5,s*.66,.13,.09,.05,org,2,17); }
  for(let i=-4;i<5;i++) b.box(F+.025,.655+i*i*.0062,i*.075,.03,.035,.08,blk,0,20); oval(F+.025,.8,0,.13,.1,.03,'#ffcf4a',2,21); b.box(F+.03,.44,0,.02,.1,.36,'#f4f1e6',0,22);
  b.add(ext([[F-.2,.36],[F+.1,.34],[F+.14,.12],[F-.2,.1]],-.86,.86),crm,0,45); b.box(F+.125,.23,0,.03,.08,.8,blk,0,46); for(const s of[-1,1]) b.box(F+.13,.24,s*.62,.03,.06,.16,'#fff6cf',2,17);
  for(const s of[-1,1]){
    flare(b,1.02,.37,s,.42,.55,.72,.96,.1); flare(b,-1.0,.37,s,.42,.56,.72,.98,.12);
    b.add(ext([[-.5,.11],[.54,.11],[.54,.2],[-.5,.22]],s>0?.76:-.93,s>0?.93:-.76),crm,0,45);
    // garis pinggang krim beralun dan bingkai tingkap bulat
    for(let i=0;i<12;i++) b.box(-1.3+i*.22,.84+Math.sin(i*.55)*.018,s*.826,.225,.07,.014,crm,0,36);
    { const g=new T.TorusGeometry(.245,.028,6,18); g.translate(-1.06,1.24,s*.752); b.add(g,crmm,0,37,taper); }
    b.box(.4,.62,s*.828,.3,.16,.012,crm,0,38); b.box(.4,.62,s*.836,.2,.08,.01,'#e2433f',0,39);
    oval(R-.0,.72,s*.6,.2,.3,.05,crmm,0,19); oval(R-.03,.77,s*.6,.14,.15,.04,'#e0242a',2,16); oval(R-.03,.64,s*.6,.13,.09,.04,'#ff9a2a',2,17);
  }
  // rak bumbung, papan luncur dan sayap kecil
  for(const x of[-.7,.2]) b.box(x,1.72,0,.05,.06,1.16,blk,0,31); b.add(ext([[-1.05,1.77],[-.8,1.75],[.5,1.75],[.84,1.83],[.5,1.8],[-.8,1.8]],-.34,.0),'#ff6f6f',0,32); b.box(-.2,1.808,-.17,1.3,.012,.05,crm,0,33); b.box(-.35,1.86,.3,.6,.2,.38,wood,0,34); b.box(-.35,1.86,.3,.06,.21,.4,'#6d4526',0,35);
  for(const s of[-1,1]) b.box(-1.3,1.7,s*.42,.12,.16,.05,crm,0,41); b.box(-1.42,1.79,0,.34,.045,1.24,crm,0,42,(x,y,z)=>[x,y-(x+1.42)*.22,z]);
  b.add(ext([[R+.2,.34],[R-.1,.32],[R-.12,.12],[R+.2,.1]],-.84,.84),crm,0,45); b.box(R-.02,1.16,0,.03,.4,.96,blk,3,23,(x,y,z)=>[x+(y-.9)*.12+.02,y,z]); b.box(R-.01,.56,0,.03,.1,.38,'#f4f1e6',0,22); for(const s of[-1,1]) tube(b,R-.12,.2,s*.2,.055,.22,crmm);
}
// Halilintar GT: coupe laju rekaan sendiri. Lampu berbentuk kilat, dua corong tegak di bampar, grafik kilat biru di sisi, bar lampu penuh di belakang dan tiga ekzos tengah
function jebat(b,R,F,taper){
  const blk='#131219', gry='#3c3a47', stl='#c8ccd6', led='#f4fbff', red='#ff2a3c', S=[-1,1];
  // muka petak: dahi rata menegak, bingkai gril dalam, lampu kotak dan bampar bertingkat. cu = lengkung kecil di hujung
  const K=.05, cu=z=>K*Math.pow(Math.abs(z)/.82,2.2), kb=(x,y,z,w,h,d,c,m,p)=>b.box(x-cu(z),y,z,w,h,d,c,m,p);
  lapis(b,F-.3,F+.05,.16,.4,.92,'#fff',1,45,K); lapis(b,F-.3,F+.0,.4,.76,.91,blk,0,18,K); lapis(b,F-.3,F+.055,.755,.815,.915,'#fff',1,44,K); lapis(b,F-.3,F+.03,.815,.87,.9,'#fff',1,43,K,-.9,F-.05); lapis(b,F-.3,F+.075,.385,.425,.92,'#fff',1,46,K);
  // gril: jaring petak berselang, bingkai dan palang tengah
  for(let r=0;r<4;r++) for(let i=-5;i<=5;i++){ const z=i*.088+(r%2?.044:0); if(Math.abs(z)<.46) b.box(F+.012,.468+r*.075,z,.03,.05,.066,gry,0,19); }
  for(const y of[.437,.742]) b.box(F+.04,y,0,.05,.026,1.0,stl,0,20); for(const s of S) b.box(F+.04,.59,s*.49,.05,.33,.026,stl,0,20); b.box(F+.045,.59,0,.04,.05,.95,'#fff',1,21); b.box(F+.07,.59,.3,.015,.06,.13,red,0,22);
  // bampar: corong tengah berbilah, plat, bibir bawah dan cangkuk tunda
  b.box(F+.045,.27,0,.03,.17,.84,blk,0,47); for(let k=0;k<3;k++) b.box(F+.06,.215+k*.055,0,.025,.016,.8,gry,0,48); b.box(F+.08,.3,0,.015,.085,.34,'#f4f1ea',0,22); lapis(b,F-.3,F+.1,.1,.155,.93,blk,0,49,K); lapis(b,F-.3,F+.13,.1,.115,.9,gry,0,50,K); b.box(F+.1,.2,-.33,.09,.035,.05,red,0,51);
  // bonet: garis panel hujung dan pin pengunci
  for(const s of S) b.box(F-.2,.9,s*.6,.05,.025,.05,stl,0,33);
  for(const s of S){
    // lampu kotak: bingkai, dua mata petak bercincin dan jalur LED di atas
    kb(F+.02,.59,s*.7,.04,.31,.36,gry,0,23); kb(F+.03,.59,s*.7,.04,.27,.32,blk,0,24);
    for(let i=0;i<2;i++){ const z=s*(.62+i*.16); kb(F+.045,.56,z,.035,.15,.14,'#5a5866',0,25); kb(F+.075,.56,z,.04,.11,.1,'#ffffff',2,16); }
    b.box(F+.07,.685,s*.7,.05,.045,.32,led,2,16,(x,y,z)=>[x-cu(z),y+Math.max(0,Math.abs(z)-.68)*.18,z]); kb(F+.05,.468,s*.7,.03,.026,.3,'#ff9a2a',2,17);
    b.box(F-.13,.6,s*.915,.2,.07,.02,'#ff9a2a',2,17);
    // corong petak di tepi bampar dengan bilah dan lampu kabus
    kb(F+.04,.275,s*.71,.03,.17,.3,blk,0,47); kb(F+.06,.275,s*.6,.03,.17,.02,gry,0,48); kb(F+.06,.29,s*.73,.03,.075,.1,'#fff1b8',2,26); kb(F+.055,.205,s*.72,.025,.018,.22,gry,0,48);
    // pinggul kembung
    flare(b,1.42,.37,s,.41,.53,.78,.97,.1); flare(b,-1.27,.38,s,.42,.58,.78,1.03,.2);
    // garis bahu yang melonjak di belakang pintu, lekuk sisi, skirt
    b.add(ext([[.98,.79],[-.5,.77],[-.78,.86],[-1.75,.86],[-1.75,.83],[-.76,.83],[-.5,.74],[.98,.76]],s>0?.82:-.845,s>0?.845:-.82),'#fff',1,36);
    b.add(ext([[.94,.62],[.72,.62],[.6,.44],[.86,.44]],s>0?.82:-.85,s>0?.85:-.82),blk,0,35); for(let i=0;i<2;i++) b.box(.77,.5+i*.06,s*.853,.17,.016,.012,gry,0,34);
    b.add(ext([[-.74,.13],[.96,.13],[.98,.19],[-.72,.21]],s>0?.8:-.965,s>0?.965:-.8),blk,0,45);
    // belakang: lampu mendatar, tebal di dalam dan meruncing naik ke luar
    b.box(R-.04,.74,s*.58,.1,.2,.54,blk,0,18); b.box(R-.1,.735,s*.42,.03,.12,.18,red,2,16); b.box(R-.1,.735,s*.66,.03,.05,.32,red,2,16,(x,y,z)=>[x,y+Math.max(0,Math.abs(z)-.52)*.22,z]); b.box(R-.1,.675,s*.66,.03,.028,.24,'#ffb347',2,17);
    b.box(R-.05,.36,s*.8,.06,.13,.05,blk,0,48); for(const z of[.42,.57]){ tube(b,R-.1,.24,s*z,.062,.14,stl,0,57); tube(b,R-.175,.24,s*z,.045,.01,'#07070a',0,58); }
  }
  b.box(R-.03,.74,0,.06,.12,.66,gry,0,21); lapis(b,R+.24,R-.07,.26,.6,.88,'#fff',1,45,-.1); b.box(R-.04,.21,0,.14,.14,1.36,blk,0,49); b.box(R-.105,.48,0,.02,.1,.38,'#f4f1ea',0,22);
  // bonet: bonjol kuasa di tengah dan dua celah haba
  b.add(ext([[.82,.9],[1.4,.9],[2.04,.87],[1.98,.925],[1.4,.96],[.94,.96]],-.3,.3),'#fff',1,31); for(const s of S) b.add(ext([[.9,.9],[1.4,.905],[2.02,.88],[2.0,.9],[1.4,.93],[.94,.93]],s*.62-.02,s*.62+.02),'#fff',1,30); for(const s of S) b.box(1.12,.962,s*.18,.3,.012,.11,blk,0,32); 
}
function rancak(b,R,F,taper){
  const blk='#131219', gry='#3c3a47', red='#e8303a', led='#f4fbff', stl='#c8ccd6', S=[-1,1];
  // bampar padu, mulut trapezium lebar di bawah, celah nipis di atas
  lapis(b,F-.26,F+.07,.2,.56,.9,'#fff',1,45,.2); lapis(b,F-.26,F+.045,.56,.63,.86,blk,0,18,.2); b.box(F+.05,.6,0,.02,.018,.74,red,0,48);
  b.add(ext([[-.44,.46],[-.6,.22],[.6,.22],[.44,.46]],-.03,.03).rotateY(Math.PI/2).translate(F+.05,0,0),blk,0,46); for(let i=0;i<3;i++) b.box(F+.085,.27+i*.065,0,.015,.018,.98-i*.1,gry,0,47); b.box(F+.095,.42,0,.015,.075,.34,'#f4f1ea',0,22);
  lapis(b,F-.26,F+.085,.12,.19,.9,blk,0,49,.2);
  for(const s of S){
    // lampu bersiku: panel gelap naik ke fender, tiga petak LED dan garis siang
    b.add(ext([[F-.5,.72],[F-.36,.785],[F-.06,.7],[F+.01,.62],[F-.1,.585],[F-.34,.64]],s>0?.5:-.845,s>0?.845:-.5),blk,0,18,(x,y,z)=>[x-Math.max(0,Math.abs(z)-.55)*.2,y,z]);
    for(let i=0;i<3;i++) b.box(F-.012-i*.03,.655+i*.006,s*(.55+i*.1),.05,.06,.07,led,2,16); b.box(F-.02,.603,s*.66,.05,.018,.3,led,2,16,(x,y,z)=>[x-Math.max(0,Math.abs(z)-.55)*.2,y,z]); b.box(F-.27,.7,s*.848,.16,.03,.012,'#ff9a2a',2,17);
    // kabus dan salur udara tegak
    b.box(F+.035,.35,s*.75,.05,.19,.1,blk,0,46); b.box(F+.065,.41,s*.75,.015,.035,.07,'#fff1b8',2,24);
    flare(b,1.22,.37,s,.41,.51,.76,.94,.11); flare(b,-1.2,.37,s,.41,.52,.76,.95,.12);
    // sisi: lipatan bahu dan skirt nipis
    b.add(ext([[-1.5,.8],[1.0,.72],[1.0,.745],[-1.5,.832]],s>0?.8:-.822,s>0?.822:-.8),'#fff',1,36); b.add(ext([[-.72,.13],[.74,.13],[.76,.19],[-.7,.22]],s>0?.78:-.935,s>0?.935:-.78),blk,0,45);
    // tiang belakang hitam supaya bumbung nampak terapung
    b.box(-1.66,1.12,s*.752,.06,.34,.02,blk,0,28,taper);
    // belakang: hujung bar lampu berbentuk kait
    b.box(R-.012,.83,s*.6,.05,.13,.42,blk,0,18); b.box(R-.042,.865,s*.6,.02,.028,.4,'#ff2a3c',2,16); b.box(R-.042,.81,s*.77,.02,.1,.04,'#ff2a3c',2,16); b.box(R-.042,.795,s*.56,.02,.026,.18,'#ffb347',2,17); b.box(R-.03,.36,s*.7,.03,.12,.07,blk,0,48);
  }
  b.box(R-.02,.865,0,.04,.04,.8,blk,0,18); b.box(R-.042,.865,0,.02,.014,.8,'#ff2a3c',2,16);
  // belakang: plat, bampar dan ekzos tengah
  b.box(R-.06,.36,0,.16,.3,1.66,'#fff',1,45); b.box(R-.09,.24,0,.14,.12,1.1,blk,0,49); b.box(R-.15,.5,0,.015,.09,.36,'#f4f1ea',0,22); for(const z of[-.09,.09]){ tube(b,R-.15,.25,z,.055,.12,stl,0,57); tube(b,R-.215,.25,z,.04,.01,'#07070a',0,58); }
  // bumbung sewarna badan, brek ketiga di hujung bumbung
  b.add(ext([[-1.765,1.19],[-1.6,1.41],[-1.33,1.497],[-.4,1.542],[-.09,1.5],[-.1,1.47],[-.4,1.5],[-1.32,1.45],[-1.57,1.37],[-1.72,1.16]],-.79,.79),'#fff',1,13,taper);
  b.box(-1.665,1.345,0,.03,.03,.34,'#ff2a3c',2,16);
}
function halilintar(b,R,F,taper){
  const blk='#131219', gry='#3a3946', stl='#c8ccd6', led='#eafcff', red='#ff2a3c', ylw='#ffd84a', S=[-1,1];
  const kilat=(x,y,z,k,c,m,p)=>b.add(ext([[.1,.5],[-.28,-.04],[-.04,-.04],[-.16,-.5],[.28,.1],[.04,.1],[.26,.5]].map(([u,v])=>[u*k,v*k]),-.012,.012).rotateY(Math.PI/2).translate(x,y,z),c,m,p);
  // depan: bampar padu melengkung, mulut lebar rendah, celah nipis antara lampu
  lapis(b,F-.28,F+.09,.17,.53,.9,'#fff',1,45,.22); lapis(b,F-.28,F+.05,.53,.6,.87,blk,0,18,.22); lapis(b,F-.28,F+.1,.11,.17,.89,blk,0,49,.22); kilat(F+.06,.62,0,.13,ylw,2,21);
  b.add(ext([[-.5,.41],[-.62,.2],[.62,.2],[.5,.41]],-.03,.03).rotateY(Math.PI/2).translate(F+.07,0,0),blk,0,46); for(let k=0;k<2;k++) b.box(F+.105,.265+k*.07,0,.015,.018,1.02-k*.08,gry,0,47); b.box(F+.11,.35,0,.015,.07,.34,'#f4f1ea',0,22);
  for(const s of S){
    // lampu depan bentuk kilat: dua jalur LED patah dalam panel gelap
    b.add(ext([[F-.52,.7],[F-.34,.755],[F-.05,.69],[F+.02,.6],[F-.12,.56],[F-.34,.61]],s>0?.46:-.85,s>0?.85:-.46),blk,0,18,(x,y,z)=>[x-Math.max(0,Math.abs(z)-.52)*.24,y,z]);
    b.box(F-.01,.665,s*.72,.05,.04,.2,led,2,16,(x,y,z)=>[x-Math.max(0,Math.abs(z)-.52)*.24,y,z]); b.box(F+.02,.632,s*.63,.05,.09,.045,led,2,16); b.box(F+.035,.6,s*.55,.05,.04,.18,led,2,16); b.box(F-.27,.67,s*.853,.16,.03,.012,'#ff9a2a',2,17);
    // salur udara tepi bampar
    b.add(ext([[F+.02,.42],[F+.09,.36],[F+.09,.22],[F-.0,.22]],s>0?.72:-.84,s>0?.84:-.72),blk,0,48);
    // fender berotot ikut badan
    flare(b,1.33,.37,s,.41,.53,.76,.97,.11); flare(b,-1.27,.37,s,.41,.55,.76,1.0,.14);
    // sisi: garis bahu tajam, lekuk pintu ke corong depan roda belakang, skirt nipis
    b.add(ext([[-1.5,.755],[1.02,.7],[1.02,.725],[-1.5,.79]],s>0?.8:-.825,s>0?.825:-.8),'#fff',1,36);
    b.add(ext([[.62,.3],[-.5,.36],[-.74,.6],[-.74,.32],[-.5,.25],[.62,.26]],s>0?.8:-.832,s>0?.832:-.8),blk,0,35); b.add(ext([[-.76,.13],[.84,.13],[.86,.18],[-.74,.21]],s>0?.78:-.955,s>0?.955:-.78),blk,0,45);
    b.box(.83,.62,s*.835,.12,.035,.02,blk,0,34,(x,y,z)=>[x+(y-.62)*.8,y,z]);
    // lampu belakang bentuk kilat, bersambung bar tengah
    b.box(R-.04,.69,s*.6,.1,.22,.46,blk,0,18); b.box(R-.1,.75,s*.5,.03,.045,.3,red,2,16); b.box(R-.1,.695,s*.635,.03,.12,.05,red,2,16); b.box(R-.1,.64,s*.725,.03,.045,.2,red,2,16); b.box(R-.1,.635,s*.5,.03,.03,.16,'#ffb347',2,17);
    b.box(R-.06,.36,s*.82,.06,.14,.05,blk,0,48);
  }
  b.box(R-.04,.745,0,.1,.09,.8,blk,0,18); b.box(R-.1,.75,0,.03,.022,.74,red,2,16); kilat(R-.075,.62,0,.13,ylw,2,21);
  // belakang: bampar sewarna, plat, bahagian bawah hitam dan dua ekzos
  lapis(b,R+.24,R-.07,.24,.54,.87,'#fff',1,45,-.12); b.box(R-.04,.2,0,.14,.13,1.3,blk,0,49); b.box(R-.105,.44,0,.02,.09,.36,'#f4f1ea',0,22); for(const z of[-.4,.4]){ tube(b,R-.1,.22,z,.075,.12,stl,0,57); tube(b,R-.165,.22,z,.055,.01,'#07070a',0,58); }
  // bilah cermin belakang
  for(let k=0;k<4;k++) b.box(-1.18-k*.1,1.13-k*.05,0,.05,.02,.8,blk,0,41);
}
// Senja 71: coupe retro rekaan sendiri. Lampu kapsul kuning tunggal dengan gril tegak penuh, tiga jalur matahari terbenam naik ke pinggul, bilah menutup cermin belakang dan enam lampu petak
function senja(b,R,F,taper){
  const blk='#17161c', gry='#4a4854', crm='#dfe3ea', sun=['#f2b02e','#e0662a','#8b2f4b'];
  b.box(F-.03,.55,0,.08,.17,1.56,blk,0,18); for(let i=-6;i<7;i++) b.box(F+.02,.55,i*.06,.03,.13,.018,crm,0,19); b.box(F+.02,.645,0,.05,.02,1.58,crm,0,20);
  for(const s of[-1,1]){ b.box(F+.015,.55,s*.6,.04,.135,.32,crm,0,21); b.box(F+.03,.55,s*.6,.04,.1,.27,'#ffd76a',2,16); b.box(F+.055,.55,s*.6,.012,.1,.02,gry,0,21); b.box(F-.06,.55,s*.8,.16,.07,.05,'#ff8a1f',2,17); }
  // bampar krom terbelah, bibir dan plat
  for(const s of[-1,1]) b.box(F+.05,.39,s*.55,.1,.07,.56,crm,0,45); b.box(F+.03,.37,0,.05,.1,.42,'#f4f1e6',0,22); b.box(F+.0,.25,0,.06,.1,1.1,blk,0,18); b.box(F+.03,.14,0,.32,.045,1.74,blk,0,46);
  // bonet: tulang tengah dan bilah
  b.add(ext([[.86,.82],[1.94,.72],[1.9,.745],[.92,.855]],-.07,.07),'#fff',1,31); for(const s of[-1,1]) for(let i=0;i<4;i++) b.box(1.0+i*.09,.815-i*.0085,s*.34,.045,.018,.26,blk,0,32);
  for(const s of[-1,1]){
    flare(b,1.36,.35,s,.4,.54,.74,.96,.1); flare(b,-1.26,.36,s,.4,.6,.74,1.03,.18);
    b.add(ext([[-.74,.12],[.86,.12],[.86,.19],[-.74,.22]],s>0?.78:-.93,s>0?.93:-.78),blk,0,45);
    // tiga jalur menaik ke pinggul
    sun.forEach((c,i)=>{ const y=.36+i*.062; b.add(ext([[.84,y],[.84,y+.045],[-.72,y+.185],[-.72,y+.12]],s>0?.818:-.832,s>0?.832:-.818),c,0,36+i); });
    for(let i=0;i<3;i++) b.box(-1.3-i*.12,.885-i*.03,s*.715,.05,.05,.03,blk,0,28);
    b.box(R-.0,.61,s*.52,.06,.13,.66,blk,0,18); for(let i=0;i<3;i++){ b.box(R-.03,.61,s*(.3+i*.2),.04,.1,.16,i===1?'#ff9a2a':'#e0242a',2,16); }
    b.box(R-.04,.4,s*.55,.1,.07,.56,crm,0,45); tube(b,R-.08,.2,s*.26,.055,.26,crm); tube(b,R-.21,.2,s*.26,.038,.02,'#07070a');
  }
  // bilah cermin belakang dan ekor pendek
  for(let i=0;i<6;i++) b.box(-.94-i*.13,1.168-i*.046,0,.09,.024,1.0+i*.015,blk,0,41); b.add(ext([[R+.34,.85],[R-.02,.97],[R-.05,.92],[R+.04,.79]],-.72,.72),'#fff',1,42); b.box(R-.04,.955,0,.025,.025,1.44,blk,0,43);
  b.box(R-.02,.61,0,.03,.1,.36,'#f4f1e6',0,19); b.box(R-.0,.27,0,.08,.14,1.3,blk,0,18);
}
// Rentap 26: sedan empat pintu serba hitam rekaan sendiri. Gril lebar berjaring senget, lampu condong, bibir depan, skirt, lampu belakang penuh, empat ekzos dan tiada spoiler
function benua(b,R,F,taper){
  const blk='#111118', gry='#3d3c48', dk='#26252e', led='#eafcff', chr='#dfe3ea', smk='#8b1a26', red='#ff2f3d';
  const lk=(z,k=.3)=>k*Math.pow(Math.abs(z)/.82,2.2);
  const muka=(x0,x1,y0,y1,w,c,m,p,k=.3)=>{ const n=22; for(let i=0;i<n;i++){ const z0=-w+2*w*i/n; b.add(ext([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],z0,z0+2*w/n),c,m,p,(x,y,z)=>[x-lk(z,k)*(x>x0+.01?1:.2),y,z]); } };
  muka(F-.4,F+.05,.44,.62,.83,'#fff',1,45); muka(F-.4,F+.06,.2,.44,.83,'#fff',1,45);
  for(const [o,y0,y1] of[[.02,.62,.66],[-.02,.66,.695],[-.09,.695,.722],[-.18,.722,.745]]) muka(F-.45,F+o,y0,y1,.81,'#fff',1,45,.3);
  // gril lebar dengan jaring senget, bingkai bawah berkilat
  muka(F-.3,F+.075,.43,.63,.45,blk,0,18,.3);
  for(let j=0;j<3;j++) for(let i=-4;i<5;i++){ const z=i*.095+(j%2?.047:0); if(Math.abs(z)<.43) b.box(F+.082-lk(z),.465+j*.062,z,.02,.022,.055,gry,0,19,(x,y,q)=>[x,y+(q-z)*.35,q]); }
  muka(F-.3,F+.095,.405,.43,.47,'#fff',1,47); b.box(F+.095,.665,0,.03,.03,.12,chr,0,21);
  // bampar: lubang udara bawah dan bibir dua tingkat
  muka(F-.3,F+.075,.2,.29,.48,blk,0,18,.26); for(let i=-3;i<4;i++) b.box(F+.07-lk(i*.13,.22),.245,i*.13,.03,.07,.025,gry,0,19);
  muka(F-.3,F+.15,.1,.135,.9,blk,0,46); muka(F-.3,F+.115,.15,.175,.88,dk,0,46);
  for(const s of[-1,1]){
    const ld=(z0,z1,y0,y1,d,o,c,m,p)=>{ const n=8; for(let i=0;i<n;i++) b.add(ext([[F-.25,y0],[F+o,y0],[F+o,y1],[F-.25,y1]],0,1),c,m,p,(x,y,q)=>{ const f=(i+(s>0?q:1-q))/n, z=z0+(z1-z0)*f; return [x-lk(z)*(x>F-.1?1:.2),y+d*f,s*z]; }); };
    // lampu utama condong ke belakang dengan jalur siang dan dua mata
    ld(.46,.835,.545,.64,.055,.075,blk,0,18); ld(.47,.835,.605,.645,.055,.095,led,2,16); ld(.54,.65,.55,.595,.05,.09,'#bfe6f5',2,17); ld(.69,.8,.55,.595,.055,.09,'#bfe6f5',2,17);
    // lubang tepi bampar dengan bilah berbentuk tanda semak
    ld(.55,.83,.22,.37,0,.07,blk,0,22); ld(.57,.68,.31,.345,-.06,.09,chr,0,16); ld(.68,.82,.25,.285,.1,.09,chr,0,16);
    flare(b,1.42,.35,s,.4,.52,.74,.93,.05); flare(b,-1.34,.35,s,.4,.56,.74,.95,.07);
    // skirt sisi, garis bahu, pemegang pintu
    b.add(ext([[-.88,.1],[.98,.1],[.94,.165],[-.86,.165]],s>0?.78:-.92,s>0?.92:-.78),blk,0,45); b.add(ext([[-.9,.165],[-.62,.165],[-.86,.27]],s>0?.8:-.88,s>0?.88:-.8),blk,0,46);
    b.add(ext([[.86,.755],[-1.0,.835],[-1.0,.855],[.86,.78]],s>0?.81:-.838,s>0?.838:-.81),'#fff',1,39); b.add(ext([[.8,.34],[-.8,.4],[-.8,.42],[.8,.365]],s>0?.81:-.834,s>0?.834:-.81),'#fff',1,38);
    for(const x of[-.8,-.06]) b.box(x,.77,s*.83,.17,.024,.02,gry,0,14);
    // empat hujung ekzos
    for(const z of[.5,.665]){ b.add(new T.CylinderGeometry(.068,.068,.16,12).rotateZ(Math.PI/2).translate(R-.1,.25,s*z),chr,0,48); b.add(new T.CylinderGeometry(.05,.05,.17,12).rotateZ(Math.PI/2).translate(R-.102,.25,s*z),'#08080c',0,49); }
    // pemantul bampar
    b.box(R-.045,.43,s*.62,.03,.03,.26,smk,0,24);
  }
  // cermin bumbung
  b.add(ext([[-.62,1.302],[-.3,1.325],[.06,1.29],[.06,1.275],[-.3,1.305],[-.62,1.285]],-.42,.42),'#0d0e15',3,13,taper); b.box(-.92,1.265,0,.16,.05,.03,blk,0,29,(x,y,z)=>[x,y+(x+.92)*.3,z]);
  // bonet: dua lipatan bertemu ke hidung
  for(const s of[-1,1]) b.add(ext([[1.1,.868],[1.5,.838],[1.8,.772],[1.98,.73],[1.98,.7],[1.8,.74],[1.5,.8],[1.1,.84]],s*.46-.02,s*.46+.02),'#fff',1,31,(x,y,z)=>[x,y,z*(1.35-(x-1.1)*.55)]);
  // belakang: but rata tanpa spoiler, jalur lampu penuh melebar di hujung, penyebar dengan lampu tengah
  b.box(R-.03,.775,0,.05,.15,1.54,blk,0,18); b.box(R-.06,.805,0,.03,.05,1.52,red,2,16);
  for(const s of[-1,1]){ b.add(ext([[0,-.075],[.0,.05],[.36,.05],[.36,-.0]],-.015,.015).rotateY(-Math.PI/2).scale(1,1,s>0?-1:1).translate(R-.052,.77,s*.77),smk,0,17); for(let i=0;i<3;i++) b.box(R-.07,.755,s*(.7-i*.075),.02,.075-.01*i,.045,red,2,16); }
  b.box(R-.04,.585,0,.02,.1,.4,'#f4f1e6',0,25); b.box(R-.02,.25,0,.1,.24,1.56,blk,0,46); b.box(R-.05,.125,0,.16,.03,1.66,dk,0,47);
  for(const z of[-.3,-.15,.15,.3]) b.box(R-.08,.2,z,.18,.15,.025,gry,0,44); b.box(R-.09,.235,0,.04,.11,.075,red,2,24,(x,y,z)=>[x,y,z*(1+(y-.235)*4)]);
}
// Taufan RS: coupe rali rekaan sendiri. Lampu segi tiga berlapis, empat lampu rali di bampar, corong bumbung, grafik gunung di sisi dan sayap bertiang tengah
function taufan(b,R,F,taper){
  const blk='#15141b', gry='#3f3d49', pur='#6a45b8', wht='#f4f1ea', stl='#c8ccd6';
  b.box(F-.04,.61,0,.09,.17,1.5,blk,0,18); for(let j=0;j<2;j++) for(let i=-3;i<4;i++) b.box(F+.01,.585+j*.06,i*.1+(j?.05:0),.02,.03,.07,gry,0,19);
  for(const s of[-1,1]){ b.add(ext([[0,0],[.34,.0],[.34,.13]],-.02,.02).rotateY(-Math.PI/2).scale(1,1,s).translate(F+.025,.585,s*.42),'#f4fbff',2,16); b.box(F+.02,.55,s*.59,.04,.022,.36,pur,2,17); b.box(F-.1,.62,s*.775,.2,.08,.04,'#ff9a2a',2,17); }
  // bampar dalam dengan empat lampu rali
  b.add(ext([[F-.14,.52],[F+.1,.48],[F+.12,.2],[F-.14,.18]],-.86,.86),'#fff',1,45); b.box(F+.115,.33,0,.03,.19,1.24,blk,0,46); for(const z of[-.45,-.17,.17,.45]){ tube(b,F+.13,.34,z,.105,.06,blk,0,20); tube(b,F+.165,.34,z,.082,.02,'#fff1b8',2,16); }
  b.box(F+.05,.13,0,.4,.04,1.86,blk,0,48); b.box(F+.24,.13,0,.02,.025,1.7,pur,0,49); for(const s of[-1,1]) b.box(F-.04,.28,s*.9,.3,.05,.12,blk,0,48); b.box(F+.13,.49,0,.015,.07,.34,wht,0,22);
  // bonet: corong lebar dan dua kisi
  b.add(ext([[.98,.855],[1.46,.82],[1.46,.9],[1.36,.92]],-.29,.29),'#fff',1,31); b.box(1.465,.865,0,.02,.055,.5,'#07070a',0,32); for(const s of[-1,1]) for(let i=0;i<3;i++) b.box(1.24+i*.12,.846-i*.009,s*.52,.06,.02,.24,blk,0,33);
  for(const s of[-1,1]){
    flare(b,1.34,.36,s,.41,.55,.74,.98,.12); flare(b,-1.28,.36,s,.41,.56,.74,1.0,.14);
    b.add(ext([[-.8,.12],[.86,.12],[.86,.2],[-.8,.23]],s>0?.78:-.96,s>0?.96:-.78),blk,0,45); b.box(.03,.225,s*.955,1.5,.018,.02,pur,0,46);
    // banjaran gunung
    const f=(p,c,z,k)=>b.add(ext(p,s>0?z:-z-.01,s>0?z+.01:-z),c,0,k); f([[.8,.3],[.52,.52],[.36,.42],[.08,.66],[-.2,.44],[-.36,.55],[-.74,.3]],pur,.818,36); f([[.16,.59],[.08,.66],[-.01,.585],[.05,.56],[.09,.6]],wht,.829,37); f([[.59,.465],[.52,.52],[.45,.475],[.52,.46]],wht,.829,37);
    b.box(-1.28-.52,.15,s*.88,.03,.22,.2,pur,0,35); b.box(R-.0,.72,s*.56,.06,.14,.46,blk,0,18); for(let i=0;i<2;i++) b.box(R-.03,.695+i*.05,s*(.56-i*.03),.04,.026,.4-i*.06,'#ff2f3d',2,16); b.box(R-.03,.72,s*.76,.04,.09,.05,'#ff9a2a',2,17);
    b.add(ext([[-1.72,1.22],[-2.24,1.18],[-2.28,1.42],[-1.86,1.4]],s>0?.8:-.835,s>0?.835:-.8),pur,0,42);
  }
  b.add(ext([[-1.62,.9],[-1.86,.9],[-2.16,1.32],[-1.92,1.32]],-.07,.07),blk,0,42); for(const s of[-1,1]) b.add(ext([[-1.74,.9],[-1.86,.9],[-2.12,1.32],[-2.0,1.32]],s*.5-.02,s*.5+.02),blk,0,42);
  b.box(-2.05,1.33,0,.38,.045,1.6,'#fff',1,43,(x,y,z)=>[x,y-(x+2.05)*.18,z]); b.box(-2.23,1.375,0,.03,.05,1.6,blk,0,44);
  // corong bumbung dan sirip kecil
  b.add(ext([[.0,1.28],[-.46,1.27],[-.4,1.35],[-.06,1.38]],-.2,.2),blk,0,41); b.box(-.03,1.335,0,.02,.06,.32,'#07070a',0,44); for(let i=0;i<5;i++) b.box(-.95,1.285,-.44+i*.22,.13,.06,.03,blk,0,41);
  b.box(R-.02,.32,0,.12,.26,1.46,blk,0,18); for(let i=-2;i<3;i++) b.box(R-.09,.21,i*.2,.2,.15,.03,gry,0,47); b.box(R-.02,.56,0,.03,.1,.38,wht,0,19); tube(b,R-.08,.28,-.56,.1,.22,stl); tube(b,R-.195,.28,-.56,.07,.02,'#07070a');
}
// Kubik X: 4x4 kotak mini rekaan sendiri. Lampu piksel empat petak dengan bilah cahaya, fender bersudut berbolt, tiang belakang bersirip, tangga sisi dan sayap bumbung
function kubik(b,R,F,taper){
  const blk='#15141a', gry='#3f3d48', stl='#ccd0da', led='#eafcff', red='#ff2f3d', ylw='#ffcf33';
  // muka: panel gelap, lampu piksel 2x2 dan bilah cahaya
  b.box(F-.03,.72,0,.08,.25,1.6,blk,0,18); for(const s of[-1,1]){ for(let i=0;i<2;i++) for(let j=0;j<2;j++) b.box(F+.02,.67+j*.1,s*(.56+i*.12),.04,.075,.09,led,2,16); b.box(F+.015,.72,s*.78,.05,.18,.04,'#ff9a2a',2,17); } b.box(F+.02,.785,0,.03,.022,.92,led,2,16); for(let i=-4;i<5;i++) b.box(F+.015,.685,i*.1,.03,.11,.045,gry,0,19);
  // bampar tebal sewarna badan, dua mulut serong dan plat bawah
  b.add(ext([[F-.2,.6],[F+.14,.56],[F+.17,.36],[F+.06,.17],[F-.2,.17]],-.9,.9),'#fff',1,45); b.box(F+.165,.37,0,.03,.17,.78,blk,0,46); for(let i=-2;i<3;i++) b.box(F+.185,.37,i*.15,.012,.15,.03,gry,0,47); for(const s of[-1,1]){ b.add(ext([[-.1,-.1],[.1,-.1],[.14,.1],[-.03,.1]],-.02,.02).rotateY(Math.PI/2).scale(1,1,s).translate(F+.165,.38,s*.64),blk,0,46); b.box(F+.185,.44,s*.63,.02,.035,.12,ylw,2,17); }
  b.box(F+.05,.13,0,.34,.045,1.86,blk,0,48); b.box(F+.2,.13,0,.03,.02,1.7,ylw,0,49); b.box(F+.19,.49,0,.015,.09,.36,'#f4f1e6',0,20); for(const s of[-1,1]) b.box(F+.19,.24,s*.24,.05,.07,.07,red,0,50);
  // bonet: panel tengah timbul dengan empat bilah
  b.add(ext([[.72,.93],[1.52,.905],[1.44,.96],[.8,.985]],-.36,.36),'#fff',1,31); for(let i=0;i<4;i++) b.box(.96+i*.1,.988-i*.0045,0,.05,.014,.5,blk,0,32); for(const s of[-1,1]) b.box(1.1,.945,s*.62,.7,.02,.05,blk,0,33);
  for(const s of[-1,1]){
    // fender bersudut lebar dengan bibir hitam dan bolt
    for(const ax of[-1.13,1.13]){ const inn=Array.from({length:9},(_,i)=>{ const a=-.18+(Math.PI+.36)*i/8; return [ax+Math.cos(a)*.42,.38+Math.sin(a)*.42]; }); b.add(ext([[ax-.62,.24],[ax-.56,.66],[ax-.36,.87],[ax+.36,.87],[ax+.56,.66],[ax+.62,.24],[ax+.44,.24],...inn,[ax-.44,.24]],s>0?.76:-1.04,s>0?1.04:-.76),'#fff',1,55); b.add(ext([[ax-.62,.22],[ax-.56,.64],[ax-.36,.85],[ax+.36,.85],[ax+.56,.64],[ax+.62,.22],[ax+.55,.22],[ax+.5,.62],[ax+.33,.79],[ax-.33,.79],[ax-.5,.62],[ax-.55,.22]],s>0?1.035:-1.065,s>0?1.065:-1.035),blk,0,56); for(const [u,v] of[[-.53,.5],[-.44,.72],[0,.82],[.44,.72],[.53,.5]]) b.box(ax+u,v,s*1.07,.04,.04,.02,stl,0,57); }
    // pijak kaki, ekzos sisi
    b.box(0,.2,s*.95,1.06,.09,.2,blk,0,45); b.box(0,.25,s*1.0,1.0,.02,.12,gry,0,46); for(const z of[0,.11]) tube(b,-.42+z*1.0,.3,s*.98,.045,.2,stl,0,58);
    // garis pintu, bilah tiang belakang
    b.box(-.1,.905,s*.785,1.5,.035,.03,blk,0,27); for(let i=0;i<3;i++) b.box(-.87,1.08+i*.11,s*.752,.1,.05,.02,blk,0,28);
    // rel bumbung dan lampu belakang piksel menegak
    b.box(-.7,1.6,s*.6,1.7,.04,.05,blk,0,34); for(const x of[-1.45,-.7,.05]) b.box(x,1.565,s*.6,.07,.06,.06,blk,0,34); b.box(R-.0,.92,s*.7,.05,.5,.17,blk,0,18); for(let i=0;i<4;i++) b.box(R-.03,.75+i*.115,s*.7,.03,.08,.12,i===3?'#ff9a2a':red,2,16);
    // sayap bumbung
    b.add(ext([[-1.5,1.5],[-1.98,1.5],[-2.04,1.7],[-1.62,1.62]],s>0?.7:-.735,s>0?.735:-.7),blk,0,42);
  }
  b.add(ext([[-1.68,1.47],[-1.6,1.54],[.16,1.562],[.3,1.52],[.3,1.54],[.17,1.585],[-1.6,1.563],[-1.69,1.49]],-.68,.68),blk,0,13,taper);
  b.box(-1.8,1.64,0,.4,.04,1.42,blk,0,43,(x,y,z)=>[x,y-(x+1.8)*.16,z]); b.box(-1.99,1.68,0,.03,.05,1.4,ylw,0,44); for(const z of[-.42,-.14,.14,.42]) b.box(.2,1.63,z,.1,.09,.2,led,2,36); b.box(.16,1.63,0,.05,.12,1.14,blk,0,35);
  // tangga sisi kiri dan bampar belakang
  for(const x of[-1.5,-1.26]) b.box(x,1.2,-.8,.03,.62,.03,stl,0,40); for(let i=0;i<4;i++) b.box(-1.38,.96+i*.16,-.8,.24,.03,.03,stl,0,40);
  b.add(ext([[R+.2,.6],[R-.12,.56],[R-.14,.24],[R+.2,.2]],-.88,.88),'#fff',1,45); b.box(R-.135,.34,0,.04,.18,1.1,blk,0,46); for(let i=-2;i<3;i++) b.box(R-.17,.27,i*.2,.1,.13,.03,gry,0,47); b.box(R-.03,.78,0,.03,.13,.42,'#f4f1e6',0,20); b.box(R-.02,1.12,0,.03,.34,1.0,blk,3,21); b.box(R-.165,.47,0,.015,.03,.7,red,2,16);
}
// Volta E: sedan elektrik. Muka tertutup dengan jalur cahaya melengkung, piksel cas, bumbung kaca penuh, skirt menyala dan ekor itik bersambung
function volta(b,R,F,taper){
  const blk='#121219', gry='#3a3a47', cy='#35e6ff', led='#eefcff', red='#ff2a4d', slv='#c9d0dc', lim='#b6ff4a';
  // pelan muka melengkung: pts = [x,z] dilihat dari atas
  const half=[[-.02,.9],[.03,.84],[.07,.72],[.1,.5],[.12,.25]], arc=(dx,w=1,cut=9)=>half.filter(p=>p[1]<=cut).map(([x,z])=>[F+x+dx,z*w]);
  const slab=(dx,w,y0,y1,c,m,k,back=.36)=>{ const h=arc(dx,w), P=[[F-back,.9*w],...h,[F+.125+dx,0],...h.slice().reverse().map(([x,z])=>[x,-z]),[F-back,-.9*w]]; b.add(ext(P,y0,y1).rotateX(-Math.PI/2),c,m,k); };
  const band=(dx,z0,z1,y0,y1,c,m,k)=>{ const X=z=>{ const h=[[.125,0],...half.slice().reverse().map(p=>[p[0],p[1]])]; z=Math.abs(z); for(let i=1;i<h.length;i++) if(z<=h[i][1]) return F+dx+h[i-1][0]+(h[i][0]-h[i-1][0])*(z-h[i-1][1])/(h[i][1]-h[i-1][1]); return F+dx-.02; }, N=Math.max(2,Math.round(Math.abs(z1-z0)/.1)), A=[],B=[]; for(let i=0;i<=N;i++){ const z=z0+(z1-z0)*i/N, x=X(z); A.push([x+.012,-z]); B.push([x-.05,-z]); } b.add(ext([...A,...B.reverse()],y0,y1).rotateX(-Math.PI/2),c,m,k); };
  const bolt=(x,y,k,c)=>b.add(ext([[.1,.5],[-.28,-.04],[-.04,-.04],[-.16,-.5],[.28,.1],[.04,.1],[.26,.5]].map(([u,v])=>[u*k,v*k]),-.012,.012).rotateY(Math.PI/2).translate(x,y,0),c,2,21);
  // muka licin: jalur cahaya melengkung yang turun di hujung, senyuman udara nipis
    slab(0,1,.2,.56,'#fff',1,45); slab(-.045,.985,.56,.655,'#fff',1,44,.42); slab(-.02,.99,.545,.6,blk,0,18);
    band(.0,-.84,.84,.562,.586,led,2,16); for(const s of[-1,1]){ band(.004,s*.66,s*.84,.5,.562,blk,0,18); band(.012,s*.68,s*.71,.43,.575,led,2,16); band(.012,s*.76,s*.785,.47,.575,led,2,16); band(.006,s*.55,s*.8,.25,.36,blk,0,48); band(.014,s*.57,s*.79,.25,.268,cy,2,47); }
    band(.004,-.46,.46,.24,.31,blk,0,46); for(let i=-4;i<5;i++) band(.012,i*.095-.028,i*.095+.028,.262,.288,Math.abs(i)<3?cy:gry,Math.abs(i)<3?2:0,47); bolt(F+.135,.497,.1,cy);
  slab(.03,1.0,.105,.14,blk,0,49); band(.045,-.8,.8,.112,.13,cy,2,50); band(.016,-.17,.17,.36,.43,'#f4f1ea',0,22);
  // bonet: dua tulang timbul sewarna badan
  for(const s of[-1,1]) b.add(ext([[1.16,.838],[1.72,.782],[2.0,.7],[2.0,.712],[1.72,.808],[1.26,.862]],s*.44-.05,s*.44+.05),'#fff',1,31);
  for(const s of[-1,1]){
    const f=(p,z,c,k,m=0)=>b.add(ext(p,s>0?z:-z-.012,s>0?z+.012:-z),c,m,k);
    flare(b,1.42,.36,s,.42,.48,.76,.94,.1); flare(b,-1.36,.37,s,.42,.55,.76,.99,.14);
    b.add(ext([[-.82,.11],[.9,.11],[.94,.19],[.4,.22],[-.7,.27],[-.86,.36]],s>0?.78:-.95,s>0?.95:-.78),blk,0,45); b.box(.04,.13,s*.958,1.5,.022,.014,cy,2,46);
    f([[.86,.5],[.3,.42],[-.78,.47],[-.78,.49],[.3,.445],[.84,.54]],.82,gry,36);
    // soket cas menyala pada fender hadapan, tiang belakang bersirip
    { const g=new T.CylinderGeometry(.06,.06,.02,14); g.rotateX(Math.PI/2); g.translate(.98,.66,s*.826); b.add(g,blk,0,33); const h=new T.TorusGeometry(.047,.011,5,16); h.translate(.98,.66,s*.84); b.add(h,s>0?lim:cy,2,34); } for(let i=0;i<4;i++) b.box(-1.68-i*.07,.985-i*.012,s*.72,.03,.07-i*.01,.03,blk,0,28);
    b.box(R-.03,.79,s*.73,.05,.15,.16,blk,0,18); for(let i=0;i<3;i++) b.box(R-.06,.745+i*.045,s*.735,.02,.026,.12,red,2,16); b.box(R+.1,.32,s*.88,.24,.03,.05,cy,2,48);
  }
  // bumbung kaca penuh dan garis tulang
  b.add(ext([[-1.6,1.085],[-1.36,1.194],[-.84,1.314],[-.22,1.344],[.2,1.284],[.2,1.304],[-.22,1.364],[-.85,1.334],[-1.37,1.214],[-1.6,1.115]],-.6,.6),'#161b2b',3,40,taper); b.box(-.4,1.35,0,.03,.02,1.1,slv,0,41); 
  // ekor
  b.add(ext([[R+.34,.95],[R-.06,1.05],[R-.09,1.02],[R+.08,.92]],-.74,.74),'#fff',1,24); b.box(R-.09,1.025,0,.02,.02,1.4,cy,2,25); b.box(R-.01,.8,0,.06,.075,1.62,blk,0,18); b.box(R-.045,.81,0,.02,.026,1.34,red,2,16);
  b.add(ext([[R+.2,.56],[R-.04,.54],[R-.07,.28],[R+.2,.2]],-.84,.84),'#fff',1,45); b.box(R-.06,.27,0,.09,.2,1.3,blk,0,46); for(let i=-3;i<4;i++) b.box(R-.12,.22,i*.18,.16,.14,.025,i%2?gry:cy,i%2?0:2,47); b.box(R-.06,.5,0,.03,.1,.42,'#f4f1ea',0,22);
}
// Daulat V12: sedan mewah. Gril tegak bercorak wajik songket, dua baris lampu nipis, garis krom penuh, bumbung hitam dan bar lampu belakang berwajik
function daulat(b,R,F,taper){
  const blk='#121118', gry='#3d3b47', crm='#e3e6ee', gld='#e8bd52', gd2='#a87a1c', red='#ff2a3c', led='#f4fbff';
  // gril
  const G=[[-.36,.27],[.36,.27],[.43,.6],[.34,.8],[-.34,.8],[-.43,.6]]; b.add(ext(G.map(([z,y])=>[z*1.09,y+(y-.54)*.09]),-.05,.05).rotateY(Math.PI/2).translate(F+.0,0,0),crm,0,18); b.add(ext(G,-.02,.02).rotateY(Math.PI/2).translate(F+.045,0,0),blk,0,19);
  for(let i=-3;i<4;i++) for(let j=0;j<5;j++){ const z=i*.115+(j%2?.0575:0), y=.335+j*.098; if(Math.abs(z)>.33+(y-.27)*.12-(y>.62?(y-.62)*.7:0)) continue; b.add(new T.BoxGeometry(.02,.056,.056).rotateX(Math.PI/4).translate(F+.07,y,z),(i+j)%2?gld:crm,0,20); }
  b.add(ext([[0,0],[.07,.05],[.0,.17],[-.07,.05]],-.012,.012).translate(F-.1,.845,0),gld,0,21); b.box(F-.1,.84,0,.14,.02,.05,crm,0,22);
  // lampu dua baris dan bampar
  for(const s of[-1,1]){ b.box(F-.02,.665,s*.65,.08,.19,.34,blk,0,18); b.box(F+.03,.715,s*.65,.02,.035,.3,led,2,16); b.box(F+.03,.635,s*.665,.02,.035,.27,led,2,16); b.box(F-.1,.675,s*.825,.2,.12,.025,led,2,17);
    b.box(F+.005,.36,s*.66,.05,.15,.3,blk,0,46); b.box(F+.03,.3,s*.66,.02,.02,.3,gld,0,47); b.box(F+.03,.4,s*.66,.02,.02,.3,crm,0,47); }
  b.box(F+.03,.17,0,.24,.05,1.76,blk,0,45); b.box(F+.14,.195,0,.02,.018,1.6,crm,0,46); b.box(F+.09,.22,0,.015,.075,.34,'#f4f1ea',0,23);
  // bonet: dua tulang dan garis krom tengah
  for(const s of[-1,1]) b.add(ext([[1.02,.9],[2.12,.85],[2.06,.868],[1.1,.922]],s*.34-.03,s*.34+.03),'#fff',1,31); b.box(1.58,.882,0,1.0,.014,.03,crm,0,32,(x,y,z)=>[x,y-(x-1.58)*.042,z]);
  for(const s of[-1,1]){
    const f=(p,z,c,k,m=0)=>b.add(ext(p,s>0?z:-z-.012,s>0?z+.012:-z),c,m,k);
    flare(b,1.52,.36,s,.41,.49,.77,.9,.1); flare(b,-1.46,.36,s,.41,.5,.77,.91,.12);
    // garis krom sepanjang badan, bingkai tingkap, corong fender emas, skirt
    f([[-2.2,.655],[1.98,.61],[1.98,.63],[-2.2,.677]],.818,crm,36); f([[-.86,.27],[.94,.27],[.94,.3],[-.86,.3]],.818,crm,36); b.box(.02,.17,s*.86,1.96,.1,.1,'#fff',1,45); b.box(.02,.12,s*.88,1.9,.03,.1,blk,0,46);
    b.box(-.38,.925,s*.785,2.5,.026,.03,crm,0,27); f([[.82,.45],[1.0,.45],[1.02,.56],[.86,.56]],.818,blk,33); for(let i=0;i<3;i++) f([[.85+i*.05,.46],[.87+i*.05,.46],[.895+i*.05,.55],[.875+i*.05,.55]],.83,gld,34);
    b.box(-1.42,1.04,s*.735,.07,.07,.015,gld,0,28,(x,y,z)=>[x+(y-1.04)*.9,y,z]);
    b.box(R-.03,.24,s*.56,.12,.09,.3,crm,0,57); b.box(R-.092,.24,s*.56,.01,.058,.25,'#07070a',0,58);
  }
  // bumbung hitam dan bumbung cermin
  b.add(ext([[-1.19,1.268],[-.94,1.344],[.06,1.364],[.235,1.322],[.23,1.35],[.06,1.386],[-.95,1.364],[-1.21,1.285]],-.72,.72),blk,0,13,taper); b.box(-.42,1.385,0,.8,.012,.86,'#26304a',3,40); for(let i=0;i<14;i++) b.box(-.76+((i*7)%14)*.053,1.394,-.36+((i*5)%13)*.06,.022,.008,.022,'#ffe9a8',2,38);
  // belakang: bar lampu penuh dengan wajik, bibir but
  b.box(R-.01,.73,0,.06,.13,1.6,blk,0,18); b.box(R-.04,.775,0,.02,.022,1.56,red,2,16); for(let i=-7;i<8;i++) b.add(new T.BoxGeometry(.02,.05,.05).rotateX(Math.PI/4).translate(R-.04,.715,i*.1),Math.abs(i)<2?gld:red,Math.abs(i)<2?0:2,Math.abs(i)<2?21:16);
  b.add(ext([[R+.24,.885],[R-.02,.92],[R-.04,.9],[R+.04,.87]],-.72,.72),'#fff',1,24); b.box(R-.04,.912,0,.015,.02,1.42,crm,0,25); b.box(R-.02,.56,0,.03,.1,.42,'#f4f1ea',0,22); b.box(R-.015,.3,0,.08,.2,1.5,blk,0,45); b.box(R-.05,.41,0,.02,.02,1.6,crm,0,46);
}
// Belalang Turbo: hatchback laju rekaan sendiri. Gril sarang lebah enam segi bergaris merah, lampu berlapis tajam, bumbung hitam, sayap bumbung dan jalur kaki belalang
function belalang(b,R,F,taper){
  const blk='#14131a', gry='#3c3a47', red='#ff3040', led='#f2fbff', stl='#c8ccd6';
  const half=[[-.03,.88],[.02,.82],[.05,.7],[.075,.48],[.085,.22]], arc=(dx,w,cut=9)=>half.map(([x,z])=>[F+x+dx,z*w]);
  const slab=(dx,w,y0,y1,c,m,k,back=.34)=>{ const h=arc(dx,w); b.add(ext([[F-back,.88*w],...h,[F+.088+dx,0],...h.slice().reverse().map(([x,z])=>[x,-z]),[F-back,-.88*w]],y0,y1).rotateX(-Math.PI/2),c,m,k); };
  const f=(s,p,z,c,k,m=0)=>b.add(ext(p,s>0?z:-z-.012,s>0?z+.012:-z),c,m,k);
  // bampar, gril sarang lebah dan bibir merah
  slab(0,1,.2,.55,'#fff',1,45); slab(-.05,.985,.55,.66,blk,0,18,.3);
  b.add(ext([[-.5,.6],[-.62,.44],[-.46,.235],[.46,.235],[.62,.44],[.5,.6]],-.03,.03).rotateY(Math.PI/2).translate(F+.085,0,0),blk,0,46);
  for(let j=0;j<4;j++) for(let i=-4;i<5;i++){ const z=i*.112+(j%2?.056:0), y=.285+j*.075; if(Math.abs(z)>.4+(j===1||j===2?.1:0)) continue; const g=new T.CylinderGeometry(.034,.034,.02,6); g.rotateZ(Math.PI/2); g.translate(F+.118,y,z); b.add(g,gry,0,47); }
  b.box(F+.115,.592,0,.03,.022,1.16,red,0,48); b.box(F+.13,.41,0,.02,.085,.36,'#f4f1ea',0,22);
  for(const s of[-1,1]){
    // lampu: panel gelap, dua jalur mata dan kait siang
    b.box(F-.0,.615,s*.66,.07,.1,.34,'#1d2a38',0,18,(x,y,z)=>[x-Math.max(0,Math.abs(z)-.5)*.16,y+Math.max(0,Math.abs(z)-.5)*.12,z]); b.box(F+.035,.64,s*.66,.02,.03,.3,led,2,16,(x,y,z)=>[x-Math.max(0,Math.abs(z)-.5)*.16,y+Math.max(0,Math.abs(z)-.5)*.12,z]); b.box(F+.035,.585,s*.6,.02,.035,.1,led,2,16); b.box(F+.0,.59,s*.76,.03,.03,.09,'#ff9a2a',2,17);
    b.box(F+.05,.33,s*.74,.05,.2,.13,blk,0,48); b.box(F+.078,.33,s*.695,.015,.2,.02,red,0,49); b.box(F+.075,.34,s*.76,.015,.03,.08,'#ffe9a0',2,16);
    flare(b,1.28,.36,s,.41,.5,.76,.93,.1); flare(b,-1.2,.36,s,.41,.52,.76,.95,.12);
    // skirt, jalur kaki belalang, tiang belakang hitam
    b.add(ext([[-.72,.12],[.82,.12],[.86,.19],[-.68,.21]],s>0?.78:-.95,s>0?.95:-.78),blk,0,45); b.box(.06,.205,s*.945,1.36,.018,.016,red,0,46);
    f(s,[[.84,.3],[-.1,.3],[-.52,.56],[-.74,.42],[-.74,.5],[-.5,.65],[-.04,.36],[.84,.36]],.818,blk,36); f(s,[[.84,.385],[.02,.385],[-.36,.62],[-.28,.62],[.05,.415],[.84,.415]],.818,red,37); b.box(-1.18,1.13,s*.735,.075,.4,.03,blk,0,28,taper);
    // lampu belakang berbentuk C
    b.box(R-.0,.78,s*.64,.05,.24,.34,blk,0,18); b.box(R-.03,.875,s*.64,.03,.032,.31,red,2,16); b.box(R-.03,.695,s*.64,.03,.032,.31,red,2,16); b.box(R-.03,.785,s*.785,.03,.2,.032,red,2,16); b.box(R-.03,.785,s*.6,.02,.05,.14,'#f4f1ea',2,18);
    b.box(R-.04,.3,s*.78,.04,.18,.06,blk,0,48);
  }
  slab(.02,1.0,.1,.135,blk,0,49); b.box(F+.108,.12,0,.012,.02,1.1,red,0,50);
  // bonet: corong turbo dan dua kisi
  b.add(ext([[1.02,.868],[1.46,.832],[1.46,.905],[1.36,.92]],-.24,.24),'#fff',1,31); b.box(1.464,.872,0,.02,.05,.42,'#07070a',0,32); for(const s of[-1,1]) for(let i=0;i<2;i++) b.box(1.2+i*.13,.862-i*.011,s*.5,.07,.02,.24,blk,0,33);
  // bumbung hitam, sayap bumbung dan antena sirip
  b.add(ext([[-1.68,1.3],[-1.51,1.385],[-.1,1.425],[.11,1.375],[.12,1.4],[-.1,1.452],[-1.52,1.41],[-1.7,1.32]],-.775,.775),blk,0,13,taper);
  b.add(ext([[-1.46,1.42],[-1.98,1.5],[-2.0,1.46],[-1.62,1.35]],-.62,.62),'#fff',1,43); for(const s of[-1,1]) b.add(ext([[-1.62,1.36],[-1.98,1.36],[-2.04,1.54],[-1.7,1.47]],s>0?.62:-.655,s>0?.655:-.62),blk,0,42); b.box(-2.0,1.485,0,.02,.03,1.22,red,2,16); b.add(ext([[-1.2,1.42],[-1.42,1.42],[-1.38,1.53]],-.03,.03),blk,0,41);
  // belakang: plat, difuser dan dua ekzos
  b.box(R-.01,.52,0,.05,.13,.62,blk,0,19); b.box(R-.04,.52,0,.02,.09,.38,'#f4f1ea',0,22); b.box(R-.03,.655,0,.02,.03,.8,gry,0,20);
  b.add(ext([[R+.2,.46],[R-.05,.44],[R-.07,.22],[R+.2,.18]],-.84,.84),'#fff',1,45); b.box(R-.06,.24,0,.07,.18,1.26,blk,0,46); for(let i=-2;i<3;i++) b.box(R-.1,.19,i*.15,.14,.13,.025,gry,0,47); for(const s of[-1,1]){ tube(b,R-.1,.23,s*.48,.085,.22,stl); tube(b,R-.215,.23,s*.48,.06,.02,'#07070a'); }
}
// Petir R4: sedan rali. Rekaan sendiri: topeng gelap dengan lampu kilat, dua lampu kabut bulat, sayap dua tingkat dan panah kilat di sisi
function petir(b,R,F,taper){
  const blk='#16151c', gry='#3b3a45', org='#ff7a1c', teal='#17b8a6', stl='#c8ccd6';
  b.box(F-.03,.58,0,.08,.15,1.56,blk,0,18); for(const s of[-1,1]){ b.add(ext([[-.02,.0],[.02,.0],[.02,.05],[-.02,.05]],-.17,.17).rotateX(s*.5).translate(F+.02,.575,s*.62),'#f4fbff',2,16); b.box(F+.02,.575,s*.4,.03,.045,.2,'#f4fbff',2,16); b.box(F-.13,.6,s*.785,.22,.07,.04,'#ff9a2a',2,17); }
  b.box(F-.02,.31,0,.08,.26,1.0,blk,0,18); for(let j=0;j<3;j++) b.box(F+.025,.23+j*.08,0,.02,.025,.94,gry,0,19); for(const s of[-1,1]){ tube(b,F+.0,.31,s*.67,.115,.08,blk,0,20); tube(b,F+.045,.31,s*.67,.085,.02,'#fff1b8',2,16); }
  b.box(F+.02,.12,0,.34,.04,1.8,blk,0,45); for(const s of[-1,1]) b.box(F-.02,.44,s*.86,.28,.03,.16,blk,0,45); b.box(F+.03,.45,0,.03,.08,.36,'#f4f1e6',0,19);
  // bonet: corong V dan dua kisi
  b.add(ext([[1.2,.825],[1.62,.785],[1.62,.87],[1.5,.885]],-.2,.2),blk,0,31); b.box(1.625,.825,0,.02,.05,.34,'#07070a',0,32); for(const s of[-1,1]) for(let i=0;i<2;i++) b.box(1.36+i*.17,.815-i*.014,s*.5,.1,.03,.28,blk,0,33,(x,y,z)=>[x-s*(z-s*.5)*.35,y,z]);
  for(const s of[-1,1]){
    flare(b,1.4,.37,s,.41,.53,.74,.97,.1); flare(b,-1.34,.37,s,.41,.55,.74,.99,.12);
    b.add(ext([[.82,.72],[1.02,.76],[.98,.44],[.86,.4]],s>0?.8:-.87,s>0?.87:-.8),blk,0,31); b.add(ext([[-.88,.13],[.94,.13],[.94,.22],[-.88,.22]],s>0?.78:-.94,s>0?.94:-.78),blk,0,45); b.box(.03,.225,s*.93,1.72,.018,.03,org,0,46);
    // panah kilat
    b.add(ext([[.8,.725],[-.22,.68],[-.1,.61],[-.86,.5],[.16,.535],[.03,.61]],s>0?.818:-.83,s>0?.83:-.818),org,0,36);
    b.box(-1.34-.5,.14,s*.86,.03,.22,.22,org,0,35);
    // sayap dua tingkat
    b.add(ext([[-1.7,.88],[-1.94,.88],[-2.24,1.34],[-2.0,1.34]],s>0?.52:-.57,s>0?.57:-.52),blk,0,42); b.add(ext([[-1.9,1.1],[-2.32,1.06],[-2.36,1.42],[-1.98,1.38]],s>0?.79:-.825,s>0?.825:-.79),blk,0,42); b.box(-2.17,1.24,s*.83,.22,.05,.012,org,0,44);
    b.box(R-.0,.7,s*.6,.06,.1,.42,'#e0242a',2,16); b.box(R-.0,.62,s*.72,.06,.08,.18,'#e0242a',2,16); b.box(R-.0,.7,s*.34,.06,.06,.1,'#f4f1e6',2,17);
  }
  b.box(-2.14,1.36,0,.34,.045,1.58,'#fff',1,43,(x,y,z)=>[x,y-(x+2.14)*.16,z]); b.box(-2.31,1.39,0,.03,.05,1.58,org,0,44); b.box(-2.1,1.13,0,.22,.035,1.58,blk,0,43);
  b.add(ext([[-.12,1.25],[-.5,1.25],[-.44,1.33],[-.18,1.34]],-.15,.15),blk,0,43); b.box(-.14,1.3,0,.02,.05,.24,'#07070a',0,44); for(let i=0;i<5;i++) b.box(-.86,1.26,-.4+i*.2,.12,.05,.03,blk,0,41);
  b.box(R,.3,0,.09,.24,1.44,blk,0,18); for(let i=-2;i<3;i++) b.box(R-.06,.2,i*.2,.2,.15,.03,gry,0,47); b.box(R-.01,.5,0,.03,.1,.4,'#f4f1e6',0,19); tube(b,R-.05,.26,.58,.1,.22,stl); tube(b,R-.165,.26,.58,.07,.02,'#07070a');
}
// bentuk hati; muka menghadap depan/belakang (sisi=0) atau sisi (sisi=1)
const heart=(b,x,y,z,k,d,c,m=0,part=60,sisi=0)=>{ const g=ext([[0,-.5],[.5,.04],[.5,.3],[.34,.46],[.14,.46],[0,.3],[-.14,.46],[-.34,.46],[-.5,.3],[-.5,.04]].map(([p,q])=>[p*k,q*k]),-d/2,d/2); if(!sisi) g.rotateY(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,part); };
// Mawar GT: hatchback gebu rekaan sendiri. Mata bulat besar dengan kelopak, mulut senyum, lampu belakang hati dan bumbung krim
function mawar(b,R,F,taper){
  const crm='#fff1e6', ros='#ff5f9e', dk='#5a2742', blk='#1b1720', gold='#f2c14e';
  const disc=(x,y,z,r,l,c,m,part)=>{ const g=new T.CylinderGeometry(r,r,l,16); g.rotateZ(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,part); };
  for(const s of[-1,1]){
    // lampu bunga mawar: lima kelopak menyala mengelilingi kanta bulat
    disc(F-.16,.65,s*.55,.225,.24,'#fff',1,22); disc(F-.05,.65,s*.55,.198,.04,blk,0,20);
    for(let i=0;i<5;i++){ const a=i*1.2566+1.5708; disc(F-.026,.65+Math.sin(a)*.112,s*.55+Math.cos(a)*.112,.066,.02,'#ffd9e8',2,16); } disc(F-.012,.65,s*.55,.082,.03,'#fffbe0',2,17); disc(F+.006,.65,s*.55,.034,.02,gold,0,21);
    // salur sisi bampar dengan lampu isyarat nipis
    b.add(ext([[F-.3,.47],[F-.02,.47],[F+.0,.27],[F-.2,.27]],s>0?.6:-.8,s>0?.8:-.6),blk,0,23); b.box(F+.005,.435,s*.7,.02,.025,.17,'#ffb03a',2,17); b.box(F+.005,.33,s*.7,.02,.02,.17,crm,0,24);
    // fender bulat dan skirt
    flare(b,1.13,.36,s,.4,.51,.74,.93,.1); flare(b,-1.1,.36,s,.4,.51,.74,.94,.1); b.box(.015,.19,s*.86,1.3,.09,.12,crm,0,45); b.box(.015,.245,s*.9,1.3,.02,.04,ros,0,46);
    // hati di pintu dan garis krim di bawah tingkap
    heart(b,.1,.62,s*.828,.2,.016,crm,0,60,1); heart(b,.27,.67,s*.828,.1,.016,crm,0,61,1); b.box(-.32,.868,s*.8,2.0,.022,.03,crm,0,27);
    // lampu belakang hati
    disc(R+.01,.7,s*.56,.17,.05,crm,0,18); heart(b,R-.03,.7,s*.56,.25,.04,'#ff2f5d',2,16); disc(R+.0,.36,s*.6,.055,.05,'#ff9a2a',2,17);
    // telinga kecil di hujung bumbung
    b.add(ext([[-1.3,1.36],[-1.06,1.39],[-1.2,1.56]],s*.42-.09,s*.42+.09),'#fff',1,42); b.add(ext([[-1.24,1.39],[-1.11,1.4],[-1.19,1.5]],s*.42-.095,s*.42+.095),ros,0,43);
  }
  // gril bawah berbingkai krim, corak jaring, lencana hati dan bibir
  b.box(F-.02,.35,0,.06,.21,1.02,crm,0,18); b.box(F-.005,.35,0,.06,.155,.96,blk,0,19); for(let i=-5;i<6;i++) b.box(F+.028,.35+(i%2?.034:-.034),i*.082,.014,.045,.045,'#6a4058',0,25);
  heart(b,F-.03,.655,0,.15,.05,gold,0,26); b.box(F+.005,.51,0,.03,.022,.62,crm,0,28); b.box(F-.0,.17,0,.24,.05,1.56,crm,0,45); b.box(F+.115,.175,0,.02,.025,1.5,ros,0,46);
  // jalur krim atas bonet dan bumbung
  for(const s of[-1,1]) b.add(ext([[.98,.868],[1.3,.845],[1.52,.775],[1.52,.795],[1.3,.866],[.98,.89]],s*.17-.05,s*.17+.05),crm,0,31);
  // sayap bumbung bulat, plat dan ekzos kembar tengah
  b.add(ext([[-1.34,1.35],[-1.72,1.36],[-1.76,1.32],[-1.68,1.29],[-1.4,1.26]],-.56,.56),'#fff',1,40); b.box(-1.755,1.335,0,.03,.045,1.1,crm,0,41);
  b.box(R-.01,.29,0,.07,.16,1.2,blk,0,18); b.box(R-.02,.54,0,.03,.1,.4,crm,0,19); heart(b,R-.03,.72,0,.12,.03,gold,0,24); for(const z of[-.1,.1]) tube(b,R-.05,.25,z,.06,.16,gold);
}
// Ciken Comel: hatch kecil rekaan sendiri bertema anak ayam. Mata bulan separuh, paruh jingga, jambul merah, sayap di pintu dan bumbung kanvas berjalur
function comel(b,R,F,taper){
  const crm='#fff4dc', org='#ff8a2a', red='#e23a3a', blk='#17151b', gry='#3b3843', stl='#d5d9e2', led='#fffbe2', kun='#ffd95a';
  // lampu bulan separuh dengan kelopak sewarna badan, macam mata ceria
  const bulan=(x,y,z,r,d,c,m,p)=>{ const q=[]; for(let i=0;i<=12;i++){ const a=Math.PI*i/12; q.push([Math.cos(a)*r,Math.sin(a)*r]); } q.push([-r,-r*.42],[-r*.7,-r*.62],[r*.7,-r*.62],[r,-r*.42]); b.add(ext(q,-d/2,d/2).rotateY(Math.PI/2).translate(x,y,z),c,m,p); };
  for(const s of[-1,1]){
    bulan(F-.09,.66,s*.56,.215,.2,'#fff',1,18); bulan(F+.005,.66,s*.56,.18,.05,blk,0,19); bulan(F+.03,.655,s*.56,.14,.04,led,2,16); b.box(F+.05,.7,s*.5,.02,.05,.05,'#fff',2,17);
    b.box(F+.03,.5,s*.62,.03,.035,.2,org,2,17); b.add(ext([[0,-.1],[.03,-.1],[.03,.1],[0,.1]],-.06,.06).translate(F+.01,.31,s*.66),blk,0,20); b.box(F+.045,.31,s*.66,.015,.08,.05,led,2,16);
    flare(b,1.07,.37,s,.41,.53,.74,.95,.1); flare(b,-1.03,.37,s,.41,.53,.74,.96,.1);
    b.box(.02,.17,s*.86,1.2,.1,.12,crm,0,45); b.box(.02,.225,s*.905,1.2,.02,.03,org,0,46);
    // sayap anak ayam: tiga bulu bertindih
    for(let i=0;i<3;i++) b.add(ext([[.42,.0],[.16,.09],[-.2+i*.07,.085],[-.4+i*.09,.03],[-.2+i*.07,-.01]].map(([x,y])=>[x*(1-i*.12),.69-i*.085+y]),s>0?.822:-.836,s>0?.836:-.822),i===1?kun:crm,0,60+i);
    b.box(-.3,.875,s*.8,2.1,.025,.03,crm,0,27);
    // lampu belakang bulan separuh dan pemantul
    bulan(R-.0,.66,s*.6,.17,.06,crm,0,18); bulan(R-.035,.655,s*.6,.13,.04,'#ff2d3f',2,16); b.box(R-.04,.46,s*.6,.03,.04,.16,org,2,17);
  }
  // paruh jingga timbul di tengah, mulut bawah lebar senyum
  b.add(ext([[-.02,.12],[.13,.0],[-.02,-.035]],-.13,.13).translate(F,.6,0),org,0,21,(x,y,z)=>[x,y,z*(1-Math.max(0,x-F)*5)]); b.add(ext([[-.02,-.03],[.09,-.045],[-.02,-.09]],-.09,.09).translate(F,.6,0),'#d9661a',0,22);
  for(let i=-6;i<7;i++) b.box(F+.01,.315+i*i*.0028,i*.075,.04,.12-Math.abs(i)*.006,.076,blk,0,23); for(let i=-5;i<6;i+=2) b.box(F+.035,.32+i*i*.0028,i*.075,.015,.085,.02,gry,0,24);
  b.box(F+.015,.155,0,.22,.05,1.5,crm,0,45); b.box(F+.128,.155,0,.012,.022,1.44,org,0,46); b.box(F+.045,.455,0,.015,.075,.34,'#fff',0,25);
  // bumbung kanvas berjalur dan lipatan di belakang
  for(let i=0;i<6;i++) b.box(-.86+i*.17,1.462,0,.165,.022,.98,i%2?org:crm,0,31); for(let i=0;i<3;i++) b.box(-1.03+i*.045,1.48+i*.012,0,.05,.05,1.0,i%2?org:crm,0,32); b.box(.06,1.462,0,.03,.035,1.02,stl,0,33);
  // jambul merah tiga lengkung di tengah hujung bumbung
  for(const [x,y,r] of[[-1.1,1.5,.075],[-1.21,1.53,.1],[-1.33,1.47,.08]]){ const g=new T.CylinderGeometry(r,r,.09,12); g.rotateX(Math.PI/2); g.translate(x,y,0); b.add(g,red,0,34); }
  b.add(ext([[-1.22,1.4],[-1.6,1.42],[-1.63,1.37],[-1.3,1.32]],-.6,.6),'#fff',1,40); b.box(-1.625,1.395,0,.02,.04,1.16,crm,0,41); b.box(-1.635,1.395,0,.02,.025,.3,red,2,42);
  // belakang: cermin, plat, hati kecil, ekzos kembar
  b.box(R+.02,1.1,0,.03,.34,1.0,blk,3,20,(x,y,z)=>[x+(y-.93)*.2,y,z]); b.box(R-.02,.5,0,.03,.1,.36,'#fff',0,21); heart(b,R-.03,.72,0,.15,.04,red,0,24); b.box(R+.0,.28,0,.08,.16,1.2,blk,0,22); b.box(R-.03,.16,0,.12,.05,1.44,crm,0,45); for(const s of[-1,1]) tube(b,R-.05,.25,s*.32,.055,.16,stl);
}
// Gagak V8: rekaan sendiri. Muka bulat bersih dengan sepasang lampu bulat bercincin, bonet licin, pinggul lebar dan ekor terpotong
function gagak(b,R,F,taper){
  const blk='#0b0b0f', gry='#34343e', stl='#c8ccd6', led='#fff3cf', amb='#ff9a2a', red='#ff2a36', disc=(x,y,z,r,l,c,m,part)=>{ const g=new T.CylinderGeometry(r,r,l,20); g.rotateZ(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,part); };
  for(const s of[-1,1]){
    // lampu bulat rata dalam muka: bingkai sewarna badan, cincin perak, kanta dan titik tengah
    disc(F-.02,.625,s*.55,.178,.16,'#fff',1,18); disc(F+.055,.625,s*.55,.15,.03,stl,0,19); disc(F+.068,.625,s*.55,.128,.03,blk,0,20); disc(F+.078,.625,s*.55,.108,.03,led,2,16); disc(F+.092,.625,s*.55,.04,.012,'#fff',2,17);
    b.box(F+.0,.4,s*.68,.05,.035,.15,amb,2,17,(x,y,z)=>[x-(Math.abs(z)-.6)*.55,y,z]);
    // pinggul lebar sewarna badan
    flare(b,1.2,.37,s,.41,.55,.74,.98,.1); flare(b,-1.26,.37,s,.41,.6,.74,1.06,.18);
    b.add(ext([[-.72,.13],[.7,.13],[.7,.2],[-.72,.24]],s>0?.78:-.93,s>0?.93:-.78),'#fff',1,45);
    // garis bahu dan salur kecil di belakang pintu
    b.add(ext([[-.62,.6],[-.74,.7],[-.7,.52]],s>0?.822:-.834,s>0?.834:-.822),blk,0,36); b.box(-.2,.862,s*.812,1.9,.018,.02,gry,0,27);
    // lampu belakang berkait
    b.box(R-.01,.66,s*.6,.05,.13,.42,blk,0,18); b.box(R-.04,.695,s*.6,.03,.03,.36,red,2,16); b.box(R-.04,.645,s*.76,.03,.09,.04,red,2,16); b.box(R-.04,.62,s*.52,.03,.03,.16,amb,2,17);
    tube(b,R-.06,.23,s*.5,.062,.2,stl); tube(b,R-.17,.23,s*.5,.045,.02,'#050507');
  }
  // muka bulat: tiga lapis melengkung dari sisi ke sisi, satu mulut nipis dan plat
  const muka=(x0,cv,w,y0,y1,c,m,p)=>{ const q=[]; for(let i=0;i<=16;i++){ const u=-1+i/8; q.push([F+x0-cv*Math.pow(Math.abs(u),3),u*w]); } q.push([F-.42,w],[F-.42,-w]); b.add(ext(q,-y1,-y0).rotateX(Math.PI/2),c,m,p); };
  muka(.0,.2,.8,.5,.69,'#fff',1,45); muka(.045,.24,.86,.2,.5,'#fff',1,46); muka(.05,.24,.8,.255,.33,blk,0,19); muka(.035,.24,.84,.15,.2,blk,0,47); b.box(F+.05,.42,0,.015,.07,.34,'#f4f1e6',0,22);
  for(let i=0;i<5;i++) b.box(-1.3-i*.075,1.1-i*.037,0,.035,.02,.72,blk,0,41); b.box(R-.02,.45,0,.03,.1,.38,'#f4f1e6',0,22); b.box(R-.0,.26,0,.07,.14,.7,blk,0,19); b.box(R+.0,.76,0,.04,.018,1.3,gry,0,21);
}
// Jentayu: roadster enjin tengah rekaan sendiri. Hidung rendah meruncing, lampu bilah menyerong dan mulut lebar bersirip, salur sisi bersirip bulu, dua bonggol di belakang tempat duduk dan ekor terbelah
function ombak(b,R,F,taper){
  const blk='#17161c', gry='#3d3c48', stl='#d5d9e0', crm='#f6ead0', kay='#b07a45', tl='#2fb5b8', kor='#ff7f5c', kun='#ffd257', led='#fff6cf', red='#ff2f3d', amb='#ff9a2a';
  const paip=(x0,y0,z0,x1,y1,z1,q,c,p)=>{ const a=new T.Vector3(x0,y0,z0), d=new T.Vector3(x1,y1,z1).sub(a), g=new T.CylinderGeometry(q,q,d.length(),7); g.translate(0,d.length()/2,0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())); g.translate(x0,y0,z0); b.add(g,c,0,p); };
  // tab mandi terbuka: lantai kayu, dinding rendah, empat tempat duduk berjalur
  b.box(-.2,.66,0,1.36,.02,1.32,kay,0,30); for(let i=0;i<5;i++) b.box(-.2,.672,-.52+i*.26,1.36,.01,.02,'#7d5533',0,31);
  for(const s of[-1,1]) b.add(ext([[-.98,.6],[.6,.6],[.6,.86],[.3,.84],[.05,.77],[-.5,.77],[-.74,.9],[-.98,.92]],s>0?.68:-.84,s>0?.84:-.68),'#fff',1,34);
  b.box(.5,.82,0,.14,.17,1.34,crm,0,32); b.box(.42,.86,0,.03,.08,.34,blk,0,33); for(const z of[-.42,-.28]) b.box(.415,.87,z,.03,.06,.07,led,2,16);
  for(const x of[.02,-.62]) for(const s of[-1,1]){ b.box(x,.75,s*.35,.36,.12,.42,crm,0,22); b.box(x-.2,.98,s*.35,.1,.42,.42,crm,0,22,(u,v,z)=>[u-(v-.78)*.2,v,z]); for(const q of[-.11,.11]){ b.box(x,.815,s*.35+q,.36,.012,.08,tl,0,23); b.box(x-.145,.98,s*.35+q,.012,.42,.08,tl,0,23,(u,v,z)=>[u-(v-.78)*.2,v,z]); } }
  b.add(new T.TorusGeometry(.12,.02,6,14).rotateY(Math.PI/2).rotateZ(.4).translate(.32,.97,-.35),blk,0,39);
  // cermin depan rebah dan rangka paip
  b.add(ext([[.6,.86],[.42,1.2],[.455,1.21],[.64,.86]],-.66,.66),'#9fd8e6',3,20); paip(.61,.86,-.68,.42,1.22,-.68,.026,stl,21); paip(.61,.86,.68,.42,1.22,.68,.026,stl,21); paip(.42,1.22,-.68,.42,1.22,.68,.026,stl,21);
  for(const s of[-1,1]){ paip(-.98,.8,s*.72,-.9,1.42,s*.66,.034,stl,36); paip(.42,1.2,s*.68,.22,1.44,s*.66,.03,stl,36); paip(-.9,1.42,s*.66,.22,1.44,s*.66,.034,stl,36); paip(-.9,1.42,s*.66,-1.4,.82,s*.6,.03,stl,36); } paip(-.9,1.42,-.66,-.9,1.42,.66,.034,stl,36); paip(.22,1.44,-.66,.22,1.44,.66,.034,stl,36);
  // bumbung kain berjalur dengan hujung beralun
  for(let i=0;i<7;i++){ const z=-.57+i*.19; b.box(-.34,1.475,z,1.18,.03,.19,i%2?crm:kor,0,37); b.box(.255,1.43,z,.02,.09,.15,i%2?crm:kor,0,38); b.box(-.935,1.43,z,.02,.09,.15,i%2?crm:kor,0,38); }
  // dua papan luncur di atas
  for(const [z,c,d,u] of[[-.27,tl,crm,.06],[.27,kun,'#e8433f',-.12]]){ const g=new T.CylinderGeometry(.2,.2,.055,18); g.scale(5.6,1,1); g.translate(-.32+u,1.58,z); b.add(g,c,0,40); b.box(-.32+u,1.612,z,2.0,.012,.045,d,0,41); b.box(.12+u,1.612,z,.07,.013,.3,d,0,41); b.box(-1.2+u,1.66,z,.16,.12,.025,blk,0,42); } for(const x of[-.72,.08]) b.box(x,1.53,0,.05,.05,1.0,blk,0,43);
  for(const s of[-1,1]){
    // lampu bulat menonjol di atas hidung, spatbor bulat, jalur ombak di sisi
    const lp=(q,l,x,c,m,p)=>{ const g=new T.CylinderGeometry(q,q,l,16); g.rotateZ(Math.PI/2); g.translate(x,.74,s*.5); b.add(g,c,m,p); }; lp(.155,.2,1.5,stl,0,24); lp(.128,.03,1.615,led,2,16); b.box(1.44,.6,s*.5,.08,.12,.08,gry,0,25);
    flare(b,1.16,.42,s,.42,.6,.72,1.0,.1); flare(b,-1.12,.42,s,.42,.62,.72,1.04,.12);
    for(let i=0;i<9;i++){ const x=-.62+i*.155, y=.44+Math.sin(i*1.05)*.045; b.box(x,y,s*.828,.165,.075,.016,crm,0,60); b.box(x,y-.075,s*.828,.165,.05,.016,kor,0,61); }
    b.box(.02,.2,s*.93,1.24,.07,.2,kay,0,45); for(const x of[-.5,.5]) b.box(x,.24,s*.84,.06,.05,.2,blk,0,46);
    b.box(R-.015,.6,s*.62,.05,.13,.13,red,2,16); b.box(R-.015,.6,s*.46,.05,.1,.1,amb,2,17); b.box(1.7,.44,s*.62,.06,.08,.16,amb,2,17); b.box(.55,1.0,s*.82,.05,.12,.16,'#fff',1,15); b.box(.515,1.0,s*.82,.012,.09,.13,'#9fc4d8',0,15);
    tube(b,R-.1,.36,s*.2,.055,.5,stl); tube(b,R-.36,.36,s*.2,.04,.02,'#050507');
  }
  // palang depan, plat, hidung dengan matahari
  paip(1.86,.3,-.6,1.86,.3,.6,.04,stl,47); paip(1.86,.3,-.34,1.8,.56,-.34,.034,stl,47); paip(1.86,.3,.34,1.8,.56,.34,.034,stl,47); paip(1.8,.56,-.34,1.8,.56,.34,.034,stl,47); for(const s of[-1,1]) paip(1.86,.3,s*.4,1.62,.36,s*.4,.034,stl,47); b.box(1.8,.42,0,.02,.1,.42,'#f4f1e6',0,19);
  const m=new T.CylinderGeometry(.19,.19,.02,18); m.rotateZ(-.24); m.translate(1.14,.75,0); b.add(m,kun,0,62); for(let i=0;i<8;i++){ const a=i*Math.PI/4, g=new T.BoxGeometry(.09,.016,.04); g.rotateY(-a); g.translate(Math.cos(a)*.28,0,Math.sin(a)*.28); g.rotateZ(-.24); g.translate(1.14,.752,0); b.add(g,kun,0,63); }
  // enjin terdedah di belakang dengan empat corong
  b.box(-1.36,.8,0,.44,.18,.62,gry,0,26); b.box(-1.36,.9,0,.3,.05,.5,'#e8433f',0,27); for(const x of[-1.45,-1.27]) for(const s of[-1,1]){ const g=new T.CylinderGeometry(.07,.045,.17,10); g.translate(x,1.0,s*.14); b.add(g,stl,0,28); const h=new T.CylinderGeometry(.05,.05,.012,10); h.translate(x,1.09,s*.14); b.add(h,'#0b0b10',0,29); }
}
// paip lurus antara dua titik
const paipP=(b,p0,p1,q,c,p=36)=>{ const a=new T.Vector3(...p0), d=new T.Vector3(...p1).sub(a), g=new T.CylinderGeometry(q,q,d.length(),7); g.translate(0,d.length()/2,0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())); g.translate(...p0); b.add(g,c,0,p); };
const kerusi=(b,x,y,z,c,c2)=>{ b.box(x,y,z,.38,.12,.44,c,0,22); b.box(x-.2,y+.24,z,.1,.44,.42,c,0,22,(u,v,w)=>[u-(v-y)*.2,v,w]); b.box(x-.145,y+.26,z,.012,.34,.2,c2,0,23,(u,v,w)=>[u-(v-y)*.2,v,w]); b.box(x,y+.065,z,.3,.012,.2,c2,0,23); b.box(x-.29,y+.51,z,.08,.1,.2,c,0,22); };
const stereng=(b,x,y,z)=>b.add(new T.TorusGeometry(.12,.02,6,14).rotateY(Math.PI/2).rotateZ(.4).translate(x,y,z),'#17161c',0,39);
// muka depan melengkung: jalur nipis merentas, setiap satu undur ke belakang di tepi. n = bilangan jalur
const lapis=(b,x0,x1,y0,y1,w,c,m,p,k=.26,z0=-w,x1a=x1)=>{ const n=Math.max(4,Math.round((w-z0)/.08)), d=(w-z0)/n; for(let i=0;i<n;i++) b.add(ext([[x0,y0],[x1,y0],[x1a,y1],[x0,y1]],z0+i*d,z0+(i+1)*d),c,m,p,(x,y,z)=>[x>x0+.01?x-k*Math.pow(Math.abs(z)/.82,2.2):x,y,z]); };
const tepi2=(b,f)=>{ for(const s of[-1,1]) f(s,(a,c)=>s>0?[a,c]:[-c,-a]); };
// gelang fender plastik hitam untuk kereta tinggi
const klad=(b,ax,cy,s,r0,r1,z0,z1,c='#1b1a21')=>{ const N=12, o=[], n=[]; for(let i=0;i<=N;i++){ const a=-.1+(Math.PI+.2)*i/N; o.push([ax+Math.cos(a)*r1,cy+Math.sin(a)*r1]); n.push([ax+Math.cos(a)*r0,cy+Math.sin(a)*r0]); } b.add(ext([...o,...n.reverse()],Math.min(s*z0,s*z1),Math.max(s*z0,s*z1)),c,0,56); };
// Ketam 4x4: 4x4 pendek berkotak tanpa bumbung keras. Gril mendatar dengan lampu petak, bar keselamatan dan tayar ganti
function ketam(b,R,F,taper){
  const blk='#1b1a21', gry='#3d3c48', stl='#c8ccd6', led='#fff8dc', red='#e0242a', amb='#ff9a2a', tan='#c99a5b', dt='#8f6a3a';
  b.box(-.46,.925,0,1.96,.03,1.38,blk,0,30); tepi2(b,(s,z)=>{ b.add(ext([[-1.5,.62],[.6,.62],[.6,.98],[-.5,.98],[-.56,1.02],[-1.5,1.02]],...z(.7,.83)),'#fff',1,34); b.box(-1.02,1.03,s*.76,.94,.03,.14,blk,0,35); b.box(.05,.99,s*.76,1.08,.03,.12,blk,0,35); });
  b.box(-1.55,.86,0,.1,.32,1.5,'#fff',1,34); b.box(.52,.98,0,.2,.18,1.36,blk,0,31); b.box(.41,1.01,-.34,.03,.09,.3,gry,0,32); b.box(.4,1.01,-.34,.01,.05,.22,led,2,16); stereng(b,.3,1.12,-.34);
  for(const s of[-1,1]) kerusi(b,-.2,.94,s*.34,tan,dt); b.box(-1.0,.88,0,.42,.12,1.1,tan,0,22); b.box(-1.22,1.1,0,.1,.38,1.1,tan,0,22);
  // bingkai cermin depan dan bar keselamatan
  b.add(ext([[.66,.98],[.5,1.48],[.525,1.48],[.69,.98]],-.66,.66),'#1a2230',3,20); for(const s of[-1,1]) b.add(ext([[.63,.96],[.47,1.5],[.54,1.5],[.71,.96]],s*.7-.035,s*.7+.035),blk,0,21); b.box(.505,1.5,0,.07,.06,1.47,blk,0,21); b.box(.685,1.0,0,.08,.05,1.45,blk,0,21);
  for(const s of[-1,1]){ paipP(b,[-.62,1.0,s*.7],[-.62,1.5,s*.64],.035,blk); paipP(b,[-.62,1.5,s*.64],[-1.4,1.04,s*.7],.032,blk); } paipP(b,[-.62,1.5,-.64],[-.62,1.5,.64],.035,blk); paipP(b,[-.62,1.28,-.66],[-.62,1.28,.66],.024,blk);
  // muka: panel hitam lebar, lampu petak, gril tiga bilah, bampar dan plat pelindung
  b.box(F-.02,.75,0,.07,.24,1.5,blk,0,18); for(let i=0;i<3;i++) b.box(F+.02,.68+i*.07,0,.03,.022,.84,stl,0,19);
  for(const s of[-1,1]){ b.box(F+.02,.76,s*.6,.05,.18,.26,gry,0,24); b.box(F+.04,.76,s*.6,.03,.14,.22,led,2,16); b.box(F+.058,.76,s*.6,.008,.14,.02,gry,0,24); b.box(F-.04,.61,s*.68,.05,.05,.14,amb,2,17); b.box(F+.1,.47,s*.5,.03,.08,.1,led,2,16); }
  b.box(F+.02,.45,0,.2,.2,1.6,blk,0,45); b.box(F+.06,.3,0,.12,.12,.7,stl,0,46); b.box(F+.125,.47,0,.015,.1,.42,'#f4f1e6',0,19); for(const s of[-1,1]) b.box(F+.13,.36,s*.3,.05,.05,.05,red,0,47);
  b.add(ext([[.78,.945],[1.34,.925],[1.34,.95],[.8,.975]],-.42,.42),'#fff',1,31); for(const s of[-1,1]) b.box(1.02,.965,s*.24,.22,.015,.12,blk,0,32);
  tepi2(b,(s,z)=>{ klad(b,1.06,.42,s,.42,.53,.76,.95); klad(b,-1.04,.42,s,.42,.53,.76,.95); b.add(ext([[-.54,.22],[.56,.22],[.56,.36],[-.54,.36]],...z(.78,.92)),blk,0,45); b.box(.0,.25,s*.95,1.0,.04,.12,stl,0,46); for(const x of[-.48,.5]) b.box(x,.66,s*.832,.025,.6,.01,blk,0,51); b.box(-.34,.82,s*.84,.16,.045,.03,blk,0,14); b.box(.56,1.06,s*.88,.1,.15,.18,blk,0,15); b.box(.51,1.06,s*.88,.012,.11,.14,'#9fc4d8',0,15); b.box(R+.02,.82,s*.7,.05,.24,.14,red,2,16); b.box(R+.01,.66,s*.7,.05,.06,.14,amb,2,17); });
  b.box(R-.02,.44,0,.16,.18,1.56,blk,0,45); b.box(R-.03,.62,-.5,.02,.1,.36,'#f4f1e6',0,19); tube(b,R-.02,.32,.5,.05,.24,stl);
  { const g=new T.CylinderGeometry(.36,.36,.2,20); g.rotateZ(Math.PI/2); g.translate(R-.14,.92,.08); b.add(g,'#17161c',0,48); const h=new T.CylinderGeometry(.21,.21,.22,14); h.rotateZ(Math.PI/2); h.translate(R-.145,.92,.08); b.add(h,stl,0,49); const q=new T.CylinderGeometry(.08,.08,.24,10); q.rotateZ(Math.PI/2); q.translate(R-.145,.92,.08); b.add(q,blk,0,50); }
}
// lampu dan panel melengkung di muka: jalur dari z0 ke z1, condong ikut d
const lp=(b,z,z0,z1,y0,y1,x0,o,k,c,m,p,d=0,u=0)=>{ const n=Math.max(4,Math.round((z1-z0)/.05)); for(let i=0;i<n;i++){ const f0=i/n, a=z0+(z1-z0)*f0, e=z0+(z1-z0)*(i+1)/n, q=d*f0; b.add(ext([[x0,y0+q],[o,y0+q],[o-u,y1+q],[x0,y1+q]],...z(a,e)),c,m,p,(x,y,w)=>[x>x0+.01?x-k*Math.pow(Math.abs(w)/.82,2.2):x,y,w]); } };
const ekz=(b,x,y,z,r,c)=>{ tube(b,x,y,z,r,.22,c); tube(b,x-.115,y,z,r*.74,.02,'#050507'); };
// Krazy Drag-Drift: rekaan sendiri. Coupe hidung panjang, blower keluar dari bonet, senyum bergigi, fender berpaku, payung terjun dan wheelie bar
function krazy(b,R,F,taper){
  const t=TYPES.krazy, blk='#131218', gry='#3a3943', stl='#cfd3da', red='#ff2436', dr='#8e1220', gigi='#f4efe2', K=.34, S=[-1,1], nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; }, bh=x=>nk(t.nose,x), rh=x=>nk(t.top,x), cv=z=>K*Math.pow(Math.abs(z)/.82,2.2), cyl=(x,y,z,r,l,c,m,p,ax='x',r2=r,n=14)=>{ const g=new T.CylinderGeometry(r2,r,l,n); if(ax==='x') g.rotateZ(Math.PI/2); if(ax==='z') g.rotateX(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,p); };
  // muka: dahi, mulut gelap, intercooler
  lapis(b,1.4,F+.02,.5,.6,.86,'#fff',1,45,K,-.86,F-.02); lapis(b,1.4,F-.02,.6,.68,.85,'#fff',1,45,K,-.85,F-.16); lapis(b,1.4,F-.16,.68,.745,.84,'#fff',1,45,K,-.84,F-.4); lapis(b,1.4,F-.08,.15,.5,.86,blk,0,18,K);
  b.box(F-.1,.3,0,.08,.22,.86,'#7d8494',0,19); for(let i=0;i<5;i++) b.box(F-.055,.22+i*.04,0,.014,.012,.84,gry,0,20); lapis(b,1.4,F+.03,.155,.19,.88,'#fff',1,46,K);
  lapis(b,1.4,F+.19,.075,.105,.96,blk,0,46,K); for(let i=0;i<24;i++) b.add(ext([[F+.165,.105],[F+.2,.105],[F+.2,.12],[F+.165,.12]],-.96+i*.08,-.88+i*.08),red,0,47,(x,y,q)=>[x-cv(q),y,q]); for(const z of[-.5,.5]) b.box(F+.05-cv(z),.2,z,.025,.2,.025,stl,0,48,(x,y,q)=>[x-(y-.2)*.5,y,q]);
  // senyum: gigi atas dan bawah ikut lengkung muka, taring di hujung
  for(let i=-5;i<6;i++){ const z=i*.135, a=Math.abs(i), h=a===4?.2:.115, y=.5-a*a*.0008; b.add(ext([[-.058,0],[.058,0],[.006,-h]],-.022,.022).rotateY(Math.PI/2).translate(F+.015-cv(z),y,z),gigi,0,49); }
  for(let i=0;i<10;i++){ const z=(i-4.5)*.135; b.add(ext([[-.05,0],[.05,0],[0,.085]],-.02,.02).rotateY(Math.PI/2).translate(F+.02-cv(z),.19,z),gigi,0,49); }
  tepi2(b,(s,z)=>{
    // mata marah: bingkai gelap, dua bilah merah menyerong ke tengah
    const mata=(P,o,c,m,p)=>b.add(ext(s>0?P:P.slice().reverse(),0,1),c,m,p,(u,v,q)=>[F+o-cv(u)-(s>0?q:1-q)*.22,v,s*u]);
    mata([[.26,.535],[.6,.56],[.86,.63],[.86,.75],[.62,.71],[.3,.6]],.035,blk,0,24); mata([[.32,.56],[.6,.585],[.835,.655],[.835,.73],[.62,.688],[.36,.595]],.05,red,2,16); mata([[.52,.6],[.8,.665],[.8,.69],[.54,.63]],.058,'#ffd0c0',2,17);
    // canard berkembar
    for(let i=0;i<2;i++) b.add(ext([[1.72-i*.04,.3+i*.13],[2.0-i*.05,.25+i*.13],[2.0-i*.05,.27+i*.13],[1.72-i*.04,.33+i*.13]],...z(.84,1.0)),i?blk:red,0,50);
    // fender lebar berpaku dengan bibir merah nipis
    flare(b,1.34,.4,s,.43,.6,.74,1.06,.14); flare(b,-1.28,.4,s,.43,.64,.74,1.13,.16); for(const [a,q,r] of[[1.34,1.065,.53],[-1.28,1.135,.555]]){ for(let i=0;i<8;i++){ const g=.28+i*.37; b.box(a+Math.cos(g)*r,.4+Math.sin(g)*r,s*(q-.045),.04,.04,.03,stl,0,56); } const P=[], Q=[]; for(let i=0;i<=16;i++){ const g=-.1+(Math.PI+.2)*i/16; P.push([a+Math.cos(g)*.438,.4+Math.sin(g)*.438]); Q.push([a+Math.cos(g)*.424,.4+Math.sin(g)*.424]); } b.add(ext([...P,...Q.reverse()],...z(q-.09,q+.006)),red,0,57); }
    // skirt dengan bilah, tiga calar merah di pintu
    b.add(ext([[-.8,.07],[.86,.07],[.92,.11],[-.8,.11]],...z(.78,1.05)),blk,0,45); b.add(ext([[-.8,.11],[.9,.11],[.86,.125],[-.8,.125]],...z(1.0,1.052)),red,2,47); b.add(ext([[-.82,.12],[.86,.12],[.8,.24],[-.82,.3]],...z(.8,.93)),'#fff',1,46); b.add(ext([[-.84,.12],[-.5,.12],[-.6,.2],[-.74,.42],[-.84,.46]],...z(.86,1.02)),blk,0,48);
    for(let i=0;i<3;i++) b.add(ext([[-.36+i*.2,.36],[-.32+i*.2,.36],[.1+i*.2,.8-i*.03],[.0+i*.2,.8-i*.03]],...z(.81,.829)),i===1?gigi:red,0,60+i);
    // ekzos sisi: empat corong keluar di belakang tayar depan, bara di dalam
    for(let i=0;i<4;i++){ const x=.74-i*.12, y=.4+i*.012, g=new T.CylinderGeometry(.05,.044,.26,12); g.rotateX(s*1.05); g.translate(x,y,s*.92); b.add(g,stl,0,63); const h=new T.CylinderGeometry(.034,.034,.012,12); h.rotateX(s*1.05); h.translate(x,y+Math.cos(1.05)*.13,s*(.92+Math.sin(1.05)*.13)); b.add(h,'#ff7a1c',2,64); }
    // sangkar merah nampak di tingkap
    b.add(ext([[-.5,1.0],[-.46,.99],[.0,1.2],[-.04,1.22]],...z(.735,.752)),red,0,34,taper);
    // sayap leher angsa
    b.add(ext([[-1.5,.94],[-1.62,.94],[-1.86,1.5],[-2.0,1.585],[-2.0,1.545],[-1.79,1.44]],...z(.46,.5)),blk,0,41); b.add(ext([[-1.72,1.3],[-2.28,1.34],[-2.42,1.72],[-2.2,1.6],[-1.82,1.56]],...z(.98,1.01)),red,0,44);
    // lampu ekor marah
    b.box(R-.01,.72,s*.56,.05,.17,.6,blk,0,18); b.box(R-.04,.74,s*.56,.02,.04,.5,red,2,16,(x,y,q)=>[x,y+(Math.abs(q)-.56)*.16,q]); for(let i=0;i<3;i++) b.box(R-.04,.675,s*(.42+i*.13),.02,.035,.08,red,2,17);
    // wheelie bar
    b.add(ext([[R+.1,.3],[R+.1,.25],[R-.6,.1],[R-.6,.14]],...z(.2,.235)),stl,0,65); b.add(ext([[R+.05,.5],[R+.05,.46],[R-.52,.12],[R-.52,.155]],...z(.205,.23)),gry,0,65); cyl(R-.62,.115,s*.2175,.07,.05,blk,0,66,'z'); cyl(R-.62,.115,s*.2175,.03,.06,red,0,67,'z');
  });
  // bonet: kisi, plat dan blower dengan tiga kupu-kupu menghadap depan
  for(const s of S) for(let i=0;i<4;i++){ const x=.92+i*.15; b.box(x,bh(x)+.012,s*.52,.08,.025,.28,blk,0,32,(X,Y,Z)=>[X,Y-(X-x)*.35,Z]); }
  const bx=1.18, by=bh(1.18); b.box(bx,by+.01,0,.74,.04,.56,blk,0,33); b.box(bx,by+.09,0,.6,.14,.4,gry,0,35); for(const s of S) for(let i=0;i<4;i++) b.box(bx-.22+i*.145,by+.08,s*.22,.07,.1,.06,stl,0,36); b.box(bx,by+.19,0,.56,.07,.32,red,0,37); b.box(bx,by+.29,0,.5,.14,.28,stl,0,38); for(let i=0;i<5;i++) b.box(bx-.2+i*.1,by+.3,0,.02,.15,.29,'#8f98ad',0,39);
  cyl(bx+.34,by+.28,0,.1,.06,blk,0,40); cyl(bx+.34,by+.06,0,.075,.06,blk,0,40); for(const s of S) b.box(bx+.34,by+.17,s*.082,.045,.22,.018,'#26252d',0,40);
  b.add(ext([[bx-.24,by+.36],[bx+.2,by+.36],[bx+.27,by+.58],[bx-.1,by+.56]],-.25,.25),'#fff',1,42); b.box(bx+.24,by+.475,0,.03,.17,.45,blk,0,43,(x,y,z)=>[x+(y-by-.475)*.3,y,z]); for(const z of[-.145,0,.145]) cyl(bx+.262,by+.48,z,.064,.02,red,0,52); for(const z of[-.145,0,.145]) b.box(bx+.276,by+.48,z,.012,.012,.12,gigi,0,53);
  // rambut mohawk: bilah merah berderet di atas bumbung
  for(let i=0;i<8;i++){ const x=.0-i*.16, h=.1+.11*Math.sin((i+1)/9*Math.PI), y=rh(x)-.01; b.add(ext([[x+.07,y],[x-.07,rh(x-.07)-.01],[x-.17,y+h]],-.02,.02),i%2?dr:red,0,54+i%2); }
  // cermin belakang berbilah
  for(let i=0;i<5;i++){ const x=-.78-i*.17; b.box(x,rh(x)+.03,0,.13,.02,1.0-i*.02,i%2?blk:gry,0,58,(X,Y,Z)=>[X,Y+(X-x)*.1,Z]); }
  // ekor itik, papan sayap, payung terjun
  b.add(ext([[R+.36,.95],[R+.02,1.06],[R-.06,1.05],[R+.02,.88]],-.8,.8),'#fff',1,42); b.add(ext([[-1.8,1.5],[-1.98,1.55],[-2.26,1.6],[-2.26,1.575],[-1.98,1.52]],-.99,.99),'#fff',1,43); b.add(ext([[-2.2,1.66],[-2.36,1.74],[-2.37,1.72],[-2.22,1.64]],-.99,.99),red,0,43);
  b.box(R-.03,.56,0,.05,.12,.42,gigi,0,25); cyl(R-.14,.8,0,.12,.2,red,0,68); cyl(R-.245,.8,0,.09,.02,dr,0,69); b.box(R-.14,.8,0,.05,.26,.26,gigi,0,70); b.box(R-.02,.69,0,.1,.05,.1,stl,0,71);
  // peresap seragam
  b.box(R+.0,.22,0,.16,.24,1.6,blk,0,58); for(let i=-4;i<5;i++) if(Math.abs(i)!==1) b.add(ext([[R+.16,.08],[R-.14,.08],[R-.1,.13],[R-.04,.3],[R+.16,.3]],i*.18-.012,i*.18+.012),gry,0,59); b.box(R-.06,.36,0,.06,.02,1.5,red,0,72);
}
// Cenderawasih: hidung rendah berbentuk baji, corong sisi besar, kaca enjin berbilah dan ekzos tengah
function harimauX(b,R,F,taper){ return harimauL(b,R,F,taper,TYPES.harimau); }
function harimauL(b,R,F,taper,t){
  const nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; }, h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], bh=x=>x<t.nose[0][0]?t.cy:nk(t.nose,x), rb=t.top[0][0], pk=t.top.reduce((a,q)=>q[1]>a[1]?q:a)[0], X=(a,c,n=8)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const jalur=(a,c,o0,o1,z0,z1,cl,m,p,f)=>{ const xs=X(a,c); b.add(ext([...xs.map(x=>[x,h(x)+o1]),...xs.slice().reverse().map(x=>[x,h(x)+o0])],z0,z1),cl,m,p,f); };
  const S2=[-1,1];
  const blk='#131218', gry='#3a3943', stl='#cfd3da', led='#9fe6ff', red='#ff2f3d', amb='#ffb52e', K=.38;
  // muka runcing: semua bahagian depan ikut garis anak panah v(z)
  const V=.9, v=z=>V*Math.pow(Math.abs(z)/.86,1.12), P=(x1,y0,y1,z0,z1,c,m,p,x1a=x1,x0=1.35)=>{ const n=Math.max(2,Math.round((z1-z0)/.07)), d=(z1-z0)/n; for(const s of S2) for(let i=0;i<n;i++){ const a=z0+i*d, e=a+d; b.add(ext([[x0,y0],[x1,y0],[x1a,y1],[x0,y1]],s>0?a:-e,s>0?e:-a),c,m,p,(x,y,q)=>[x>x0+.01?x-v(q):x,y,q]); } };
  P(F+.03,.455,.49,0,.87,'#fff',1,45); P(F+.0,.49,.545,0,.86,'#fff',1,44,F-.16); P(F-.16,.545,.6,0,.85,'#fff',1,44,F-.42); P(F-.42,.6,.65,0,.83,'#fff',1,44,F-.74); P(F-.74,.65,.695,0,.7,'#fff',1,44,F-1.1,1.1);
  P(F-.16,.15,.455,0,.86,blk,0,18); P(F+.03,.12,.155,0,.9,'#fff',1,47); P(F+.12,.08,.115,0,.95,blk,0,46);
  for(let i=-6;i<7;i++) b.box(F-.14-v(i*.075),.3,i*.075,.03,.26,.016,gry,0,19); P(F-.13,.29,.31,0,.5,gry,0,20);
  // rabung tengah dari cermin ke hujung hidung
  b.add(ext([[1.16,.76],[F-1.1,.725],[F-.74,.682],[F-.42,.632],[F-.16,.577],[F+.05,.5],[F-.1,.47],[1.2,.6]],-.03,.03),'#fff',1,48);
  tepi2(b,(s,z)=>{
    // taring serong dari bucu dahi ke bibir
    for(const q0 of[.5]) b.add(ext([[F-.3,.46],[F+.02,.46],[F+.06,.13],[F-.05,.13],[F-.1,.36],[F-.3,.42]],...z(q0,q0+.075)),'#fff',1,48,(x,y,q)=>[x-v(q),y,q-s*(.46-y)*.42]);
    // lampu: celah hitam nipis di bawah dahi dan tiga cakaran panjang menyapu ke fender
    b.add(ext([[F-.5,.5],[F+.03,.5],[F-.14,.572],[F-.4,.632],[F-.82,.7],[F-.82,.6]],...z(.27,.86)),blk,0,22,(x,y,q)=>[x-v(q)+.014,y+.014,q]);
    for(let i=0;i<3;i++){ const zc=.34+i*.14, vc=v(zc), L0=F-vc; b.add(ext([[L0+.05,.5],[L0+.05,.54],[L0-.12,.603],[L0-.3,.645],[L0-.42,.66],[L0-.3,.622],[L0-.12,.578]],...z(zc-.026,zc+.026)),led,2,16,(x,y,q)=>[x,y+.012,q+s*(L0-x)*.1]); }
    P(F-.1,.2,.215,.62,.85,gry,0,21); P(F-.1,.27,.285,.62,.85,gry,0,21); b.box(F-.86,.47,s*.868,.14,.026,.012,amb,2,17);
    // fender depan dan bahu belakang besar
    flare(b,1.4,.37,s,.41,.56,.74,1.0,.1); flare(b,-1.3,.39,s,.42,.63,.74,1.07,.18); b.add(ext([[-.78,.86],[-1.2,1.0],[-1.68,.98],[-2.04,.88],[-2.04,.74],[-1.6,.82],[-.9,.79]],...z(.54,.97)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.78)*.65,q]);
    // insang cakaran: tiga belahan melengkung di sisi, jadi corong enjin
    b.add(ext([[.42,.24],[.3,.42],[-.2,.62],[-.94,.84],[-.94,.28],[-.6,.2]],...z(.8,.842)),blk,0,31);
    for(let i=0;i<3;i++) b.add(ext([[.36-i*.29,.215],[.24-i*.29,.215],[-.04-i*.29,.47+i*.05],[-.12-i*.27,.66+i*.07],[-.03-i*.27,.64+i*.07],[.09-i*.29,.45+i*.05]],...z(.8,.905+i*.025)),'#fff',1,32+i);
    b.add(ext([[1.0,.66],[-.2,.72],[-.9,.92],[-.9,.84],[-.2,.655],[1.0,.6]],...z(.8,.9)),'#fff',1,36); b.add(ext([[1.0,.598],[-.2,.652],[-.9,.838],[-.9,.815],[-.2,.63],[1.0,.578]],...z(.8,.875)),blk,0,37);
    b.add(ext([[-.8,.08],[.94,.08],[1.0,.15],[-.8,.23]],...z(.78,.99)),blk,0,45);
    b.add(ext([[.96,.3],[.82,.26],[.7,.5],[.8,.7],[.94,.64]],...z(.8,.855)),blk,0,40);
    // bingkai kokpit hitam
    { const xs=X(rb+.2,cw-.04,14); b.add(ext([...xs.map(x=>[x,h(x)+.008]),...xs.slice().reverse().map(x=>[x,h(x)-(x>pk+.25?.012:.05)])],...z(.7,.79)),blk,0,27,taper); }
    // lampu belakang: tiga cakaran serong
    b.box(R-.02,.7,s*.6,.08,.29,.62,blk,0,18); for(let i=0;i<3;i++) b.add(ext([[R-.1,.585],[R-.05,.585],[R-.05,.825],[R-.1,.825]],...z(.36+i*.19,.445+i*.19)),red,2,16,(x,y,q)=>[x,y,q+s*(y-.7)*.45]);
    b.box(R-.0,.42,s*.72,.05,.16,.14,blk,0,19); });
  // tulang belakang harimau: jalur tengah bumbung dan kaca enjin berbilah serong
  jalur(-1.05,pk+.2,-.035,.012,-.58,.58,'#0d0e15',3,13,taper); jalur(rb+.02,pk-.06,-.03,.032,-.07,.07,'#fff',1,33);
  jalur(rb+.06,-1.05,-.02,.006,-.44,.44,'#0d0e15',3,14); for(const s of S2) for(let i=0;i<3;i++){ const x0=-1.18-i*(1.05+rb+.0>0?.17:Math.min(.24,(-1.05-rb-.2)/3)); b.box(x0,h(x0)+.016,s*.26,.055,.022,.3,blk,0,43,(x,y,q)=>[x-Math.abs(q)*.3+.08,y+(x-x0)*.24,q]); }
  // bonet: dua tulang masuk ke dahi dan lubang angin
  for(const s of S2){ const xs=X(cw+.02,F-.34,6); b.add(ext([...xs.map((x,i)=>[x,bh(x)+(i===6?.002:.026)]),...xs.slice().reverse().map(x=>[x,bh(x)-.02])],s*.4-.04,s*.4+.04),'#fff',1,49); for(let i=0;i<3;i++){ const x0=cw+.2+i*.12; if(x0<F-.42) b.box(x0,bh(x0)+.006,s*.2,.05,.02,.24,blk,0,50,(x,y,q)=>[x-Math.abs(q)*.35+.07,y-(x-x0)*.17,q]); } }
  // belakang: bar nipis, tiga ekzos bersusun segi tiga, peresap
  b.box(R-.0,.7,0,.05,.2,.64,blk,0,18); b.box(R-.0,.5,0,.05,.26,.5,blk,0,60); b.box(R-.06,.8,0,.03,.026,.6,red,2,16,(x,y,q)=>[x,y-(.3-Math.abs(q))*.16,q]); for(let i=-4;i<5;i++) b.box(R-.028,.69,i*.07,.012,.09,.016,gry,0,19); for(const [q,y] of[[-.13,.45],[.13,.45],[0,.565]]) ekz(b,R-.05,y,q,.075,stl); b.box(R-.02,.35,0,.04,.085,.36,'#f4f1e6',0,25); b.box(R-.0,.21,0,.14,.24,1.6,blk,0,58); for(let i=-3;i<4;i++) b.add(ext([[R+.2,.09],[R-.16,.09],[R-.12,.24],[R+.1,.3],[R+.2,.3]],i*.2-.012,i*.2+.012),gry,0,59);
  b.add(ext([[R+.4,.93],[R+.04,.965],[R-.1,.985],[R-.1,.955],[R+.04,.86]],-.86,.86),'#fff',1,42,(x,y,q)=>[x+Math.pow(Math.abs(q)/.86,3)*.1,y-Math.max(0,Math.abs(q)-.66)*.22,q]);
}
function cendera(b,R,F,taper){
  const blk='#131218', gry='#3a3943', stl='#cfd3da', led='#f4fbff', red='#ff2f3d';
  lapis(b,1.4,F+.02,.38,.5,.83,'#fff',1,45,.42,-.83,F-.04); lapis(b,1.4,F-.04,.5,.575,.82,'#fff',1,45,.4,-.82,F-.2); lapis(b,1.4,F-.2,.575,.64,.8,'#fff',1,45,.36,-.8,F-.44); lapis(b,1.4,F+.0,.2,.38,.83,blk,0,18,.42); lapis(b,1.4,F+.05,.18,.215,.84,'#fff',1,46,.42); lapis(b,1.4,F+.11,.1,.135,.9,blk,0,47,.4);
  for(const q of[-.2,.2]) b.box(F-.0,.29,q,.05,.17,.05,'#fff',1,46);
  tepi2(b,(s,z)=>{ lp(b,z,.36,.8,.47,.545,1.5,F+.01,.42,blk,0,24,.05,.1); lp(b,z,.38,.8,.51,.53,1.5,F+.02,.42,led,2,16,.055,.03); lp(b,z,.6,.79,.475,.495,1.5,F+.035,.42,led,2,16,.03,.02);
    flare(b,1.36,.36,s,.4,.52,.74,.95,.08); flare(b,-1.3,.37,s,.41,.58,.74,1.02,.16);
    // pintu menirus ke corong
    b.add(ext([[-.34,.7],[-.86,.8],[-.84,.42],[-.62,.36]],...z(.8,.9)),blk,0,31); b.add(ext([[-.26,.74],[-.92,.86],[-.92,.82],[-.34,.705]],...z(.8,.95)),'#fff',1,32); b.add(ext([[.8,.3],[-.62,.36],[-.66,.4],[.7,.36]],...z(.8,.845)),blk,0,38); b.add(ext([[-.84,.1],[.9,.1],[.9,.16],[-.84,.24]],...z(.78,.95)),blk,0,45);
    b.box(-.3,.71,s*.832,.14,.02,.012,gry,0,14); 
    // pinggul belakang dan tulang sokong
    b.add(ext([[-.5,1.1],[-.62,1.1],[-1.74,.87],[-1.5,.85]],...z(.6,.68)),'#fff',1,33,taper);
    lp(b,z,.4,.8,.7,.735,R+.3,R+.3,0,red,2,16); b.box(R-.0,.715,s*.6,.05,.13,.44,blk,0,18); b.box(R-.035,.735,s*.6,.03,.028,.42,red,2,16); b.box(R-.035,.69,s*.7,.03,.028,.2,red,2,16);
    b.box(R-.0,.45,s*.62,.05,.14,.26,blk,0,19); });
  // kaca enjin berbilah
  b.add(ext([[-.62,1.118],[-1.52,.882],[-1.52,.865],[-.62,1.09]],-.44,.44),'#0d0e15',3,13); for(let i=0;i<4;i++) b.box(-.82-i*.19,1.075-i*.05,0,.07,.022,.86,blk,0,43,(x,y,z)=>[x,y+(x+.82+i*.19)*.26,z]);
  // belakang: jejaring, ekzos tengah, peresap dan bibir ekor nipis
  b.box(R-.0,.6,0,.05,.12,1.3,blk,0,18); for(let i=-5;i<6;i++) b.box(R-.028,.6,i*.11,.012,.1,.016,gry,0,19); b.box(R-.03,.735,0,.03,.022,.8,red,2,16); for(const q of[-.09,.09]) ekz(b,R-.03,.45,q,.07,stl); b.box(R-.02,.33,0,.04,.09,.36,'#f4f1e6',0,25); b.box(R-.02,.2,0,.14,.2,1.44,blk,0,58); for(let i=-3;i<4;i++) b.box(R-.09,.17,i*.17,.2,.16,.022,gry,0,59);
  b.add(ext([[R+.3,.85],[R-.02,.91],[R-.05,.895],[R+.04,.79]],-.78,.78),'#fff',1,42);
  for(const s of[-1,1]) b.add(ext([[1.22,.76],[1.62,.68],[1.62,.695],[1.24,.79]],s*.46-.05,s*.46+.05),'#fff',1,49);
}

// Tedung V12: baji satu garisan dari hidung ke bumbung, lipatan tajam, lampu tetak
function tedung(b,R,F,taper){
  const blk='#131218', gry='#3a3943', stl='#cfd3da', led='#f4fbff', red='#ff2f3d', K=.16;
  lapis(b,1.4,F+.04,.36,.44,.85,'#fff',1,45,K,-.85,F+.0); lapis(b,1.4,F+.0,.44,.52,.84,'#fff',1,45,K,-.84,F-.22); lapis(b,1.4,F-.22,.52,.6,.82,'#fff',1,45,K,-.82,F-.5); lapis(b,1.4,F+.0,.16,.36,.85,blk,0,18,K); lapis(b,1.4,F+.12,.09,.125,.92,blk,0,46,K); lapis(b,1.4,F+.07,.325,.36,.3,'#fff',1,46,K);
  // bilah tajam di mulut
  tepi2(b,(s,z)=>{ b.add(ext([[1.7,.14],[F+.08,.14],[F+.03,.37],[1.7,.37]],...z(.3,.34)),'#fff',1,46,(x,y,q)=>[x,y,q+s*(y-.14)*.9]); b.add(ext([[1.7,.14],[F+.03,.14],[F-.01,.37],[1.7,.37]],...z(.62,.66)),'#fff',1,46,(x,y,q)=>[x,y,q+s*(y-.14)*.7]);
    lp(b,z,.34,.83,.45,.5,1.5,F-.02,K,blk,0,24,.075,.12); lp(b,z,.38,.82,.478,.498,1.5,F-.03,K,led,2,16,.075,.05); lp(b,z,.66,.82,.45,.465,1.5,F+.02,K,led,2,16,.03,.03);
    // fender bersegi
    for(const [ax,w,h] of[[1.4,.98,.84],[-1.3,1.05,.88]]) b.add(ext([[ax-.62,.42],[ax-.42,h-.02],[ax+.1,h+.02],[ax+.46,h-.12],[ax+.6,.42],[ax+.5,.24],[ax+.4,.24],[ax+.38,.46],[ax+.22,.7],[ax-.2,.71],[ax-.38,.48],[ax-.4,.24],[ax-.5,.24]],...z(.76,w)),'#fff',1,55,(x,y,q)=>[x,y,Math.abs(q)>.9?q*(1-Math.abs(y-.6)*.12):q]);
    // sisi: dua lipatan bertemu di corong
    b.add(ext([[.86,.34],[-.5,.46],[-.86,.8],[-.86,.42],[-.6,.3],[.86,.26]],...z(.8,.87)),blk,0,31); b.add(ext([[.92,.62],[-.44,.7],[-.92,.88],[-.9,.8],[-.5,.6],[.92,.56]],...z(.8,.93)),'#fff',1,10); b.add(ext([[-.84,.09],[.9,.09],[1.0,.16],[-.84,.26]],...z(.78,.97)),blk,0,45); b.add(ext([[-.84,.255],[.98,.155],[.98,.175],[-.84,.28]],...z(.8,.975)),'#fff',1,46);
    b.add(ext([[-.3,1.12],[-.6,1.1],[-1.9,.86],[-1.6,.86]],...z(.52,.6)),'#fff',1,33,taper);
    lp(b,z,.36,.84,.655,.68,R+.2,R+.2,0,red,2,16); b.box(R-.0,.69,s*.6,.05,.16,.5,blk,0,18); for(let i=0;i<3;i++) b.box(R-.035,.69,s*(.45+i*.15),.03,.1,.035,red,2,16,(x,y,q)=>[x,y,q+s*(y-.69)*.7]); b.box(R-.035,.745,s*.62,.03,.02,.42,red,2,16); });
  b.add(ext([[R+.36,0.865],[R-.01,0.900],[R-.05,0.890],[R+.06,0.775]],-0.82,0.82),'#fff',1,42);
  // kaca enjin berlapis menegak
  b.add(ext([[-.5,1.115],[-1.84,.875],[-1.84,.86],[-.5,1.09]],-.36,.36),blk,0,13); for(let i=0;i<5;i++) b.add(ext([[-.62-i*.22,1.125-i*.04],[-.8-i*.22,1.085-i*.04],[-.78-i*.22,1.06-i*.04]],-.34,.34),i%2?gry:'#fff',i%2?0:1,43);
  b.box(R+.0,.55,0,.05,.12,.9,blk,0,18); b.box(R-.03,.55,0,.03,.09,.36,'#f4f1e6',0,25); for(const s of[-1,1]) for(const q of[.08,.2]) ekz(b,R-.04,.38,s*q,.052,stl); b.box(R-.0,.24,0,.14,.26,1.56,blk,0,58); for(let i=-4;i<5;i++) b.box(R-.1,.18,i*.16,.24,.2,.02,gry,0,59);
  for(const s of[-1,1]) b.add(ext([[1.3,.725],[1.86,.575],[1.86,.59],[1.32,.755]],s*.36-.02,s*.36+.02),'#fff',1,49,(x,y,q)=>[x,y,q*(1.5-(x-1.3)*.8)]);
}
// Geroda H16: muka berparuh dengan dua rongga dalam, lampu tiga bulu, kokpit hitam, terowong angin di sisi dan ekor rendah tanpa sayap
function geroda(b,R,F,taper){
  const blk='#131218', gry='#3a3943', stl='#cfd3da', led='#f4fbff', red='#ff2f3d', gold='#e0ac34', K=.4;
  lapis(b,1.3,F-.02,.4,.5,.85,'#fff',1,45,K,-.85,F-.08); lapis(b,1.3,F-.08,.5,.58,.84,'#fff',1,45,K,-.84,F-.24); lapis(b,1.3,F-.24,.58,.66,.82,'#fff',1,45,K-.02,-.82,F-.5); lapis(b,1.3,F-.06,.15,.4,.85,blk,0,18,K); lapis(b,1.4,F+.13,.08,.115,.95,blk,0,46,K); lapis(b,1.4,F+.135,.115,.128,.93,gold,0,47,K);
  // paruh: rabung tengah turun ke bibir, membelah dua rongga
  b.add(ext([[1.2,.77],[1.56,.725],[1.9,.62],[F-.0,.5],[F+.09,.34],[F+.06,.14],[F-.3,.14],[1.4,.6]],-.17,.17),'#fff',1,48,(x,y,q)=>[x,y,q*(1-Math.max(0,x-1.2)*.46-(y<.4?.12:0))]);
  b.add(ext([[1.3,.768],[1.56,.735],[1.9,.632],[F+.01,.505],[F+.1,.34],[F+.1,.3],[F-.02,.48],[1.88,.61],[1.3,.74]],-.018,.018),gold,0,49);
  tepi2(b,(s,z)=>{
    b.add(ext([[1.6,.15],[F-.02,.15],[F-.02,.4],[1.6,.4]],...z(.5,.54)),'#fff',1,46,(x,y,q)=>[x,y,q+s*(y-.15)*.5]);
    // lampu tiga bulu menaik ke fender
    lp(b,z,.36,.84,.4,.56,1.4,F+.02,K,blk,0,22,.05,.12); for(let i=0;i<3;i++) lp(b,z,.4+i*.1,.83,.415+i*.052,.445+i*.052,1.4,F+.045-i*.04,K,led,2,16,.05,.02);
    // fender depan terapung dengan insang di belakang roda
    flare(b,1.42,.37,s,.41,.56,.74,1.0,.1); b.add(ext([[.98,.24],[.8,.22],[.66,.5],[.8,.74],[.96,.68]],...z(.8,.86)),blk,0,40); for(let i=0;i<3;i++) b.add(ext([[.94,.3+i*.13],[.74,.36+i*.13],[.74,.375+i*.13],[.94,.32+i*.13]],...z(.8,.93)),i===1?gold:'#fff',i===1?0:1,41);
    // badan bawah hitam berpinggang dan terowong angin besar
    b.add(ext([[.7,.26],[-.1,.36],[-.5,.56],[-.98,.78],[-.98,.3],[.7,.2]],...z(.8,.85)),blk,0,31); b.add(ext([[.62,.68],[-.3,.74],[-1.0,.93],[-1.0,.84],[-.44,.64],[.62,.6]],...z(.8,.98)),'#fff',1,32,(x,y,q)=>[x,y,Math.abs(q)>.9?q*(1-Math.max(0,x+.7)*.1):q]); b.add(ext([[.62,.605],[-.44,.645],[-1.0,.845],[-1.0,.8],[-.42,.605],[.62,.565]],...z(.8,.99)),gold,0,33,(x,y,q)=>[x,y,Math.abs(q)>.9?q*(1-Math.max(0,x+.7)*.08):q]);
    b.add(ext([[-.8,.08],[.96,.08],[1.02,.15],[-.8,.24]],...z(.78,1.0)),blk,0,45); b.add(ext([[-.78,.24],[1.0,.15],[1.0,.165],[-.78,.258]],...z(.8,1.005)),gold,0,47);
    // bahu belakang tinggi
    flare(b,-1.34,.39,s,.42,.62,.74,1.07,.16); b.add(ext([[-.9,.86],[-1.3,.98],[-1.8,.95],[-2.18,.8],[-2.18,.66],[-1.7,.78],[-1.0,.8]],...z(.56,.96)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.8)*.7,q]);
    // kokpit hitam: tiang dan bingkai
    b.add(ext([[1.16,.765],[.18,1.142],[-.04,1.182],[-.44,1.172],[-.9,1.07],[-1.3,.93],[-1.3,.9],[-.9,1.035],[-.5,1.12],[-.06,1.13],[.15,1.1],[1.0,.775]],...z(.7,.79)),blk,0,27,taper);
    // lampu belakang tiga bulu
    b.box(R+.0,.66,s*.56,.05,.22,.66,blk,0,18); for(let i=0;i<3;i++) b.add(ext([[R-.06,.725-i*.07],[R-.01,.725-i*.07],[R-.01,.765-i*.07],[R-.06,.765-i*.07]],...z(.26+i*.09,.86)),red,2,16,(x,y,q)=>[x,y+(Math.abs(q)-.3)*.05,q]);
    for(let i=0;i<4;i++) b.box(-1.18-i*.12,1.0-i*.018,s*.76,.05,.03,.24,blk,0,56); });
  // bumbung hitam, corong tengah dan sirip
  b.add(ext([[.17,1.14],[-.04,1.186],[-.44,1.176],[-.9,1.078],[-.9,1.05],[-.44,1.14],[-.04,1.15],[.17,1.11]],-.6,.6),'#0d0e15',3,13,taper); b.add(ext([[-.06,1.17],[-.14,1.29],[-.46,1.27],[-1.3,.96],[-1.3,.9],[-.46,1.12]],-.15,.15),'#fff',1,36,(x,y,q)=>[x,y,q*(1-Math.max(0,-x-.3)*.5)]); b.box(-.11,1.228,0,.03,.075,.22,blk,0,37);
  // enjin terbuka: dua kepala emas di bawah bingkai
  b.box(-1.24,.885,0,.6,.05,.86,blk,0,30); for(const s of[-1,1]){ b.box(-1.26,.925,s*.24,.5,.06,.12,gold,0,34); for(let i=0;i<4;i++) b.box(-1.08-i*.12,.96,s*.24,.03,.02,.14,gry,0,35); b.add(ext([[-.9,1.06],[-1.7,.93],[-1.7,.9],[-.9,1.02]],s*.46-.035,s*.46+.035),'#fff',1,33); }
  // ekor kemas: bibir rendah sebaris dengan bahu
  b.add(ext([[R+.42,.9],[R+.02,.905],[R-.05,.9],[R-.04,.865],[R+.08,.78]],-.9,.9),'#fff',1,42,(x,y,q)=>[x+Math.pow(Math.abs(q)/.9,3)*.1,y-Math.max(0,Math.abs(q)-.7)*.25,q]); b.add(ext([[R-.02,.905],[R-.06,.905],[R-.06,.885],[R-.02,.885]],-.86,.86),gold,0,44,(x,y,q)=>[x+Math.pow(Math.abs(q)/.9,3)*.1,y-Math.max(0,Math.abs(q)-.7)*.25,q]);
  // belakang: empat ekzos berlian di tengah, peresap dalam
  b.box(R+.02,.66,0,.05,.22,.5,blk,0,18); for(const [q,y] of[[-.09,.58],[.09,.58],[0,.67],[0,.49]]) ekz(b,R-.03,y,q,.055,gold); b.box(R-.02,.4,.0,.03,.08,.36,'#f4f1e6',0,25); b.box(R+.02,.24,0,.14,.3,1.66,blk,0,58); for(let i=-4;i<5;i++) b.box(R-.1,.18,i*.17,.3,.22,.022,i%4===0?gold:gry,0,59);
}
// Lipan E: titisan air ekor panjang, roda belakang separuh tertutup, tiada ekzos, garisan cahaya depan belakang
function lipan(b,R,F,taper){
  const blk='#131218', gry='#3a3943', led='#7fe6ff', cy='#38e0ff', red='#ff2f3d', K=.46;
  lapis(b,1.3,F+.04,.36,.48,.85,'#fff',1,45,K,-.85,F+.0); lapis(b,1.3,F+.0,.48,.56,.84,'#fff',1,45,K,-.84,F-.16); lapis(b,1.3,F-.16,.56,.63,.82,'#fff',1,45,K-.02,-.82,F-.42); lapis(b,1.3,F+.0,.16,.36,.85,blk,0,18,K); lapis(b,1.4,F+.1,.09,.125,.9,'#fff',1,46,K); lapis(b,1.4,F+.065,.42,.455,.84,led,2,16,K);
  tepi2(b,(s,z)=>{ lp(b,z,.56,.82,.35,.425,1.4,F+.045,K,blk,0,24,0,-.0); for(let i=0;i<3;i++) lp(b,z,.6+i*.075,.64+i*.075,.36,.415,1.4,F+.06,K,led,2,16); b.add(ext([[1.9,.12],[F+.02,.12],[F+.02,.34],[1.9,.34]],...z(.4,.43)),'#fff',1,46);
    flare(b,1.4,.36,s,.4,.52,.74,.96,.08);
    // penutup roda belakang
    b.add(ext([[-2.2,.36],[-2.1,.68],[-1.75,.84],[-1.2,.88],[-.78,.8],[-.7,.4],[-.86,.24],[-.94,.36],[-1.06,.52],[-1.34,.6],[-1.62,.52],[-1.74,.36],[-1.8,.24],[-2.1,.24]],...z(.76,1.0)),'#fff',1,55,(x,y,q)=>[x,y,Math.abs(q)>.9?q*(1-Math.max(0,y-.6)*.35-Math.max(0,-1.7-x)*.22):q]);
    b.add(ext([[-.5,.66],[-.98,.74],[-.98,.6],[-.6,.42]],...z(.8,.86)),blk,0,31); b.add(ext([[-.8,.09],[1.0,.09],[1.0,.15],[-.8,.2]],...z(.78,.98)),blk,0,45); b.add(ext([[-.78,.2],[1.0,.15],[1.0,.165],[-.78,.218]],...z(.8,.985)),cy,2,47); b.add(ext([[.9,.56],[-.46,.62],[-.46,.635],[.9,.575]],...z(.81,.835)),'#fff',1,39);
 });
  // bumbung kaca penuh ke belakang
  b.add(ext([[.14,1.128],[-.1,1.165],[-.6,1.145],[-1.2,1.035],[-1.9,.86],[-1.9,.84],[-1.2,1.0],[-.6,1.11],[-.1,1.13],[.14,1.1]],-.44,.44,[]),'#0d0e15',3,13,(x,y,q)=>[x,y,q*(1-Math.max(0,-.6-x)*.42)]); 
  b.box(R+.04,.68,0,.06,.1,1.56,blk,0,18); b.box(R-.0,.69,0,.03,.03,1.52,red,2,16); for(const s of[-1,1]) for(let i=0;i<3;i++) b.box(R-.0,.655,s*(.55+i*.09),.03,.05,.03,red,2,16); b.box(R+.03,.53,0,.03,.09,.38,'#f4f1e6',0,25); b.box(R+.04,.27,0,.12,.26,1.5,blk,0,58); for(let i=-4;i<5;i++) b.box(R-.04,.2,i*.16,.26,.2,.02,gry,0,59); b.box(R-.17,.12,0,.02,.02,1.3,cy,2,60);
  for(const s of[-1,1]) b.add(ext([[1.3,.735],[1.62,.665],[1.62,.68],[1.32,.765]],s*.42-.05,s*.42+.05),'#fff',1,49);
}
// Naga GT1: kereta litar untuk jalan raya. Hidung panjang, empat lampu, corong bumbung, insang fender
function naga(b,R,F,taper){
  const blk='#131218', gry='#3a3943', stl='#cfd3da', led='#fffbe0', red='#ff2f3d', gold='#d9a62e', wht='#f4f1ea', K=.36;
  lapis(b,1.4,F+.02,.36,.46,.86,'#fff',1,45,K,-.86,F-.02); lapis(b,1.4,F-.02,.46,.55,.85,'#fff',1,45,K,-.85,F-.14); lapis(b,1.4,F-.14,.55,.63,.83,'#fff',1,45,K,-.83,F-.4); lapis(b,1.4,F+.0,.16,.36,.86,'#fff',1,45,K); lapis(b,1.4,F+.03,.18,.33,.56,blk,0,18,K); for(let i=-4;i<5;i++) b.box(F+.03-K*Math.pow(Math.abs(i*.12)/.82,2.2),.255,i*.12,.02,.14,.014,gry,0,19); lapis(b,1.4,F+.17,.08,.115,.96,blk,0,46,K); lapis(b,1.4,F+.175,.115,.128,.94,gold,0,47,K);
  tepi2(b,(s,z)=>{ lp(b,z,.5,.83,.45,.56,1.5,F-.0,K,blk,0,24,.03,.14); for(const [q,r] of[[.6,.05],[.73,.05]]) b.add(new T.SphereGeometry(r,8,6).translate(F-.06-K*Math.pow(q/.82,2.2),.525,s*q),led,2,16);
    flare(b,1.42,.37,s,.41,.56,.74,1.0,.1); flare(b,-1.34,.38,s,.42,.6,.74,1.06,.18); for(let i=0;i<4;i++) b.box(1.2+i*.12,.905-Math.abs(i-1.5)*.012,s*.87,.05,.03,.2,blk,0,56);
    b.add(ext([[.94,.56],[.7,.6],[.5,.3],[.9,.24]],...z(.8,.85)),blk,0,40); b.add(ext([[-.36,.74],[-.88,.84],[-.88,.42],[-.62,.36]],...z(.8,.88)),blk,0,31); b.box(-.62,.62,s*.89,.5,.02,.03,'#fff',1,32,(x,y,q)=>[x,y-(x+.62)*.12,q]); b.add(ext([[-.8,.09],[.96,.09],[.96,.2],[-.8,.25]],...z(.78,1.0)),blk,0,45); b.box(.08,.18,s*1.005,1.66,.02,.014,gold,0,47);
    b.box(R-.0,.68,s*.62,.05,.16,.42,blk,0,18); for(const q of[.52,.7]){ tube(b,R-.03,.69,s*q,.062,.05,red,2,24); tube(b,R-.056,.69,s*q,.024,.02,'#ffd9b0',2,25); } });
  b.add(ext([[R+.36,0.86],[R-.01,0.895],[R-.05,0.885],[R+.06,0.770]],-0.84,0.84),'#fff',1,42);
  // corong bumbung dan sirip
  b.add(ext([[.0,1.19],[-.06,1.32],[-.4,1.3],[-1.3,.98],[-1.3,.92],[-.4,1.16]],-.17,.17),'#fff',1,36,(x,y,q)=>[x,y,q*(1-Math.max(0,-x-.3)*.4)]); b.box(-.03,1.255,0,.03,.085,.26,blk,0,37);
  for(const s of[-1,1]) for(let i=0;i<4;i++) b.box(-.98-i*.14,1.03-i*.052,s*.4,.06,.02,.26,blk,0,43,(x,y,q)=>[x,y+(x+.98+i*.14)*.36,q]);
  b.box(R-.0,.68,0,.05,.14,.8,blk,0,18); for(let i=-3;i<4;i++) b.box(R-.028,.68,i*.11,.012,.11,.016,gry,0,19); b.box(R-.02,.52,0,.03,.09,.4,'#f4f1e6',0,25); for(const s of[-1,1]) ekz(b,R-.05,.42,s*.4,.075,stl); b.box(R-.0,.24,0,.14,.28,1.6,blk,0,58); for(let i=-4;i<5;i++) b.box(R-.14,.17,i*.17,.34,.2,.02,gry,0,59);
}
// Camar GT: roadster panjang dan rendah. Bonet panjang, lampu nipis, mulut rendah dan dua gelung di belakang kerusi
function camar(b,R,F,taper){
  const blk='#15141a', gry='#3a3944', stl='#cfd3da', led='#f4fbff', red='#ff2f3d', tan='#b5562f', dt='#7a3518';
  b.box(-.12,.885,0,1.12,.03,1.32,blk,0,30); tepi2(b,(s,z)=>{ b.add(ext([[-.76,.56],[.62,.56],[.62,.88],[.1,.87],[-.44,.9],[-.76,.93]],...z(.68,.82)),'#fff',1,34); b.add(ext([[-.7,.9],[-.4,.9],[.1,.87],[.6,.875],[.6,.89],[.1,.888],[-.4,.918],[-.7,.93]],...z(.66,.72)),blk,0,35); });
  b.box(.56,.85,0,.22,.16,1.34,blk,0,31); b.box(.445,.9,-.34,.02,.07,.26,led,2,16); b.box(.45,.86,.1,.02,.12,.24,gry,0,32); b.box(-.1,.88,0,.8,.09,.16,gry,0,32); stereng(b,.32,.97,-.34); for(const s of[-1,1]) kerusi(b,-.2,.8,s*.35,tan,dt);
  // cermin depan
  b.add(ext([[.9,.85],[.44,1.17],[.47,1.18],[.95,.85]],-.68,.68),'#1a2230',3,20,taper); b.add(ext([[.41,1.165],[.45,1.205],[.5,1.19],[.47,1.15]],-.7,.7),blk,0,21,taper); for(const s of[-1,1]) b.add(ext([[.88,.84],[.98,.84],[.5,1.19],[.42,1.18]],s>0?.67:-.72,s>0?.72:-.67),blk,0,21,taper);
  // penutup bumbung lipat, dua bonggol dan gelung
  b.add(ext([[-.74,.93],[-1.36,.925],[-1.36,.9],[-.74,.88]],-.64,.64),blk,0,60); for(const s of[-1,1]){ b.add(ext([[-.74,.92],[-.8,1.07],[-.98,1.07],[-1.5,.915]],s*.35-.2,s*.35+.2),'#fff',1,37,(x,y,z)=>[x,y,s*.35+(z-s*.35)*(1-Math.max(0,y-.92)*1.5)]); b.add(new T.TorusGeometry(.13,.024,6,14,Math.PI).rotateY(Math.PI/2).translate(-.72,1.02,s*.35),stl,0,36); for(const q of[-1,1]) b.box(-.72,.97,s*.35+q*.13,.045,.12,.045,stl,0,36); }
  // hidung melengkung, mulut rendah dan bibir
  lapis(b,1.5,F+.0,.44,.6,.82,'#fff',1,45,.3,-.82,F-.06); lapis(b,1.5,F-.06,.6,.68,.81,'#fff',1,45,.3,-.81,F-.24); lapis(b,1.4,F-.24,.68,.735,.79,'#fff',1,45,.28,-.79,F-.44); lapis(b,1.5,F+.02,.18,.44,.82,'#fff',1,45,.3); lapis(b,1.6,F+.035,.24,.42,.52,blk,0,18,.3); for(const y of[.29,.35]) lapis(b,1.62,F+.05,y,y+.014,.5,stl,0,19,.3); lapis(b,1.6,F+.09,.13,.165,.86,blk,0,46,.3); b.box(F+.045,.47,0,.012,.07,.34,'#f4f1e6',0,19);
  tepi2(b,(s,z)=>{ const L=(z0,z1,y0,y1,o,c,m,p)=>{ for(let i=0;i<6;i++){ const a=z0+(z1-z0)*i/6, e=z0+(z1-z0)*(i+1)/6, up=(a-z0)*.16; b.add(ext([[1.5,y0+up],[F+o,y0+up],[F+o-.05,y1+up],[1.5,y1+up]],...z(a,e)),c,m,p,(x,y,q)=>[x>1.51?x-.3*Math.pow(Math.abs(q)/.82,2.2):x,y,q]); } };
    L(.42,.8,.53,.62,.01,blk,0,24); L(.45,.79,.575,.6,.026,led,2,16); L(.62,.79,.545,.565,.026,led,2,16); L(.6,.8,.24,.38,.03,blk,0,22);
    flare(b,1.32,.37,s,.4,.53,.72,.92,.08); flare(b,-1.26,.37,s,.4,.57,.72,.97,.16); b.add(ext([[-.76,.11],[.86,.11],[.86,.18],[-.76,.21]],...z(.76,.9)),blk,0,45); b.add(ext([[.9,.46],[.72,.68],[.67,.68],[.82,.46]],...z(.805,.835)),blk,0,40); b.box(.76,.58,s*.838,.13,.02,.012,stl,0,41); b.add(ext([[.62,.72],[-.84,.76],[-.84,.775],[.62,.735]],...z(.81,.834)),'#fff',1,39);
    b.box(.66,1.0,s*.86,.13,.1,.17,'#fff',1,15); b.box(.59,1.0,s*.86,.012,.075,.13,'#9fc4d8',0,15); b.box(R-.0,.68,s*.52,.06,.12,.56,blk,0,18); b.box(R-.035,.705,s*.53,.03,.03,.5,red,2,16); b.box(R-.035,.655,s*.66,.03,.03,.24,red,2,16); b.box(R-.035,.655,s*.45,.03,.03,.12,'#ff9a2a',2,17); for(const q of[.36,.5]){ tube(b,R-.02,.24,s*q,.055,.24,stl); tube(b,R-.145,.24,s*q,.04,.02,'#050507'); } });
  b.add(ext([[R+.5,.875],[R+.02,.93],[R-.04,.925],[R+.06,.8]],-.7,.7),'#fff',1,42); b.box(R-.02,.26,0,.1,.16,1.24,blk,0,58); for(let i=-2;i<3;i++) b.box(R-.06,.22,i*.14,.12,.1,.02,gry,0,59); b.box(R-.02,.5,0,.03,.1,.4,'#f4f1e6',0,19); for(const s of[-1,1]) b.add(ext([[.98,.845],[1.6,.775],[1.6,.79],[1.0,.868]],s*.36-.05,s*.36+.05),'#fff',1,49);
}
// Pari X: crossover coupe. Badan tinggi berlapik hitam, bumbung melandai, lampu nipis di atas dan lampu utama di bawah
function pari(b,R,F,taper){
  const blk='#16151b', gry='#3a3944', stl='#cfd3da', led='#f4fbff', red='#ff2f3d', amb='#ff9a2a';
  lapis(b,1.5,F+.0,.62,.76,.82,'#fff',1,45,.28,-.82,F-.03); lapis(b,1.5,F-.03,.76,.83,.81,'#fff',1,45,.28,-.81,F-.18); lapis(b,1.4,F-.18,.83,.88,.79,'#fff',1,45,.26,-.79,F-.42); lapis(b,1.5,F+.02,.24,.62,.82,'#fff',1,45,.28);
  lapis(b,1.6,F+.035,.5,.68,.42,blk,0,18,.28); for(let i=-5;i<6;i++) b.box(F+.035-.28*Math.pow(Math.abs(i*.07)/.82,2.2),.59,i*.07,.02,.13,.014,stl,0,19); lapis(b,1.6,F+.05,.22,.4,.8,blk,0,46,.28); lapis(b,1.6,F+.075,.24,.29,.44,stl,0,47,.28); b.box(F+.06,.45,0,.012,.08,.36,'#f4f1e6',0,20);
  const L=(z,z0,z1,y0,y1,o,c,m,p,up=0)=>{ for(let i=0;i<6;i++){ const a=z0+(z1-z0)*i/6, e=z0+(z1-z0)*(i+1)/6, u=(a-z0)*up; b.add(ext([[1.5,y0+u],[F+o,y0+u],[F+o-.01,y1+u],[1.5,y1+u]],...z(a,e)),c,m,p,(x,y,q)=>[x>1.51?x-.28*Math.pow(Math.abs(q)/.82,2.2):x,y,q]); } };
  tepi2(b,(s,z)=>{ L(z,.44,.82,.68,.745,.012,blk,0,24,.06); L(z,.46,.815,.7,.725,.028,led,2,16,.06); L(z,.56,.82,.42,.58,.03,blk,0,22); L(z,.61,.79,.46,.54,.045,led,2,16); L(z,.74,.82,.4,.42,.04,amb,2,17);
    klad(b,1.32,.42,s,.42,.53,.78,.93); klad(b,-1.3,.42,s,.42,.53,.78,.93); b.add(ext([[-.8,.18],[.82,.18],[.82,.38],[.6,.34],[-.6,.34],[-.8,.38]],...z(.79,.9)),blk,0,45); b.box(0,.245,s*.9,1.3,.03,.03,stl,0,46); b.add(ext([[1.0,.78],[-1.2,.86],[-1.2,.88],[1.0,.8]],...z(.81,.836)),'#fff',1,39); b.add(ext([[-.9,.56],[-1.14,.86],[-1.24,.86],[-1.06,.56]],...z(.8,.83)),'#fff',1,38);
    b.box(.8,1.06,s*.88,.14,.12,.18,blk,0,15); b.box(.725,1.06,s*.88,.012,.09,.14,'#9fc4d8',0,15); b.add(ext([[-1.2,1.475-.13],[-.6,1.54],[.0,1.555],[.0,1.535],[-.6,1.515],[-1.2,1.33]],...z(.56,.6)),blk,0,50); b.box(R+.02,.86,s*.62,.06,.09,.36,blk,0,18); b.box(R-.015,.88,s*.6,.03,.035,.4,red,2,16); b.box(R-.015,.83,s*.72,.03,.035,.16,red,2,16); b.box(R-.0,.42,s*.66,.04,.05,.14,amb,2,17); b.box(R-.05,.3,s*.46,.05,.07,.22,stl,0,51); });
  b.box(R-.01,.885,0,.03,.025,.84,red,2,16); b.box(R-.01,.38,0,.1,.24,1.5,blk,0,58); b.box(R-.05,.27,0,.06,.08,.6,stl,0,52); b.box(R-.02,.64,0,.03,.11,.42,'#f4f1e6',0,19); b.add(ext([[R+.22,1.02],[R-.0,1.08],[R-.03,1.05],[R+.08,.98]],-.72,.72),'#fff',1,42); b.add(ext([[-1.24,1.36],[-1.52,1.3],[-1.54,1.27],[-1.24,1.32]],-.6,.6),blk,0,43,taper); b.add(new T.ConeGeometry(.045,.12,4).rotateZ(.6).translate(-1.0,1.47,0),blk,0,44);
  for(const s of[-1,1]) b.add(ext([[1.0,.955],[1.5,.905],[1.5,.92],[1.0,.98]],s*.4-.05,s*.4+.05),'#fff',1,49);
}
// Jerung V8: coupe berotot. Gril hitam lebar dengan lampu nipis di dalam, bonet bertulang dengan salur udara, bahu lebar dan empat ekzos
function jerung(b,R,F,taper){
  const blk='#141319', gry='#393843', stl='#cfd3da', led='#f4fbff', red='#ff2436', amb='#ff9a2a';
  lapis(b,1.6,F-.02,.72,.8,.82,'#fff',1,45,.18,-.82,F-.08); lapis(b,1.5,F-.08,.8,.855,.8,'#fff',1,45,.18,-.8,F-.3); lapis(b,1.6,F+.0,.2,.72,.82,'#fff',1,45,.18);
  lapis(b,1.7,F+.02,.5,.7,.76,blk,0,18,.18); for(const y of[.55,.6,.65]) lapis(b,1.7,F+.03,y,y+.012,.44,gry,0,19,.18); lapis(b,1.7,F+.03,.22,.4,.6,blk,0,18,.18); for(let i=-3;i<4;i++) b.box(F+.025,.31,i*.15,.02,.16,.016,gry,0,20); lapis(b,1.7,F+.09,.14,.175,.88,blk,0,46,.18); b.box(F+.035,.45,0,.012,.08,.36,'#f4f1e6',0,22);
  const L=(z,z0,z1,y0,y1,o,c,m,p)=>{ for(let i=0;i<5;i++){ const a=z0+(z1-z0)*i/5, e=z0+(z1-z0)*(i+1)/5; b.add(ext([[1.6,y0],[F+o,y0],[F+o,y1],[1.6,y1]],...z(a,e)),c,m,p,(x,y,q)=>[x>1.61?x-.18*Math.pow(Math.abs(q)/.82,2.2):x,y,q]); } };
  tepi2(b,(s,z)=>{ L(z,.44,.79,.52,.69,.03,'#0b0b0f',0,24); L(z,.46,.78,.62,.675,.055,led,2,16); L(z,.46,.78,.535,.585,.055,led,2,16); L(z,.64,.8,.24,.4,.03,blk,0,22); L(z,.7,.78,.42,.44,.03,amb,2,17);
    flare(b,1.36,.39,s,.42,.57,.73,.97,.08); flare(b,-1.3,.39,s,.42,.62,.73,1.03,.18); b.add(ext([[-.78,.12],[.86,.12],[.86,.2],[-.78,.23]],...z(.78,.96)),blk,0,45); b.add(ext([[.8,.72],[-.9,.8],[-.9,.825],[.8,.75]],...z(.81,.84)),'#fff',1,39);
    b.add(ext([[.9,.48],[.74,.48],[.72,.66],[.86,.66]],...z(.81,.835)),blk,0,40); for(let i=0;i<2;i++) b.box(.805-i*.0,.53+i*.07,s*.838,.13,.02,.012,stl,0,41); b.add(ext([[-.72,.36],[-.82,.36],[-.98,.76],[-.84,.76]],...z(.81,.832)),blk,0,41);
    b.box(.72,1.02,s*.87,.14,.11,.18,'#fff',1,15); b.box(.645,1.02,s*.87,.012,.085,.14,'#9fc4d8',0,15); for(let i=0;i<3;i++) b.box(R-.035,.74,s*(.36+i*.17),.03,.12,.11,red,2,16); b.box(R-.0,.29,s*.66,.05,.06,.2,amb,2,17); for(const q of[.34,.5]){ tube(b,R-.04,.22,s*q,.065,.26,stl); tube(b,R-.175,.22,s*q,.048,.02,'#050507'); } });
  // belakang: panel hitam penuh, bibir ekor, peresap
  b.box(R-.0,.74,0,.06,.2,1.6,blk,0,18); b.box(R-.03,.52,0,.03,.11,.42,'#f4f1e6',0,19); b.box(R-.02,.24,0,.12,.18,1.36,blk,0,58); for(let i=-2;i<3;i++) b.box(R-.07,.2,i*.12,.14,.12,.02,gry,0,59); b.add(ext([[R+.42,.945],[R-.0,1.03],[R-.04,1.0],[R+.06,.88]],-.76,.76),'#fff',1,42);
  // bonet: bonjolan kuasa dengan dua salur, tulang tepi
  b.add(ext([[.98,.915],[1.72,.855],[1.7,.875],[1.5,.915],[1.02,.965]],-.26,.26),'#fff',1,31); for(const s of[-1,1]){ b.box(1.2,.952,s*.13,.26,.014,.12,blk,0,32,(x,y,z)=>[x,y-(x-1.02)*.105,z]); b.add(ext([[.96,.92],[1.7,.862],[1.7,.878],[.98,.945]],s*.56-.04,s*.56+.04),'#fff',1,49); }
}
function jentayu(b,R,F,taper){
  const blk='#111117', gry='#34343e', stl='#c8ccd6', led='#f4fbff', amb='#ff9a2a', red='#ff2436', tan='#c98a4b', dt='#8f5c2e';
  // hidung runcing: profil sisi disapu ke belakang mengikut jarak dari tengah, jadi bentuk V yang licin
  const X0=1.32, PF=[[X0,.785],[1.6,.735],[1.86,.64],[2.06,.53],[2.16,.43]], sap=z=>1-.32*Math.pow(Math.abs(z)/.86,1.2), kx=(x,z)=>X0+(x-X0)*sap(z);
  const pf=p=>{ for(let i=0;i<PF.length-1;i++) if(p<=PF[i+1][0]){ const [a,y]=PF[i],[c,w]=PF[i+1]; return y+(w-y)*(p-a)/(c-a); } return .43; }, atas=(x,z)=>pf(X0+(x-X0)/sap(z));
  for(let i=0;i<20;i++){ const z0=-.86+i*.086, z1=z0+.086, m=Math.abs(z0+.043), q=X0+.45/sap(m); b.add(ext([...PF,[2.12,.37],[2.02,.33],[2.08,.24],[2.1,.17],...(m>.5?[[q,.17],[q,pf(q)-.05],[X0,.735]]:[[X0,.17]])],z0,z1),'#fff',1,45,(x,y,z)=>[kx(x,z),y,z]); }
  for(let i=0;i<20;i++){ const z=-.817+i*.086, a=Math.abs(z); if(a<.7) b.box(kx(2.07,z)+.015,.285+a*.05,z,.06,.13-a*.1,.09,blk,0,19); b.box(kx(2.14,z)-.02,.155,z,.14,.03,.09,blk,0,47); }
  for(const z of[-.4,-.2,.2,.4]) b.box(kx(2.1,z)+.02,.29,z,.04,.1,.016,gry,0,20);
  // kokpit: lantai gelap, sisi pintu, papan pemuka dan dua tempat duduk
  b.box(-.11,.61,0,.9,.02,1.36,blk,0,30); b.box(.33,.74,0,.16,.16,1.34,gry,0,31); b.box(.25,.79,0,.04,.05,1.2,blk,0,32); b.box(-.1,.68,0,.7,.14,.16,gry,0,33);
  for(const s of[-1,1]){
    b.add(ext([[-.62,.52],[.46,.52],[.46,.8],[.2,.83],[-.4,.89],[-.62,.92]],s>0?.69:-.82,s>0?.82:-.69),'#fff',1,34); b.box(-.1,.845,s*.75,.72,.02,.1,blk,0,35,(x,y,z)=>[x,y-(x+.1)*.085,z]);
    b.box(-.18,.68,s*.34,.34,.1,.36,tan,0,22); b.box(-.4,.86,s*.34,.11,.36,.36,tan,0,22,(x,y,z)=>[x-(y-.7)*.25,y,z]); b.box(-.345,.87,s*.34,.03,.26,.12,dt,0,23,(x,y,z)=>[x-(y-.7)*.25,y,z]); b.box(-.47,1.06,s*.34,.09,.1,.2,tan,0,22);
    // gelung keselamatan dan bonggol yang mengalir ke belakang
    b.add(new T.TorusGeometry(.12,.024,6,14,Math.PI).rotateY(Math.PI/2).translate(-.62,1.0,s*.34),stl,0,36); b.box(-.62,.97,s*.46,.045,.1,.045,stl,0,36); b.box(-.62,.97,s*.22,.045,.1,.045,stl,0,36);
    b.add(ext([[-.62,.9],[-.66,1.05],[-.86,1.05],[-1.62,.87],[-1.62,.82],[-.62,.82]],s*.34-.2,s*.34+.2),'#fff',1,37,(x,y,z)=>[x,y,s*.34+(z-s*.34)*(1-Math.max(0,y-.9)*2.2)]);
    // lampu bilah: relung gelap yang menipis ke tengah dan naik ke fender, dengan jalur cahaya
    for(let i=0;i<14;i++){ const u=i/13, z=s*(.34+u*.4), x=1.93-u*.27, w=.07+u*.15, ln=(dx,h,l,c,m,p)=>b.box(x+dx,atas(x+dx,z)+h,z,l,.03,.045,c,m,p,(X,Y,Z)=>[X,Y+atas(X,z)-atas(x+dx,z),Z]); ln(0,.006,w,blk,0,18); if(i>0) ln(w*.2,.034,.045+u*.06,led,2,16); if(i>10) ln(-w*.2,.034,w*.5,led,2,16); }
    b.box(kx(2.1,.78),.36,s*.78,.05,.03,.08,amb,2,17);
    flare(b,1.36,.37,s,.41,.54,.74,.96,.1); flare(b,-1.3,.37,s,.41,.6,.74,1.04,.2);
    // salur sisi: empat sirip bulu melengkung sebelum roda belakang
    b.add(ext([[-.76,.4],[-.3,.5],[-.34,.72],[-.72,.78]],s>0?.8:-.832,s>0?.832:-.8),blk,0,24); for(let i=0;i<3;i++) b.add(ext([[-.74,.47+i*.09],[-.36,.52+i*.07],[-.38,.55+i*.07],[-.74,.53+i*.09]],s>0?.826:-.85,s>0?.85:-.826),'#fff',1,38);
    b.add(ext([[-.72,.1],[.84,.1],[.86,.17],[-.72,.22]],s>0?.78:-.95,s>0?.95:-.78),blk,0,45);
    // belakang: lampu bulu dan ekzos
    b.box(R-.0,.66,s*.58,.06,.16,.46,blk,0,18); for(let i=0;i<3;i++) b.box(R-.035,.7-i*.04,s*(.66-i*.06),.03,.022,.26-i*.05,red,2,16); b.box(R-.035,.6,s*.76,.03,.03,.08,amb,2,17); tube(b,R-.08,.3,s*.17,.075,.22,stl); tube(b,R-.2,.3,s*.17,.055,.02,'#050507');
  }
  // cermin depan rendah berbingkai
  b.add(ext([[.38,.8],[.32,1.14],[.36,1.17],[.95,.8]],-.66,.66),'#1a2230',3,20,taper); b.add(ext([[.29,1.13],[.33,1.185],[.39,1.17],[.36,1.12]],-.68,.68),blk,0,21,taper); for(const s of[-1,1]) b.add(ext([[.9,.79],[.98,.79],[.39,1.17],[.33,1.15]],s>0?.66:-.7,s>0?.7:-.66),blk,0,21,taper);
  // stereng
  b.add(new T.TorusGeometry(.1,.018,6,14).rotateY(Math.PI/2).rotateZ(.35).translate(.17,.88,-.34),blk,0,39);
  // bonet: tulang lembut dan dua salur kecil, plat
  b.add(ext([[1.0,.815],[1.32,.8],[1.6,.75],[1.86,.655],[2.04,.55],[2.0,.5],[1.0,.74]],-.1,.1),'#fff',1,40,(x,y,z)=>[x,y,z*(2.6-x*1.05)]); for(const s of[-1,1]) b.add(ext([[1.24,.78],[1.52,.73],[1.52,.762],[1.24,.806]],s*.36-.08,s*.36+.08),blk,0,41); b.box(2.135,.29,0,.015,.06,.26,'#f4f1e6',0,25);
  // enjin di bawah kaca berbilah, penyebar belakang
  b.box(-1.18,.925,0,.62,.02,.28,blk,0,42,(x,y,z)=>[x,y+(x+1.18)*.04,z]); for(let i=0;i<5;i++) b.box(-.96-i*.11,.942,0,.035,.02,.26,gry,0,43); b.box(R-.0,.47,0,.03,.09,.36,'#f4f1e6',0,25); b.box(R+.02,.24,0,.1,.18,1.3,blk,0,19); for(const z of[-.5,-.33,.33,.5]) b.box(R-.06,.19,z,.18,.13,.025,gry,0,44);
}
export function carBody(key){
  const t=TYPES[key], b=new Builder(), R=t.rear, F=t.front, blk='#15141a'; if(t.loft){ b.ek=new Builder(); t.custom(b,R,F); EKZ[key]=b.ek.build(); return b.build(); }
  const taper=(x,y,z)=>[x,y,z*(1-(t.tp??.24)*Math.max(0,y-BELT)/.45)];
  const arch=cx=>{ const o=[],r=.385,a0=Math.asin((.17-WR)/r); for(let i=0;i<=9;i++){ const a=a0+(Math.PI-2*a0)*i/9; o.push([cx+Math.cos(a)*r,WR+Math.sin(a)*r]); } return o; };
  const cowl=t.top[t.top.length-1][0];
  const Fb=F-(t.bulat||0), body=[[R+.05,.2],[R,.32],[R,.52],[R+.05,.56],...t.deck.map(d=>[d[0]+.03,d[1]]),[cowl-.02,t.cy||.86],...(t.nose||[[F-.7,.79],[F-.16,.7],[F-.05,.56]]),[Fb,.52],[Fb,.32],[Fb-.08,.17],...arch(t.ax[1]),...arch(t.ax[0])];
  b.add(ext(body,-HW,HW,[],.05),'#fff',1,10);
  b.box((R+Fb)/2,.42,0,Fb-R-.3,.4,1.16,'#08080b',0,9);
  // skirt dan bibir bampar
  b.box((t.ax[0]+t.ax[1])/2,.18,0,t.ax[1]-t.ax[0]-.8,.08,1.66,blk,0,11);
  if(!t.bulat) b.box(F-.13,.16,0,.3,.07,1.6,blk,0,11);
  // kabin
  const roof=t.top.slice(1,-1); if(!t.open){
  b.add(ext(t.top.map(([x,y],i)=>[x,y-(i&&i<t.top.length-1?.02:0)]),-.73,.73),'#0b0c12',3,20,taper);
  for(const s of[-1,1]) b.add(ext(t.top,s>0?.72:-.77,s>0?.77:-.72,t.win),'#fff',1,12,taper);
  b.add(ext([...roof,...roof.slice().reverse().map(([x,y])=>[x,y-.05])],-.765,.765),t.modern?'#fff1e6':'#fff',t.modern?0:1,13,taper); }
  for(const s of[-1,1]){
    const z=s*HW;
    t.sep.forEach(x=>b.box(x,1.04,s*.745,.045,.34,.03,'#33343f',0,21,taper));
    if(!t.open) b.box((t.sep[t.sep.length-1]??-.32)+.17,.97,s*.735,.13,.19,.02,t.seat,0,22,taper);
    t.doors.forEach(x=>b.box(x,.53,z,.03,.6,.012,'#17161c',5,10));
    t.handle.forEach(x=>b.box(x,.75,z,.15,.045,.035,blk,0,14));
    b.box(cowl-.17,.92,s*.86,.16,.12,.15,'#fff',1,15);
    b.box(cowl-.255,.92,s*.86,.015,.09,.12,'#9fc4d8',0,15);
    if(t.custom) continue;
    b.box(F-.62,.6,z,.09,.045,.03,'#ff7a1c',2,14);
    b.box(F-.1,.625,s*.62,.16,.11,.41,'#fff6cf',2,16);
    b.box(F-.23,.625,s*.735,.1,.11,.18,'#ff8a1f',2,17);
    b.box(R+.07,.69,s*.63,.13,.15,.4,'#e0242a',2,16);
    b.box(R+.17,.69,s*.74,.07,.15,.175,'#ff8a1f',2,17);
    b.box(t.ax[0]+.55,.9,0,.01,.01,.01,blk);
  }
  if(t.custom) t.custom(b,R,F,taper); else {
  b.box(F-.055,.62,0,.05,.09,.82,'#101014',0,18);
  b.box(F-.01,.36,0,.03,.12,.95,'#101014',0,18);
  for(const s of[-1,1]) b.box(F+.005,.34,s*.62,.03,.07,.14,'#ffd34d',2,18);
  b.box(F+.01,.44,0,.03,.09,.4,'#f4f1e6',0,19); b.box(R-.01,.47,0,.03,.1,.4,'#f4f1e6',0,19);
  b.box(cowl-.1,.875,.2,.06,.02,.5,'#0c0c10',0,18);
  const ex=new T.CylinderGeometry(.05,.05,.24,8); ex.rotateZ(Math.PI/2); ex.translate(R,.19,.5); b.add(ex,'#a9b6cc',0,19); }
  t.extra?.(b);
  if(t.spoil==='roof'){ const [x,y]=t.top[2]; b.add(ext([[x+.12,y],[x-.15,y+.05],[x-.18,y+.01],[x-.02,y-.06]],-.6,.6),'#fff',1,24); }
  if(t.spoil==='wing'){ b.box(R+.2,1.0,0,.26,.045,1.4,'#fff',1,24); for(const s of[-1,1]) b.box(R+.22,.92,s*.6,.1,.16,.05,'#fff',1,25);
    const an=new T.CylinderGeometry(.016,.016,.55,4); an.rotateZ(1.05); an.translate(-.22,1.42,.5); b.add(an,'#c8ccd6',0,26); }
  if(t.spoil==='duck'){ b.add(ext([[R+.38,.95],[R-.02,1.06],[R-.03,1.01],[R+.2,.86]],-.66,.66),'#fff',1,24); }
  return b.build();
}
function panglima(b,R,F,taper){
  const t=TYPES.panglima, nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; };
  const h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], line=[[cw,t.cy],...t.nose], bh=x=>nk(line,x), X=(a,c,n=8)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const blk='#131218', gry='#3a3943', stl='#cfd3da', led='#f2f8ff', kaca='#1c2533', red='#ff2f3d', amb='#ff9a2e', S=[-1,1], K=.2, cv=z=>K*Math.pow(Math.abs(z)/.86,2.4);
  const kulit=(a,c,o0,o1,z0,z1,cl,m,p,f,H=h)=>{ const xs=X(a,c); b.add(ext([...xs.map(x=>[x,H(x)+o1]),...xs.slice().reverse().map(x=>[x,H(x)+o0])],z0,z1),cl,m,p,f); };
  // muka tegak: bampar, dahi dan pinggir bonet membulat sedikit sahaja
  lapis(b,F-.34,F+.0,.15,.32,.88,'#fff',1,45,K); lapis(b,F-.34,F+.03,.32,.56,.88,'#fff',1,45,K); lapis(b,F-.4,F+.03,.56,.65,.87,'#fff',1,44,K,-.87,F-.03); lapis(b,F-.6,F-.03,.65,.72,.86,'#fff',1,44,K,-.86,F-.15); lapis(b,F-.8,F-.15,.72,.775,.84,'#fff',1,44,K,-.84,F-.42);
  // gril rendah lebar: tiga bilah melintang dan tulang keris di tengah
  for(const [y0,y1,w] of[[.29,.35,.5],[.35,.45,.56],[.45,.52,.5]]) lapis(b,F-.2,F+.045,y0,y1,w,blk,0,18,K);
  for(const y of[.345,.405,.465]) lapis(b,F-.1,F+.062,y,y+.018,.5,gry,0,19,K); b.add(ext([[F+.02,.27],[F+.085,.29],[F+.075,.53],[F+.02,.55]],-.03,.03),'#fff',1,20);
  lapis(b,F-.3,F+.03,.17,.235,.6,blk,0,47,K); lapis(b,F-.34,F+.1,.1,.135,.93,blk,0,46,K);
  tepi2(b,(s,z)=>{
    // lampu: kaca gelap condong, jalur siang di bawah dan dua mata
    lp(b,z,.46,.85,.545,.645,F-.4,F+.05,K,kaca,3,22,.045,.07); lp(b,z,.47,.85,.548,.566,F-.3,F+.062,K,led,2,16,.045,.0);
    for(const q of[.58,.71]) b.add(new T.SphereGeometry(.034,8,6).translate(F+.018-cv(q),.612+(q-.46)*.1,s*q),led,2,16);
    // corong udara sisi bampar
    lp(b,z,.64,.85,.21,.38,F-.3,F+.035,K,blk,0,47,.0,.0); lp(b,z,.64,.85,.29,.305,F-.3,F+.05,K,gry,0,48,.0,.0);
    flare(b,t.ax[1],.37,s,.41,.56,.74,.99,.1); flare(b,t.ax[0],.39,s,.42,.62,.74,1.06,.16);
    // bahu belakang mengalir ke ekor
    b.add(ext([[-.62,.84],[-.95,.93],[-1.4,.985],[-1.78,.95],[-2.0,.885],[-2.0,.76],[-.62,.76]],...z(.6,.95)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.76)*.55,q]);
    // insang di belakang roda depan, garis sisi dan skirt
    b.add(ext([[1.0,.66],[.72,.66],[.58,.44],[.9,.4]],...z(.8,.845)),blk,0,31); for(let i=0;i<2;i++) b.box(.8-i*.03,.51+i*.075,s*.85,.2,.018,.014,stl,0,32);
    b.add(ext([[-.84,.1],[1.02,.1],[1.05,.19],[-.84,.21]],...z(.78,.97)),blk,0,45);
    b.box(-.42,.77,s*.83,.15,.03,.02,blk,0,14);
    // lampu belakang nipis melintang
    b.box(R-.05,.72,s*.56,.08,.13,.56,blk,0,18); b.box(R-.095,.735,s*.57,.03,.045,.5,red,2,16); b.box(R-.095,.69,s*.7,.03,.022,.22,amb,2,17);
    for(const q of[.44,.6]) ekz(b,R-.05,.28,s*q,.062,stl);
  });
  // belakang: bampar bulat, panel, peresap
  lapis(b,R+.24,R-.05,.34,.62,.88,'#fff',1,45,-.1); b.box(R-.05,.72,0,.06,.1,.6,blk,0,18); b.box(R-.055,.48,0,.03,.1,.36,'#f4f1ea',0,25);
  b.box(R-.02,.22,0,.12,.18,1.4,blk,0,60); for(let i=-2;i<3;i++) b.box(R-.09,.19,i*.13,.06,.12,.02,gry,0,61);
  b.add(ext([[R+.3,.89],[R+.02,.895],[R-.06,.915],[R-.06,.885],[R+.04,.78],[R+.3,.78]],-.82,.82),'#fff',1,43);
  // bumbung karbon dan cermin belakang landai
  kulit(-.84,-.03,-.03,.012,-.6,.6,'#1b1b22',0,33,taper); kulit(-1.62,-.92,-.03,.01,-.55,.55,'#0d0e15',3,34,taper);
  // bonet licin dengan bonjol rendah di tengah
  { const xs=X(cw+.14,F-.42,8), w=[.34,.24]; b.add(ext([...xs.map((x,i)=>[x,bh(x)+(i===0||i===8?.004:.035)]),...xs.slice().reverse().map(x=>[x,bh(x)-.03])],-1,1),'#fff',1,49,(x,y,q)=>[x,y,q*(w[0]+(w[1]-w[0])*(x-xs[0])/(xs[8]-xs[0]))]); }
}
function kenanga(b,R,F,taper){
  const t=TYPES.kenanga, nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; };
  const h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], line=[[cw,t.cy],...t.nose], bh=x=>nk(line,x), X=(a,c,n=8)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const blk='#131218', gry='#3a3943', stl='#dfe2e8', led='#f4f9ff', red='#ff2f3d', amb='#ff9a2e', K=.24, cv=z=>K*Math.pow(Math.abs(z)/.82,2.2);
  const kulit=(a,c,o0,o1,z0,z1,cl,m,p,f,H=h)=>{ const xs=X(a,c,12); b.add(ext([...xs.map(x=>[x,H(x)+o1]),...xs.slice().reverse().map(x=>[x,H(x)+o0])],z0,z1),cl,m,p,f); };
  // muka jerung: dahi menganjur di atas, jalur gelap tenggelam di bawahnya, bampar licin
  lapis(b,F-.3,F-.04,.15,.4,.87,'#fff',1,45,K); lapis(b,F-.34,F-.07,.4,.57,.86,blk,0,18,K); lapis(b,F-.5,F+.05,.565,.65,.87,'#fff',1,44,K,-.87,F-.02); lapis(b,F-.8,F-.02,.65,.735,.85,'#fff',1,44,K,-.85,F-.36);
  lapis(b,F-.2,F-.045,.53,.546,.8,led,2,16,K); lapis(b,F-.2,F-.05,.425,.437,.46,gry,0,19,K); lapis(b,F-.2,F-.05,.465,.477,.46,gry,0,19,K);
  lapis(b,F-.3,F-.015,.2,.285,.5,blk,0,47,K); lapis(b,F-.3,F+.045,.1,.13,.9,blk,0,46,K);
  tepi2(b,(s,z)=>{
    // tiga mata kecil dalam jalur gelap, corong menegak di bucu
    for(const q of[.54,.64,.74]) b.box(F-.055-cv(q),.482,s*q,.05,.062,.066,led,2,16); lp(b,z,.68,.8,.19,.36,F-.3,F-.015,K,blk,0,47); lp(b,z,.735,.75,.2,.35,F-.3,F+.0,K,amb,2,17);
    flare(b,t.ax[1],.39,s,.43,.56,.74,.96,.06); flare(b,t.ax[0],.4,s,.43,.6,.74,1.02,.1);
    // pinggul belakang besar mengalir dari pintu ke ekor
    b.add(ext([[-.3,.83],[-.8,.915],[-1.3,.965],[-1.75,.95],[-2.06,.88],[-2.1,.76],[-.3,.74]],...z(.6,.94)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.72)*.52,q]);
    // garis krom tunggal: ikut lengkung bumbung dari cermin depan sampai ekor
    kulit(-1.92,-.04,-.03,.02,...z(.6,.65),stl,0,34,taper);
    // bilah krom belakang roda depan, pemegang terbenam, skirt
    b.add(ext([[.98,.62],[1.03,.62],[.9,.3],[.85,.3]],...z(.8,.85)),stl,0,32); b.add(ext([[.97,.62],[.86,.62],[.74,.36],[.84,.3]],...z(.8,.836)),blk,0,31);
    b.box(-.42,.77,s*.836,.16,.024,.02,blk,0,14); b.add(ext([[-.9,.1],[1.0,.1],[1.02,.185],[-.9,.205]],...z(.77,.94)),blk,0,45); b.box(.05,.205,s*.93,1.7,.012,.02,stl,0,46);
    // lampu belakang: empat kelopak condong setiap sisi
    for(let i=0;i<4;i++) b.box(R-.075+cv(.3+i*.13)*.35,.665,s*(.32+i*.13),.03,.13,.062,red,2,16+0,(x,y,q)=>[x,y,q+s*(y-.665)*.55]); b.box(R-.06,.565,s*.62,.03,.018,.36,amb,2,17);
    ekz(b,R-.04,.235,s*.44,.058,stl); ekz(b,R-.04,.235,s*.59,.058,stl);
  });
  // ekor: panel gelap penuh, bibir atas, peresap
  lapis(b,R+.26,R-.04,.32,.54,.88,'#fff',1,45,-.12); lapis(b,R+.26,R-.03,.54,.8,.86,blk,0,18,-.12); lapis(b,R+.3,R-.05,.79,.86,.86,'#fff',1,43,-.12); b.box(R-.055,.44,0,.03,.1,.36,'#f4f1ea',0,25); b.box(R-.0,.2,0,.1,.17,1.4,blk,0,60); for(const z of[-.24,0,.24]) b.box(R-.06,.17,z,.06,.11,.02,gry,0,61);
  // bumbung hitam terapung, cermin belakang, bibir bumbung
  kulit(-1.84,-.05,-.03,.012,-.6,.6,'#14141b',3,33,taper); { const a=t.top[0], c=t.top[1]; b.add(ext([[a[0]+.02,a[1]+.02],[c[0]-.02,c[1]],[c[0]+.03,c[1]-.05],[a[0]+.08,a[1]-.01]],-.57,.57),'#0b0c12',3,35,taper); b.add(ext([[c[0]+.16,c[1]+.05],[c[0]-.15,c[1]+.03],[c[0]-.16,c[1]+.008],[c[0]+.14,c[1]]],-.6,.6),'#fff',1,41,taper); }
  // bonet panjang dengan satu tulang tengah sahaja
  { const xs=X(cw+.1,F-.36,9); b.add(ext([...xs.map((x,i)=>[x,bh(x)+(i===0||i===9?.004:.032)]),...xs.slice().reverse().map(x=>[x,bh(x)-.03])],-1,1),'#fff',1,49,(x,y,q)=>[x,y,q*(.2-(x-xs[0])*.085)]); }
}
function seroja(b,R,F,taper){
  const t=TYPES.seroja, nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; };
  const h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], line=[[cw,t.cy],...t.nose], bh=x=>nk(line,x), X=(a,c,n=8)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const blk='#131218', gry='#3a3943', stl='#dfe2e8', led='#f4f9ff', red='#ff2f3d', amb='#ff9a2e', K=.2, cv=z=>K*Math.pow(Math.abs(z)/.82,2.2);
  const kulit=(a,c,o0,o1,z0,z1,cl,m,p,f,H=h)=>{ const xs=X(a,c,12); b.add(ext([...xs.map(x=>[x,H(x)+o1]),...xs.slice().reverse().map(x=>[x,H(x)+o0])],z0,z1),cl,m,p,f); };
  // muka V8: gril terbuka lebar dibelah bilah tengah sewarna badan, lampu tajam di kiri kanan, bampar tiga corong
  lapis(b,F-.32,F-.03,.15,.24,.88,blk,0,46,K); lapis(b,F-.34,F-.04,.24,.68,.86,blk,0,18,K); lapis(b,F-.4,F+.03,.355,.41,.87,'#fff',1,45,K); lapis(b,F-.5,F+.04,.655,.74,.87,'#fff',1,44,K,-.87,F-.04); lapis(b,F-.7,F-.04,.74,.8,.84,'#fff',1,44,K,-.84,F-.3); lapis(b,F-.3,F+.07,.13,.165,.92,blk,0,48,K);
  for(let k=0;k<3;k++) lapis(b,F-.2,F+.0,.455+k*.065,.473+k*.065,.44,'#6d7079',0,19,K); lapis(b,F-.2,F+.02,.425,.438,.44,stl,0,20,K); lapis(b,F-.2,F+.02,.638,.65,.44,stl,0,20,K); for(const y of[.26,.3]) lapis(b,F-.2,F-.0,y,y+.014,.46,gry,0,19,K);
  const lp2=s=>{ b.box(R-.045,.625,s*.6,.05,.15,.44,blk,0,18); for(const q of[.49,.7]) b.box(R-.075,.63,s*q,.03,.1,.16,red,2,16); b.box(R-.078,.63,s*.595,.03,.05,.04,amb,2,17); };
  tepi2(b,(s,z)=>{
    // pipi sewarna badan mengapit gril, lampu condong dua mata dengan bulu mata cahaya
    lp(b,z,.44,.5,.4,.66,F-.3,F+.031,K,'#fff',1,45); lp(b,z,.5,.86,.4,.51,F-.3,F+.03,K,'#fff',1,45);
    lp(b,z,.5,.84,.5,.625,F-.3,F+.03,K,'#1d1e27',0,17,.04); lp(b,z,.5,.84,.608,.645,F-.3,F+.05,K,led,2,16,.04); for(const q of[.59,.73]) b.box(F+.03-cv(q),.552+(q-.5)*.1,s*q,.06,.06,.075,led,2,16);
    lp(b,z,.46,.52,.24,.37,F-.3,F-.005,K,'#fff',1,45); lp(b,z,.82,.87,.24,.37,F-.3,F+.0,K,'#fff',1,45); lp(b,z,.55,.8,.29,.305,F-.3,F+.0,K,stl,0,19); lp(b,z,.8,.84,.43,.46,F-.3,F+.045,K,amb,2,17);
    flare(b,t.ax[1],.39,s,.43,.53,.74,.96,.05); flare(b,t.ax[0],.39,s,.43,.52,.74,.94,.045);
    // garis bahu tajam sepanjang badan, lis tingkap hitam, pemegang empat pintu
    b.add(ext([[-1.95,.8],[1.35,.735],[1.35,.72],[-1.95,.775]],...z(.8,.85)),'#fff',1,42); b.add(ext([[-.92,.5],[.98,.42],[.98,.405],[-.92,.48]],...z(.8,.842)),gry,0,34);
    for(const x of[-.72,.1]) b.box(x,.715,s*.838,.17,.026,.02,blk,0,14);
    b.add(ext([[-.92,.1],[1.0,.1],[1.02,.19],[-.92,.215]],...z(.77,.93)),blk,0,45); b.add(ext([[-.9,.215],[1.0,.19],[.98,.23],[-.88,.255]],...z(.79,.9)),'#fff',1,45);
    kulit(-1.36,-.02,-.03,.014,...z(.6,.645),blk,0,34,taper);
    // lampu belakang terpisah: bingkai gelap dengan dua petak merah, dua ekzos bulat besar setiap sisi, corong brek di belakang roda depan
    lp2(s); ekz(b,R-.05,.25,s*.45,.068,stl); ekz(b,R-.05,.25,s*.62,.068,stl);
    b.add(ext([[.98,.6],[.86,.6],[.78,.36],[.93,.36]],...z(.8,.842)),blk,0,31); for(const y of[.43,.52]) b.add(ext([[.98,y+.02],[.8,y],[.8,y-.016],[.98,y+.004]],...z(.8,.85)),stl,0,32);
  });
  lapis(b,R+.26,R-.04,.3,.5,.88,'#fff',1,45,-.1); lapis(b,R+.26,R-.02,.5,.74,.87,'#fff',1,44,-.1); lapis(b,R+.3,R-.06,.74,.81,.85,'#fff',1,43,-.1);
  b.box(R-.05,.6,0,.03,.1,.34,'#f4f1ea',0,25); b.box(R+.0,.2,0,.1,.18,1.45,blk,0,60); for(const q of[-.3,-.1,.1,.3]) b.box(R-.06,.17,q,.06,.11,.02,gry,0,61);
  // bumbung sewarna badan dengan panel kaca kecil, cermin belakang pendek, but bertingkat
  kulit(-.62,-.12,-.03,.012,-.4,.4,'#14141b',3,33,taper); { const p=t.top[0], q=t.top[1]; b.add(ext([[p[0]+.1,p[1]+.06],[q[0]-.03,q[1]],[q[0]+.02,q[1]-.05],[p[0]+.14,p[1]+.02]],-.56,.56),'#0b0c12',3,35,taper); }
  b.add(ext([[R+.34,.865],[R+.0,.895],[R-.03,.88],[R+.02,.8],[R+.34,.8]],-.76,.76),'#fff',1,41);
  // bonet dengan dua lipatan yang bertemu ke hidung
  for(const s of[-1,1]){ const xs=X(cw+.12,F-.34,8); b.add(ext([...xs.map((x,i)=>[x,bh(x)+(i===0||i===8?.004:.022)]),...xs.slice().reverse().map(x=>[x,bh(x)-.03])],-.03,.03),'#fff',1,49,(x,y,q)=>[x,y,q+s*(.56-(x-xs[0])*.12)]); }
  { const xs=X(cw+.2,F-.42,8); b.add(ext([...xs.map((x,i)=>[x,bh(x)+[.004,.04,.055,.06,.06,.055,.045,.03,.004][i]]),...xs.slice().reverse().map(x=>[x,bh(x)-.03])],-.26,.26),'#fff',1,47,(x,y,q)=>[x,y,q*(1-(x-xs[0])*.2)]); for(const w of[-1,1]) b.box(cw+.62,bh(cw+.62)+.06,w*.13,.26,.014,.07,blk,0,50); }
}
// Gerhana: supercar terhad hadiah PRO. Tema gerhana: cincin cahaya di depan dan belakang, corong sisi bulan sabit, tulang gelap dari hidung ke ekor. Badan kosong tanpa sayap
function gerhana(b,R,F,taper){
  const t=TYPES.gerhana, nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; }, h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], line=[[cw,t.cy],...t.nose], bh=x=>nk(line,x), rb=t.top[0][0], X=(a,c,n=10)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const blk='#121118', gry='#3a3943', hal='#ffd98a', emas='#f2b02e', red='#ff3a3a', V=.68, cv=z=>V*Math.pow(Math.abs(z)/.86,1.18);
  // tj = lapisan muncung runcing: semua ikut garis anak panah cv(z)
  const tj=(x0,x1,y0,y1,w,c,m,p,x1a=x1,w0=0)=>{ const n=Math.max(3,Math.round((w-w0)/.07)), d=(w-w0)/n; for(const s of[-1,1]) for(let i=0;i<n;i++){ const a=w0+i*d, e=a+d; b.add(ext([[x0,y0],[x1,y0],[x1a,y1],[x0,y1]],s>0?a:-e,s>0?e:-a),c,m,p,(x,y,q)=>[x>x0+.01?x-cv(q)*(y<=.505?1:Math.max(.12,1-(y-.505)*5)):x,y,q]); } };
  const kulit=(H,a,c,o0,o1,z0,z1,cl,m,p,f)=>{ const xs=X(a,c); b.add(ext([...xs.map(x=>[x,H(x)+o1]),...xs.slice().reverse().map(x=>[x,H(x)+o0])],z0,z1),cl,m,p,f); };
  const cincin=(x,y,z,r,c,p)=>{ tube(b,x,y,z,r*1.14,.09,blk,0,18); tube(b,x+Math.sign(x)*.03,y,z,r,.05,c,2,p); tube(b,x+Math.sign(x)*.036,y,z,r*.62,.05,'#08080c',0,19); };
  // muka: muncung runcing macam anak panah, bibir terapung, mulut gelap
  tj(1.3,F-.06,.15,.36,.86,blk,0,18); tj(1.3,F+.1,.4,.455,.87,'#fff',1,45); tj(1.3,F+.08,.455,.505,.86,'#fff',1,45,F-.1); tj(1.2,F-.1,.505,.57,.85,'#fff',1,44,F-.34); tj(1.2,F-.34,.57,.64,.84,'#fff',1,44,F-.68); tj(1.0,F-.68,.64,.705,.8,'#fff',1,44,F-1.12); 
  tj(1.3,F+.03,.36,.4,.86,blk,0,17); tj(1.3,F+.16,.085,.12,.93,'#fff',1,46); tj(1.4,F+.11,.392,.41,.42,emas,0,20);
  tepi2(b,(s,z)=>{
    // cincin gerhana di setiap sisi dengan bulu mata nipis menyapu ke fender
    cincin(F+.1-cv(.55),.42,s*.55,.13,hal,16); tj(1.3,F+.115,.455,.478,.86,hal,2,16,F+.1,.69); b.add(ext([[F-.5,.24],[F-.02,.2],[F-.02,.32],[F-.5,.34]],...z(.8,.83)),blk,0,17,(x,y,q)=>[x-.42,y,q]);
    b.add(ext([[F-.1,.125],[F+.06,.125],[F+.04,.34],[F-.1,.36]],...z(.4,.43)),'#fff',1,47,(x,y,q)=>[x-cv(q),y,q+s*(y-.12)*.35]);
    flare(b,t.ax[1],.37,s,.41,.545,.74,1.0,.1); flare(b,t.ax[0],.39,s,.42,.6,.74,1.07,.16);
    for(const [a,cy] of[[t.ax[1],.37],[t.ax[0],.39]]) b.add(ext(Array.from({length:13},(_,i)=>[a+Math.cos(i/12*Math.PI)*.53,cy+Math.sin(i/12*Math.PI)*.53]),...z(.69,.745)),'#fff',1,55);
    // bahu belakang mengalir ke ekor
    b.add(ext([[-.62,.84],[-1.15,.97],[-1.7,.95],[-2.16,.86],[-2.2,.74],[-1.6,.8],[-.7,.76]],...z(.56,.97)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.76)*.6,q]);
    // corong bulan sabit: cakera gelap dengan sabit emas dan sabit badan di tepinya
    { const cx=-.36, cy=.5, N=14, sabit=(r,k,z1,c,m,p)=>{ const o=[], n=[]; for(let i=0;i<=N;i++){ const a=1.9+(i/N)*4.9-.95; o.push([cx+Math.cos(a)*r,cy+Math.sin(a)*r]); const w=Math.sin(i/N*Math.PI)*k; n.push([cx+Math.cos(a)*(r-w)+.0,cy+Math.sin(a)*(r-w)]); } b.add(ext([...o,...n.reverse()],...z(.8,z1)),c,m,p); };
      b.add(ext(Array.from({length:16},(_,i)=>[cx+Math.cos(i/8*Math.PI)*.27,cy+Math.sin(i/8*Math.PI)*.27]),...z(.8,.845)),blk,0,31); sabit(.3,.1,.905,'#fff',1,36); sabit(.205,.03,.88,emas,0,37); for(let i=0;i<3;i++) b.box(cx-.09+i*.09,cy,s*.85,.02,.26-Math.abs(i-1)*.06,.02,gry,0,32,(x,y,q)=>[x+(y-cy)*.35,y,q]); }
    b.add(ext([[1.02,.655],[.1,.735],[.1,.71],[1.02,.63]],...z(.8,.86)),'#fff',1,39); b.add(ext([[.98,.3],[.84,.26],[.72,.46],[.84,.62],[.96,.58]],...z(.8,.85)),blk,0,40);
    b.add(ext([[-.8,.08],[.96,.08],[1.02,.145],[-.8,.215]],...z(.78,1.0)),blk,0,45); b.box(.08,.168,s*.995,1.55,.014,.014,emas,0,46);
    // lampu belakang: cincin merah besar setiap sisi, sambung dengan garis nipis
    cincin(R-.015,.64,s*.56,.125,red,16); b.box(R-.03,.64,s*.79,.03,.022,.2,red,2,16);
    { const xs=X(rb+.3,cw-.06,14); b.add(ext([...xs.map(x=>[x,h(x)+.008]),...xs.slice().reverse().map(x=>[x,h(x)-.04])],...z(.7,.78)),blk,0,27,taper); }
  });
  // tulang gelap: kaca bumbung mengalir ke penutup enjin berbilah bulat, jalur dari cermin ke hidung
  kulit(h,-.95,.06,-.035,.012,-.56,.56,'#0d0e15',3,13,taper); kulit(h,rb+.1,-.95,-.02,.008,-.42,.42,'#0d0e15',3,14); for(let i=0;i<4;i++){ const x=-1.12-i*.19; b.box(x,h(x)+.018,0,.06,.024,.7-i*.07,blk,0,43,(a,y,q)=>[a-Math.pow(Math.abs(q)*2.4,2)*.12+.05,y+(a-x)*.3,q]); }
  kulit(h,rb+.06,-.2,-.02,.036,-.035,.035,'#fff',1,33); kulit(bh,cw+.02,cw+.3,-.02,.03,-.16,.16,blk,0,50,(x,y,q)=>[x-Math.abs(q)*.5+.04,y,q]); for(const s of[-1,1]) kulit(bh,cw+.0,F-.72,-.02,.04,s*.46-.03,s*.46+.03,'#fff',1,49,(x,y,q)=>[x,y,q-s*(x-cw)*.45]);
  // belakang: panel gelap, bibir ekor melengkung, ekzos kembar tengah dalam bulatan, peresap
  b.box(R+.03,.63,0,.08,.3,1.66,blk,0,18); b.box(R-.02,.64,0,.03,.022,.88,red,2,16); b.box(R+.0,.41,0,.05,.17,.62,blk,0,60); for(const q of[-.12,.12]) ekz(b,R-.06,.44,q,.085,'#d9b36a'); b.box(R-.02,.3,0,.04,.085,.36,'#f4f1e6',0,25); b.box(R+.02,.2,0,.14,.22,1.6,blk,0,58); for(let i=-3;i<4;i++) b.add(ext([[R+.2,.08],[R-.1,.08],[R-.08,.13],[R-.03,.25],[R+.2,.25]],i*.21-.012,i*.21+.012),'#2b2a34',0,59);
  for(const s of[-1,1]) b.box(R+.02,.42,s*.7,.08,.16,.3,'#fff',1,44);
  b.add(ext([[R+.42,.855],[R+.05,.9],[R-.1,.935],[R-.1,.905],[R+.04,.8]],-.88,.88),'#fff',1,42,(x,y,q)=>[x+Math.pow(Math.abs(q)/.88,3)*.16,y-Math.max(0,Math.abs(q)-.6)*.16,q]);
}
// Pemintas: supercar peronda enjin tengah. Asli: baji rendah, pinggang tajam, lampu siren atas bumbung dan warna putih biru gelap
function pemintas(b,R,F,taper){
  const t=TYPES.polis, nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; }, h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], line=[[cw,t.cy],...t.nose], bh=x=>nk(line,x), rb=t.top[0][0], X=(a,c,n=10)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const blk='#121219', gry='#3a3c48', biru='#1d3f9c', emas='#ffcf33', led='#eaf6ff', red='#ff2f3d', V=.3, cv=z=>V*Math.pow(Math.abs(z)/.88,1.9);
  const kulit=(H,a,c,o0,o1,z0,z1,cl,m,p,f)=>{ const xs=X(a,c); b.add(ext([...xs.map(x=>[x,H(x)+o1]),...xs.slice().reverse().map(x=>[x,H(x)+o0])],z0,z1),cl,m,p,f); };
  // muka baji: bampar, lubang udara lebar berbentuk V dan bibir hitam
  lapis(b,F-.5,F,.2,.42,.9,'#fff',1,45,V); lapis(b,F-.7,F-.02,.42,.52,.89,'#fff',1,44,V,-.89,F-.09); lapis(b,F-.9,F-.09,.52,.6,.88,'#fff',1,44,V,-.88,F-.3); lapis(b,F-1.0,F-.3,.6,.675,.86,'#fff',1,44,V,-.86,F-.72);
  lapis(b,F-.3,F+.03,.2,.38,.4,blk,0,18,V); for(const y of[.255,.315]) lapis(b,F-.2,F+.045,y,y+.016,.4,gry,0,19,V); lapis(b,F-.4,F+.12,.09,.13,.94,blk,0,46,V); lapis(b,F-.4,F+.06,.13,.2,.88,blk,0,47,V);
  // bar tolak di hadapan
  for(const s of[-1,1]) b.add(ext([[F-.02,.17],[F+.16,.19],[F+.17,.5],[F+.11,.52],[F+.1,.24],[F-.02,.24]],s*.2-.025,s*.2+.025),gry,0,20); b.box(F+.14,.47,0,.05,.05,.62,gry,0,20); b.box(F+.14,.33,0,.045,.04,.5,gry,0,20); for(const s of[-1,1]) b.box(F+.17,.47,s*.24,.02,.045,.1,s>0?red:'#3a8bff',2,21);
  tepi2(b,(s,z)=>{
    // lampu: bilah nipis condong naik ke fender dan siku siang
    lp(b,z,.44,.88,.5,.575,F-.5,F-.02,V,blk,0,22,.05,.12); lp(b,z,.47,.88,.512,.532,F-.45,F-.008,V,led,2,16,.05,.0); for(const q of[.58,.72]) b.add(new T.SphereGeometry(.03,8,6).translate(F-.05-cv(q),.558+(q-.46)*.1,s*q),led,2,16);
    lp(b,z,.55,.88,.22,.37,F-.4,F+.015,V,blk,0,47,.0,.0);
    flare(b,t.ax[1],.37,s,.41,.55,.74,1.0,.1); flare(b,t.ax[0],.39,s,.42,.6,.74,1.07,.16);
    // bahu belakang dan corong enjin bersegi di belakang pintu
    b.add(ext([[-.5,.8],[-.86,.95],[-1.5,.96],[-2.0,.9],[-2.06,.76],[-.5,.72]],...z(.58,.97)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.76)*.55,q]);
    b.add(ext([[-.42,.4],[-.8,.46],[-.86,.78],[-.5,.74]],...z(.8,.9)),blk,0,31); b.add(ext([[-.36,.38],[-.44,.38],[-.54,.76],[-.44,.78]],...z(.8,.955)),'#fff',1,36); for(let i=0;i<2;i++) b.box(-.64-i*.02,.55+i*.1,s*.905,.28,.02,.014,gry,0,32);
    b.add(ext([[-.84,.09],[1.0,.09],[1.04,.16],[-.84,.23]],...z(.78,1.0)),blk,0,45);
    // cat peronda: pintu biru gelap, jalur emas berkotak, POLIS
    b.add(ext([[.86,.24],[-.32,.24],[-.42,.52],[.98,.52]],...z(.8,.842)),biru,0,38); for(let i=0;i<12;i++) for(let j=0;j<2;j++) if((i+j)%2) b.box(-.37+i*.115,.552+j*.04,s*.846,.115,.04,.012,emas,0,39);
    { const G={P:'111 101 111 100 100',O:'111 101 101 101 111',L:'100 100 100 100 111',I:'111 010 010 010 111',S:'111 100 111 001 111'}, k=.042; [...'POLIS'].forEach((ch,n)=>G[ch].split(' ').forEach((r,j)=>[...r].forEach((q,i)=>{ if(q==='1'){ const u=(n*4+i-9)*k; b.box(.26+s*u,.47-j*k,s*.848,k,k,.012,'#fff',0,40); } }))); }
    for(let i=0;i<2;i++) kulit(bh,cw+.02,F-.5,-.02,.012,...z(.5+i*.13,.56+i*.15),biru,0,49);
    // lampu belakang: dua bilah merah
    b.box(R-.02,.7,s*.62,.04,.03,.46,red,2,16); b.box(R-.02,.62,s*.68,.04,.03,.34,red,2,16); b.box(R-.02,.7,s*.33,.04,.03,.1,'#ff9a2e',2,17);
    b.box(.72,.86,s*.93,.16,.09,.16,blk,0,15); b.box(.72,.83,s*.86,.05,.03,.12,blk,0,15);
    // sayap belakang rendah
    b.box(R+.2,1.0,s*.52,.14,.18,.035,blk,0,25);
  });
  b.add(ext([[R+.38,1.075],[R+.06,1.115],[R-.02,1.14],[R-.02,1.105],[R+.3,1.05]],-.86,.86),biru,0,24);
  // kaca bumbung dan penutup enjin berbilah
  kulit(h,rb+.14,-.78,-.02,.012,-.42,.42,'#0d0e15',3,14); for(let i=0;i<4;i++){ const x=-1.0-i*.2; b.box(x,h(x)+.022,0,.07,.026,.78-i*.05,blk,0,43); }
  // bar siren: tapak hitam. Lampu merah biru dipasang berasingan supaya boleh berkelip
  { const x=-.18, y=h(x); b.box(x,y+.035,0,.26,.035,.92,blk,0,60); for(const s of[-1,1]) b.box(x,y+.03,s*.5,.12,.07,.04,gry,0,60); b.box(x,y+.09,0,.17,.075,.1,'#e8ecf5',0,61); }
  // ekor: panel gelap, peresap dan ekzos kembar
  b.box(R+.02,.66,0,.06,.2,1.6,blk,0,18); b.box(R+.0,.47,0,.04,.1,.4,'#f4f1e6',0,25); for(const q of[-.3,.3]) ekz(b,R-.04,.34,q,.075,'#c9ccd6'); b.box(R+.04,.2,0,.16,.2,1.56,blk,0,58); for(let i=-3;i<4;i++) b.box(R-.06,.17,i*.22,.1,.14,.022,gry,0,59);
}
// Matahari: lawan Gerhana. Tema matahari terbit: gril separuh matahari di muka dengan bilah cahaya memancar jadi lampu, cakera suria di sisi, gerbang suria di ekor
function matahari(b,R,F,taper){
  const t=TYPES.matahari, nk=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; }, h=x=>nk(t.top,x), cw=t.top[t.top.length-1][0], line=[[cw,t.cy],...t.nose,[F-.36,.64],[F-.12,.56]], bh=x=>nk(line,x), rb=t.top[0][0], X=(a,c,n=10)=>Array.from({length:n+1},(_,i)=>a+(c-a)*i/n);
  const blk='#141118', gry='#3b3840', emas='#ffc02e', jng='#ff8a1c', bara='#ff4d1a', led='#fff3c0', red='#ff2f24', K=.4, cv=z=>K*Math.pow(Math.abs(z)/.82,2.2), PI=Math.PI;
  const kulit=(H,a,c,o0,o1,z0,z1,cl,m,p,f)=>{ const xs=X(a,c); b.add(ext([...xs.map(x=>[x,H(x)+o1]),...xs.slice().reverse().map(x=>[x,H(x)+o0])],z0,z1),cl,m,p,f); };
  // permukaan muka: x ikut tinggi dan lengkung sisi. muka() melukis bentuk (z,y) terus di atas permukaan itu
  const sx=y=>F-nk([[.2,0],[.46,.02],[.56,.12],[.64,.36],[.71,.8],[.76,1.1]],y), muka=(P,o,d,c,m,p)=>b.add(ext(P,0,d),c,m,p,(z,y,q)=>[sx(y)-cv(z)+o+q,y+(o+q)*Math.min(1,Math.max(0,(y-.44)*7)),-z]);
  const blkg=(P,o,d,c,m,p,x0=R)=>b.add(ext(P,0,d),c,m,p,(z,y,q)=>[x0-o-d+q,y,-z]);
  // bilah sinar dari pusat (0,cy) pada sudut a, jejari r0 ke r1, lebar w0 ke w1
  const sinar=(cx,cy,a,r0,r1,w0,w1,n=7)=>{ const A=[],B=[],u=Math.cos(a),v=Math.sin(a); for(let i=0;i<=n;i++){ const k=i/n, r=r0+(r1-r0)*k, w=(w0+(w1-w0)*k)/2; A.push([cx+u*r+v*w,cy+v*r-u*w]); B.push([cx+u*r-v*w,cy+v*r+u*w]); } return [...A,...B.reverse()]; };
  const arka=(cx,cy,r0,r1,a0,a1,n=16,e=1)=>[...Array.from({length:n+1},(_,i)=>{ const a=a0+(a1-a0)*i/n; return [cx+Math.cos(a)*r1,cy+Math.sin(a)*r1*e]; }),...Array.from({length:n+1},(_,i)=>{ const a=a1-(a1-a0)*i/n; return [cx+Math.cos(a)*r0,cy+Math.sin(a)*r0*e]; })], cakera=(cx,cy,r,a0=0,a1=2*PI,n=18)=>Array.from({length:n+(a1-a0<6?1:0)},(_,i)=>{ const a=a0+(a1-a0)*i/n; return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]; });
  // muka bulat penuh, bibir hitam
  lapis(b,F-.5,F,.2,.46,.9,'#fff',1,45,K); lapis(b,F-.7,F-.02,.46,.56,.89,'#fff',1,44,K,-.89,F-.12); lapis(b,F-.9,F-.12,.56,.64,.88,'#fff',1,44,K,-.88,F-.36); lapis(b,F-1.1,F-.36,.64,.71,.86,'#fff',1,44,K,-.86,F-.8);
  lapis(b,F-.4,F+.12,.085,.125,.95,blk,0,46,K); lapis(b,F-.4,F+.05,.125,.2,.89,blk,0,47,K); lapis(b,F-.3,F+.135,.125,.142,.95,emas,0,48,K);
  // matahari terbit: gril separuh bulatan, teras menyala dan tujuh bilah emas
  { const cy=.17; b.add(ext(cakera(0,cy,.36,0,PI,16),0,.34),blk,0,18,(z,y,q)=>[F-.3+q-cv(z)*.5,y,-z]); b.add(ext(arka(0,cy,.325,.375,0,PI),0,.03),emas,0,19,(z,y,q)=>[F+.035+q-cv(z)*.5,y,-z]);
    b.add(ext(cakera(0,cy,.11,0,PI,10),0,.03),led,2,16,(z,y,q)=>[F+.05+q-cv(z)*.5,y,-z]); for(let i=0;i<7;i++) b.add(ext(sinar(0,cy,PI*(i+.5)/7,.14,.31,.022,.05,2),0,.025),i%2?jng:emas,0,20,(z,y,q)=>[F+.035+q-cv(z)*.5,y,-z]); }
  for(const s of[-1,1]) for(const [g,r0,z1,w] of[[.15,.47,.85,.085],[.345,.48,.87,.1],[.53,.53,.745,.09]]){ const r1=z1/Math.cos(g), f=P=>P.map(([z,y])=>[z*s,y]), P=sinar(0,.17,g,r0-.03,r1+.03,w*.8,w*1.6,12), Q=sinar(0,.17,g,r0,r1,w*.3,w*.95,12), S=q=>s>0?f(q):f(q).reverse(); muka(S(P),-.08,.115+(g>.5?.012:0),blk,0,22); muka(S(Q),-.02,.085+(g>.5?.03:0),led,2,16); }
  // bonet: dua corong bentuk sinar dan tulang tengah
  const atas=(P,H,o,d,c,m,p,f)=>b.add(ext(P,0,d),c,m,p,(x,z,q)=>{ const v=[x,H(x)+o+q,-z]; return f?f(...v):v; });
  for(const s of[-1,1]){ const S=q=>q.map(([x,z])=>[x,z*s]), P=sinar(F+.1,0,PI-.42,.62,1.22,.03,.13), Q=sinar(F+.1,0,PI-.2,.56,1.12,.02,.06); atas(s>0?S(P):S(P).reverse(),bh,-.02,.035,blk,0,49); atas(s>0?S(Q):S(Q).reverse(),bh,-.02,.04,jng,0,50); }
  tepi2(b,(s,z)=>{
    flare(b,t.ax[1],.37,s,.41,.56,.74,1.0,.1); flare(b,t.ax[0],.39,s,.42,.62,.74,1.08,.18);
    // bahu belakang gemuk mengalir ke kaki gerbang
    b.add(ext([[-.22,.8],[-.75,.92],[-1.42,1.0],[-2.0,.95],[-2.36,.84],[-2.36,.72],[-.9,.72]],...z(.56,.98)),'#fff',1,42,(x,y,q)=>[x,y-Math.max(0,Math.abs(q)-.74)*.6,q]);
    // separuh matahari terbit dari skirt di belakang pintu: corong gelap, lengkung emas, bilah memancar, tiga sinar sepanjang pintu
    { const cx=-.44, cy=.2, e=(P,z0,z1,c,m,p)=>b.add(ext(P,...z(z0,z1)),c,m,p); e(cakera(cx,cy,.37,0,PI,14),.8,.85,blk,0,31); e(arka(cx,cy,.335,.385,0,PI,14),.8,.9,emas,0,36); for(let i=0;i<5;i++) e(sinar(cx,cy,PI*(i+.5)/5,.14,.32,.03,.075,1),.8,.872,i%2?jng:emas,0,32); e(cakera(cx,cy,.1,0,PI,8),.8,.89,led,2,16);
      for(const [a,r1,w,c] of[[.1,1.28,.1,bara],[.3,1.34,.1,jng],[.51,1.26,.09,emas]]) e(sinar(cx,cy,a,.45,r1,w,.014,4),.8,.838,c,0,38); }
    b.add(ext([[-.84,.08],[1.0,.08],[1.06,.15],[-.84,.22]],...z(.78,1.0)),blk,0,45); b.box(.08,.172,s*.995,1.6,.016,.016,emas,0,46);
    { const xs=X(rb+.3,cw-.06,14); b.add(ext([...xs.map(x=>[x,h(x)+.008]),...xs.slice().reverse().map(x=>[x,h(x)-.04])],...z(.7,.78)),blk,0,27,taper); }
  });
  // kaca bumbung, dan penutup enjin kaca dengan matahari emas memancar
  kulit(h,-.72,.2,-.035,.012,-.54,.54,'#0d0e15',3,13,taper); kulit(h,rb+.08,-.74,-.02,.008,-.5,.5,'#0d0e15',3,14,taper);
  { const cx=-1.36; for(let i=0;i<9;i++){ const a=i*2*PI/9, k=1/Math.max(Math.abs(Math.cos(a))/.62,Math.abs(Math.sin(a))/.42); atas(sinar(cx,0,a,.15,k,.03,.075,4),h,-.01,.035,i%2?jng:emas,0,43); } atas(cakera(cx,0,.12,0,2*PI,14),h,-.01,.05,led,2,16); }
  // belakang bulat: bibir sewarna badan, panel gelap, lampu merah memancar dari matahari ekzos, peresap
  { const cr=z=>.24*Math.pow(Math.abs(z)/.86,2.4), lb=(x0,x0a,y0,y1,w,c,m,p,z0=-w)=>{ const n=Math.max(4,Math.round((w-z0)/.09)), d=(w-z0)/n; for(let i=0;i<n;i++) b.add(ext([[x0,y0],[R+.4,y0],[R+.4,y1],[x0a,y1]],z0+i*d,z0+(i+1)*d),c,m,p,(x,y,q)=>[x<R+.39?x+cr(q):x,y,q]); };
    lb(R-.15,R-.13,.7,.8,.93,'#fff',1,44); lb(R-.13,R+.1,.8,.87,.9,'#fff',1,43); lb(R-.06,R-.1,.31,.7,.815,blk,0,18); lb(R-.13,R-.09,.2,.33,.92,'#fff',1,45,.5); lb(R-.13,R-.09,.2,.33,-.5,'#fff',1,45,-.92);
    for(const s of[-1,1]) for(const [g,z1,w] of[[.0,.74,.05],[.17,.76,.06],[.36,.66,.065]]){ const P=sinar(0,.44,g,.27,z1/Math.cos(g),w*.5,w*1.25,8).map(([z,y])=>[z*s,y]); b.add(ext(s>0?P:P.reverse(),0,.05),red,2,16,(z,y,q)=>[R-.135+cr(z)*.86+q*1.6,y,-z]); }
    b.add(ext(arka(0,.44,.165,.22,0,2*PI,20),0,.07),emas,0,60,(z,y,q)=>[R-.17+q,y,-z]); tube(b,R-.05,.44,0,.17,.12,blk,0,61); for(const [y,q] of[[.495,0],[.4,-.07],[.4,.07]]) ekz(b,R-.11,y,q,.058,'#e0b25a');
    b.box(R+.02,.2,0,.2,.22,1.0,blk,0,58); for(let i=-2;i<3;i++) b.add(ext([[R+.2,.08],[R-.13,.08],[R-.1,.13],[R-.05,.25],[R+.2,.25]],i*.2-.012,i*.2+.012),'#2b2a34',0,59); }
  // ekor bersih: bibir itik nipis sewarna badan, garis emas di hujung. Sayap dipasang dalam Kereta
  { const f=(x,y,q)=>[x+Math.pow(Math.abs(q)/.88,2.4)*.24,y-Math.pow(Math.abs(q)/.88,3)*.07,q]; for(let i=0;i<16;i++){ const z0=-.88+i*.11, z1=z0+.11; b.add(ext([[R+.36,.86],[R+.06,.88],[R-.14,.94],[R-.14,.905],[R+.02,.82],[R+.36,.8]],z0,z1),'#fff',1,24,f); b.add(ext([[R-.155,.903],[R-.13,.903],[R-.13,.925],[R-.155,.925]],z0,z1),emas,0,25,f); } }
}
// Gerbang Suria: sayap bulat pilihan untuk Matahari sahaja (tempat Sayap Gelung)
function sayapMatahari(b,t){ const R=t.rear, y0=.79, H=.57, W=.95, PI=Math.PI, pt=(u,v,x)=>[R+.44-v*v*.16-x,y0+v*H,-u*W], ark=(r0,r1,x0,x1,e,c,m,p)=>{ const n=28,P=[]; for(const [r,d] of[[r1,1],[r0,-1]]) for(let i=d>0?0:n;i>=0&&i<=n;i+=d){ const a=e+(PI-2*e)*i/n; P.push([Math.cos(a)*r,Math.sin(a)*r]); } b.add(ext(P,0,1),c,m,p,(u,v,q)=>pt(u,v,x0+(x1-x0)*q)); };
  ark(.93,1,.0,.3,0,'#fff',1,64); ark(.9,.932,.04,.26,.14,'#ff8a1c',2,65); for(let i=1;i<6;i++){ const g=PI*i/6, u=Math.cos(g), v=Math.sin(g); b.add(ext([[u*.3+v*.012,v*.3-u*.012],[u*.91+v*.026,v*.91-u*.026],[u*.91-v*.026,v*.91+u*.026],[u*.3-v*.012,v*.3+u*.012]],0,1),i%2?'#ffc02e':'#ff8a1c',0,66,(a,w,q)=>pt(a,w,.1+q*.08)); } return b.build(); }
export function wheel(){
  const b=new Builder(), g=new T.CylinderGeometry(WR,WR,.2,28); g.rotateX(Math.PI/2);
  b.add(g,'#15151a',4,30); return b.build();
}
export const LOADED=['cili','van','rimba','kubik','kapsul','comel','jentayu','ombak','ketam','camar']; // kereta yang bumbungnya dah ada barang
// Kit Trek: bodykit litar rekaan Bandar Kereta, ikut bentuk setiap kereta
function trek(b,t,key,slot,noHood,noRoof){
  const R=t.rear, F=t.front, blk='#16151c', gry='#3b3a45', acc='#d8302f', cowl=t.top[t.top.length-1][0], roof=t.spoil==='roof'||t.roof;
  const line=[[cowl-.02,t.cy||.86],...(t.np||t.nose||[[F-.7,.79],[F-.16,.7],[F-.05,.56]])], at=x=>{ for(let i=0;i<line.length-1;i++){ const [a,p]=line[i],[c,q]=line[i+1]; if(x<=c) return p+(q-p)*(x-a)/(c-a); } return line[line.length-1][1]; };
  if(slot==='sp'){ // sayap tinggi digantung dari atas
    const x=roof?t.top[2][0]+.1:R+.3, y=roof?t.top[2][1]-.05:.86, h=roof?.36:.52, w=.86;
    for(const s of[-1,1]){ b.box(x+.2,y+h/2+.05,s*.4,.07,h+.1,.045,blk,0,41); b.box(x+.08,y+h+.12,s*.4,.3,.05,.045,blk,0,41); b.box(x-.03,y+h+.07,s*.4,.06,.1,.045,blk,0,41);
      b.add(ext([[x-.36,y+h-.16],[x+.2,y+h-.06],[x+.2,y+h+.1],[x-.12,y+h+.2],[x-.36,y+h+.2]],s>0?w:-w-.035,s>0?w+.035:-w),blk,0,42); b.box(x-.1,y+h+.02,s*(w+.03),.36,.035,.02,acc,0,46); }
    b.add(ext([[x-.16,y+h+.045],[x+.17,y+h-.005],[x+.17,y+h+.03],[x-.16,y+h+.085]],-w,w),'#fff',1,43); b.add(ext([[x-.34,y+h+.15],[x-.19,y+h+.09],[x-.19,y+h+.12],[x-.34,y+h+.185]],-w,w),blk,0,44);
    return b.build(); }
  const mid=(t.ax[0]+t.ax[1])/2, len=t.ax[1]-t.ax[0]-.95;
  // bibir depan, sirip bampar dan mulut udara
  kitIkut(b,t,key,3);
  // panel bonet dengan dua lubang udara
  const x0=cowl+.14, x1=F-.34; if(x1-x0>.45&&!noHood){ const xs=[0,.25,.5,.75,1].map(q=>x0+(x1-x0)*q); b.add(ext([...xs.map(x=>[x,at(x)+.016]),...xs.slice().reverse().map(x=>[x,at(x)-.03])],-.4,.4),blk,0,50); const vx=x0+(x1-x0)*.42; for(const s of[-1,1]){ b.box(vx,at(vx)+.05,s*.2,.34,.06,.28,gry,0,51,(x,y,z)=>[x,y+(x-vx)*-.18,z]); b.box(vx-.175,at(vx)+.06,s*.2,.02,.07,.24,'#07070a',0,52); } }
  // bumbung gelap untuk kereta tanpa rak
  if(!LOADED.includes(key)&&!noRoof){ const r=t.top.slice(1,-1); b.add(ext([...r.map(([x,y])=>[x,y+.014]),...r.slice().reverse().map(([x,y])=>[x,y-.02])],-.5,.5),blk,0,53); if(!t.roof) for(const s of[-1,1]) b.box(r[r.length>>1][0]-.1,r[r.length>>1][1]+.045,s*.36,.5,.06,.03,gry,0,54); }
  return b.build(); }
// Bahagian modifikasi. slot: 'sp' sayap, 'kit' bodykit; opt 1 atau 2.
// Bonet, bumbung dan ekzos
function extra(b,t,slot,opt){
  const R=t.rear, F=t.front, blk='#16151c', gry='#3b3a45', cowl=t.top[t.top.length-1][0], r=t.top.slice(1,-1);
  const line=[[cowl-.02,t.cy||.86],...(t.np||t.nose||[[F-.7,.79],[F-.16,.7],[F-.05,.56]])], at=x=>{ for(let i=0;i<line.length-1;i++){ const [a,p]=line[i],[c,q]=line[i+1]; if(x<=c) return p+(q-p)*(x-a)/(c-a); } return line[line.length-1][1]; };
  if(slot==='bn'){ const x0=cowl+.12, x1=F-.32, L=x1-x0, xs=[0,.25,.5,.75,1].map(q=>x0+L*q), panel=(w,c)=>b.add(ext([...xs.map(x=>[x,at(x)+.016]),...xs.slice().reverse().map(x=>[x,at(x)-.03])],-w,w),c,0,60);
    if(opt===1){ const x=x0+L*.45, y=at(x); b.add(ext([[x-L*.42,at(x-L*.42)-.01],[x+L*.3,at(x+L*.3)-.01],[x+L*.3,at(x+L*.3)+.13],[x,y+.13]],-.25,.25),'#fff',1,61); b.box(x+L*.3,at(x+L*.3)+.07,0,.02,.09,.42,'#07070a',0,62); }
    if(opt===2){ panel(.68,blk); for(const x of[x0+.05,x1-.05]) for(const s of[-1,1]) b.box(x,at(x)+.025,s*.55,.06,.02,.06,'#c8ccd6',0,63); }
    if(opt===3) for(const s of[-1,1]) for(let i=0;i<4;i++){ const x=x0+L*(.2+i*.18); b.box(x,at(x)+.02,s*.34,.07,.035,.4,i?blk:gry,0,64+i,(X,Y,Z)=>[X,Y-(X-x)*.4,Z]); }
    if(opt===4){ panel(.13,'#f2c14e'); const x=x0+L*.5; for(const s of[-1,1]) for(let i=0;i<3;i++) { const g=new T.CylinderGeometry(.045,.045,.17,8); g.translate(x-.16+i*.16,at(x)+.09,s*.24); b.add(g,'#dfe3ea',0,66); } b.box(x,at(x)+.05,0,.5,.12,.36,gry,0,67); b.box(x,at(x)+.13,0,.4,.05,.26,'#d8302f',0,68); } }
  if(slot==='bn'&&opt>4){ const x0=cowl+.12, x1=F-.32, L=x1-x0;
    if(opt===5){ const x=x0+L*.5,y=at(x); b.box(x,y+.08,0,Math.min(.62,L*.7),.18,.4,'#8f98ad',0,61); b.box(x,y+.19,0,Math.min(.56,L*.62),.05,.32,'#d8302f',0,62); const n=3,k=Math.min(.19,L*.2); for(let i=0;i<n;i++){ const g=new T.CylinderGeometry(.09,.05,.17,10); g.translate(x+(i-1)*k,y+.3,0); b.add(g,'#dfe3ea',0,63+i); const h=new T.CylinderGeometry(.065,.065,.012,10); h.translate(x+(i-1)*k,y+.39,0); b.add(h,'#07070a',0,66); } }
    if(opt===6) for(let i=0;i<7;i++){ const x=x0+L*(.08+i*.135); b.box(x,at(x)+.022,0,.06,.035,1.1,i%2?gry:blk,0,60+i,(X,Y,Z)=>[X,Y-(X-x)*.35,Z]); } }
  if(slot==='ac'){ const Y=Math.max(...r.map(p=>p[1])), xa=r[1][0], xb=r[r.length-2][0], c=(xa+xb)/2, red='#e2433f', ball=(x,y,z,q,k)=>{ const g=new T.IcosahedronGeometry(q,1); g.translate(x,y,z); b.add(g,k,0,91); };
    if(opt===1){ b.box(xa+.1,Y+.3,.48,.022,.62,.022,'#c8ccd6',0,90,(X,q,Z)=>[X-(q-Y)*.3,q,Z]); ball(xa-.09,Y+.64,.48,.085,'#ffd257'); }
    if(opt===2){ const x=R+.16; b.box(x,1.32,-.6,.03,1.0,.03,'#c8ccd6',0,90); for(let i=0;i<6;i++) for(let j=0;j<4;j++) b.box(x-.07-i*.1,1.78-j*.085+Math.sin(i*1.1)*.03,-.6,.1,.085,.02,(i+j)%2?'#f6f3ec':'#1c1b22',0,91); }
    if(opt===3) for(const s of[-1,1]){ b.add(ext([[-.2,-.05],[.2,-.05],[.05,.3]],-.05,.05).rotateY(Math.PI/2).translate(c+.1,Y+.03,s*.42),'#fff',1,90); b.add(ext([[-.11,.0],[.11,.0],[.03,.2]],-.02,.02).rotateY(Math.PI/2).translate(c+.155,Y+.03,s*.42),'#ff9cc4',0,91); }
    if(opt===4){ for(const s of[-1,1]){ b.add(ext([[0,-.06],[.36,-.2],[.46,-.1],[.46,.14],[.36,.22],[0,.06]].map(([p,q])=>[c+s*p,Y+.24+q]),-.09,.09),red,0,90); b.add(ext([[.14,-.03],[.34,-.09],[.34,.1],[.14,.03]].map(([p,q])=>[c+s*p,Y+.24+q]),-.1,.1),'#a82a35',0,92); b.add(ext([[.02,-.05],[.3,-.24],[.16,-.25],[-.02,-.1]].map(([p,q])=>[c+s*p,Y+.24+q]),-.05,.05),red,0,93); } b.box(c,Y+.24,0,.15,.17,.24,'#ff7a72',0,91); b.box(c,Y+.012,0,.13,.02,1.16,red,0,94); }
    if(opt===5) for(const s of[-1,1]) for(const [k,q,l,cl] of[[.5,.62,.0,'#fff6fb'],[.0,.42,.05,'#ffd3e6']]) b.add(ext([[0,0],[-.2,.34],[-.62,.44],[-.78,.26],[-.6,.0],[-.3,-.1]].map(([x,y])=>[x*(q/.62),y*(q/.62)+k*.4]),-.02,.02).rotateY(s*.5).translate(t.ax[0]+.45,.86,s*(.8+l)),cl,0,k?90:91);
    if(opt===6) for(const s of[-1,1]){ const g=new T.ConeGeometry(.085,.36,8); g.rotateX(s*.45); g.translate(xb-.18,Y+.17,s*.46); b.add(g,'#f4e6c8',0,90); const h=new T.CylinderGeometry(.1,.1,.07,8); h.translate(xb-.18,Y+.03,s*.4); b.add(h,blk,0,91); } }
  if(slot==='rf'){ const m=r[r.length>>1], xa=r[1][0], xb=r[r.length-2][0], y=Math.max(...r.map(p=>p[1])), c=(xa+xb)/2, L=Math.max(.7,xb-xa+.15);
    if(opt===1) b.add(ext([...r.map(([x,q])=>[x,q+.014]),...r.slice().reverse().map(([x,q])=>[x,q-.02])],-.5,.5),blk,0,70);
    if(opt===2){ for(const x of[c-L*.32,c+L*.32]) b.box(x,y+.07,0,.05,.05,1.16,gry,0,71); b.add(ext([[c-L*.85,y+.11],[c-L*.6,y+.09],[c+L*.65,y+.09],[c+L*.95,y+.17],[c+L*.6,y+.15],[c-L*.6,y+.15]],-.02,.3),'#ffd257',0,72); b.box(c,y+.155,.14,L*1.2,.012,.05,'#e2433f',0,73); b.box(c-L*.1,y+.2,-.3,L*.62,.2,.36,'#3f7f86',0,74); b.box(c-L*.1,y+.2,-.3,.06,.21,.38,'#1f4650',0,75); }
    if(opt===3){ const x=xb-.02; b.box(x,y+.06,0,.06,.05,1.14,gry,0,76); for(const z of[-.42,-.14,.14,.42]){ const g=new T.CylinderGeometry(.1,.1,.07,12); g.rotateZ(Math.PI/2); g.translate(x+.03,y+.16,z); b.add(g,'#26252d',0,77); const h=new T.CylinderGeometry(.078,.078,.02,12); h.rotateZ(Math.PI/2); h.translate(x+.075,y+.16,z); b.add(h,'#fff6cf',2,16); } }
    if(opt===4){ b.box(c,y+.03,0,L*.8,.04,.8,gry,0,78); b.box(c,y+.13,0,L*.74,.17,.72,'#f4efe2',0,79); b.box(c,y+.16,.37,L*.55,.09,.01,'#d8302f',0,80); b.box(c,y+.16,-.37,L*.55,.09,.01,'#d8302f',0,80); }
    if(opt===5){ b.box(c+.05,y+.012,0,L*.62,.02,.84,'#dfe3ea',0,70); b.box(c+.05,y+.022,0,L*.55,.02,.76,'#5b86b8',0,71); for(let i=0;i<2;i++) b.box(c+.02+i*.16,y+.034,0,.05,.004,.7,'#b8d6ee',0,72,(X,q,Z)=>[X+Z*.25,q,Z]); }
    if(opt===6){ const w=(x)=>{ const g=new T.TorusGeometry(.24,.028,6,16); g.translate(x,y+.34,.0); b.add(g,'#1c1b22',0,73); b.box(x,y+.34,0,.42,.012,.012,'#c8ccd6',0,74); b.box(x,y+.34,0,.012,.42,.012,'#c8ccd6',0,74); }; w(c-.36); w(c+.36); const bar=(x1,y1,x2,y2)=>{ const l=Math.hypot(x2-x1,y2-y1), g=new T.BoxGeometry(l,.045,.045); g.rotateZ(Math.atan2(y2-y1,x2-x1)); g.translate((x1+x2)/2,(y1+y2)/2,0); b.add(g,'#17b8a6',0,75); }; bar(c-.36,y+.34,c-.02,y+.34); bar(c-.36,y+.34,c-.12,y+.62); bar(c-.02,y+.34,c-.14,y+.66); bar(c-.02,y+.34,c+.24,y+.62); bar(c-.12,y+.6,c+.24,y+.62); bar(c+.36,y+.34,c+.22,y+.72); b.box(c-.15,y+.69,0,.18,.05,.1,'#6d4526',0,76); b.box(c+.21,y+.73,0,.06,.04,.4,'#26252d',0,76); b.box(c,y+.05,0,L*.9,.05,.12,gry,0,77); }
    if(opt===7){ b.box(c+.1,y+.05,0,.2,.06,1.1,blk,0,73); ['#ff4fa3','#ffd257','#38f0ff','#8b6bff','#4be36c','#ff8a1f'].forEach((k,i)=>b.box(c+.1,y+.13,-.45+i*.18,.17,.11,.15,k,2,74+i)); }
    if(opt===8){ b.box(c,y+.05,0,.3,.06,.6,blk,0,73); b.box(c,y+.18,0,.2,.2,.62,'#ffd21f',2,74); for(const s of[-1,1]) for(let i=0;i<8;i++) b.box(c+s*.104,y+.12+(i%2)*.04,-.27+i*.077,.012,.04,.077,'#1c1b22',0,75); for(let i=0;i<4;i++) b.box(c+.106,y+.225,-.18+i*.12,.012,.05,.07,'#1c1b22',0,76); }
    if(opt===9){ const sp=(x,Y,z,q,k,p)=>{ const g=new T.IcosahedronGeometry(q,2); g.translate(x,Y,z); b.add(g,k,0,p); }; const g=new T.IcosahedronGeometry(.3,2); g.scale(1.15,.72,.9); g.translate(c-.04,y+.2,0); b.add(g,'#ffd21f',0,73); sp(c+.17,y+.5,0,.19,'#ffd21f',74); b.box(c+.38,y+.47,0,.16,.06,.17,'#ff8a1f',0,75); for(const s of[-1,1]) b.box(c+.29,y+.56,s*.11,.05,.06,.04,'#1c1b22',0,76); b.box(c-.37,y+.3,0,.12,.12,.16,'#ffd21f',0,73); } }
  if(slot==='ex'){ const pipe=(z,q,l,c,y=.23)=>{ const g=new T.CylinderGeometry(q,q*.92,l,12); g.rotateZ(Math.PI/2); g.translate(R-l*.28,y,z); b.add(g,c,0,82); const h=new T.CylinderGeometry(q*.72,q*.72,.02,12); h.rotateZ(Math.PI/2); h.translate(R-l*.79,y,z); b.add(h,'#07070a',0,83); };
    if(opt===1){ pipe(.42,.075,.34,'#dfe3ea'); pipe(.6,.075,.34,'#dfe3ea'); } if(opt===2) pipe(.5,.13,.44,'#dfe3ea',.26); if(opt===3) for(const s of[-1,1]) for(const z of[.42,.6]) pipe(s*z,.068,.32,'#f2c14e'); if(opt===4) for(const s of[-1,1]){ pipe(s*.5,.1,.3,'#8f98ad',.25); const g=new T.CylinderGeometry(.102,.102,.08,12); g.rotateZ(Math.PI/2); g.translate(R-.2,.25,s*.5); b.add(g,'#4a63d8',0,84); const h=new T.CylinderGeometry(.103,.103,.05,12); h.rotateZ(Math.PI/2); h.translate(R-.14,.25,s*.5); b.add(h,'#b04ad0',0,85); }
    if(opt===5) for(const s of[-1,1]) for(let i=0;i<2;i++){ const x=t.ax[0]+.62+i*.17, z=s*(.86+((t.wz||.71)>.75?.1:0)), g=new T.CylinderGeometry(.06,.06,.26,10); g.rotateX(Math.PI/2); g.rotateY(s*.5); g.translate(x,.2,z); b.add(g,'#dfe3ea',0,82); const h=new T.CylinderGeometry(.045,.045,.02,10); h.rotateX(Math.PI/2); h.rotateY(s*.5); h.translate(x+Math.sin(.5)*.13,.2,z+s*.12); b.add(h,'#07070a',0,83); }
    if(opt===6) for(const z of[-.13,.13]) pipe(z,.11,.3,'#dfe3ea',.3);
    // petak: dua muncung kecil senget setiap sisi, titanium gelap, hujung terbakar biru dan bara merah
    if(opt===24) for(const s of[-1,1]) for(const q of[0,1]){ const z=s*(.35+q*.175), y=.265+q*.018;
      const bg=(k,x0,x1,col,e,id)=>b.add(ext([[-.062*k,-.052*k],[.04*k,-.052*k],[.074*k,.058*k],[-.03*k,.058*k]].map(([u,v])=>[-u*s,v]),x0,x1).rotateY(Math.PI/2).translate(0,y,z),col,e,id);
      bg(1.08,R-.13,R+.2,'#3a3d47',0,82); bg(1.16,R-.165,R-.13,'#3f56c8',0,84); bg(1.2,R-.195,R-.165,'#c9ced8',0,85); bg(.86,R-.2,R-.17,'#07070a',0,83); bg(.42,R-.205,R-.18,'#ff4a1c',2,87); }
    if(opt===23) for(const s of[-1,1]) for(const z of[.29,.55]){ const cy=(x,q,l,c,m,p)=>{ const g=new T.CylinderGeometry(q,q,l,14); g.rotateZ(Math.PI/2); g.translate(x,.3,s*z); b.add(g,c,m,p); }; cy(R-.12,.115,.42,'#b9bec9',0,82); cy(R-.27,.123,.07,'#6a4bd8',0,84); cy(R-.325,.126,.05,'#2f7fe8',0,85); cy(R-.355,.128,.02,'#dfe3ea',0,86); cy(R-.368,.098,.012,'#07070a',0,83); cy(R-.372,.062,.012,'#ff6a1f',2,87); }
    if(opt===7){ const x=Math.max(R+.1,t.top[0][0]-.06), top=Math.max(...r.map(p=>p[1]))+.22; for(const s of[-1,1]){ const g=new T.CylinderGeometry(.06,.06,top-.8,10); g.translate(x,(top+.8)/2,s*.66); b.add(g,'#dfe3ea',0,82); const h=new T.CylinderGeometry(.08,.08,.34,10); h.translate(x,1.05,s*.66); b.add(h,gry,0,84); b.box(x-.03,top+.02,s*.66,.14,.03,.13,'#8f98ad',0,85,(X,q,Z)=>[X,q-(X-x)*.6,Z]); } } }
  return b.build(); }
// bodykit dan sayap tambahan
function more(b,t,slot,opt){
  const R=t.rear, F=t.front, blk='#16151c', gry='#3b3a45', chr='#dfe3ea', roof=t.spoil==='roof'||t.roof, mid=(t.ax[0]+t.ax[1])/2, len=t.ax[1]-t.ax[0]-.88, cy='#38f0ff', pk='#ff4fa3', W=(t.wz||.71)>.75?.12:0;
  if(slot==='sp'){ const x=roof?t.top[2][0]+.12:R+.26, y=roof?t.top[2][1]-.04:.86, w=roof?.56:.68;
    if(opt===4) b.add(ext([[x+.2,y],[x-.2,y+.2],[x-.24,y+.15],[x-.04,y-.05]],-w,w),'#fff',1,41);
    if(opt===5){ const h=roof?.26:.44, n=14, w=roof?.7:.8; for(let i=0;i<n;i++){ const f=q=>y+h*(1-Math.pow(Math.abs(q),4)), q0=-1+2*i/n, q1=-1+2*(i+1)/n, z=(q0+q1)/2*w, k=(f(q1)-f(q0))/(2*w/n); b.box(x-.04,(f(q0)+f(q1))/2,z,.32,.055,2*w/n+.005,'#fff',1,43,(X,Y,Z)=>[X,Y+(Z-z)*k-(X-x)*.12,Z]); } b.box(x-.21,y+h+.035,0,.03,.045,w*1.1,'#d8302f',0,44); }
    if(opt===6){ const Y=Math.max(...t.top.map(p=>p[1])), c=t.top[2][0]+.55; b.add(ext([[c,Y-.03],[c-.38,Y+.3],[c-.52,Y+.32],[c-.5,Y-.06]],-.025,.025),'#fff',1,41); b.box(c-.47,Y+.2,0,.05,.16,.056,'#e0242a',2,72); for(const s of[-1,1]) b.add(ext([[R+.42,.84],[R+.06,1.1],[R-.04,1.1],[R+.04,.84]],s*.66-.022,s*.66+.022),'#fff',1,42); }
    if(opt===7){ const h=roof?.32:.5; for(const s of[-1,1]){ b.add(ext([[x+.16,y-.02],[x+.06,y-.02],[x-.16,y+h],[x-.04,y+h]],s*.4-.025,s*.4+.025),blk,0,41); b.add(ext([[x-.38,y+h-.1],[x+.14,y+h-.2],[x+.2,y+h+.06],[x-.3,y+h+.22]],s*.84-.02,s*.84+.02),blk,0,42); b.box(x-.08,y+h+.02,s*.868,.4,.03,.012,s>0?cy:pk,2,74); } b.add(ext([[x-.24,y+h+.07],[x+.14,y+h-.01],[x+.14,y+h+.03],[x-.24,y+h+.12]],-.82,.82),blk,0,43); b.box(x-.25,y+h+.095,0,.025,.05,1.6,cy,2,75); b.box(x+.15,y+h+.012,0,.02,.03,1.6,pk,2,76); }
    return b.build(); }
  if(opt===4){ // drift: fender berskru, canard dan cangkuk tunda
    for(const ax of t.ax) for(const s of[-1,1]){ flare(b,ax,WR+.02,s,.42,.56,.72,1.0+W*.4,.12,47); for(let i=0;i<5;i++){ const a=.4+i*.585; b.box(ax+Math.cos(a)*.5,WR+.02+Math.sin(a)*.5,s*(.965+W*.4),.045,.045,.03,chr,0,48); } }
    b.box(F+.02,.13,0,.44,.04,1.86,blk,0,45); for(const s of[-1,1]){ for(let i=0;i<2;i++) b.box(F-.16,.3+i*.13,s*.9,.28,.025,.18,blk,0,49,(x,y,z)=>[x,y-(x-F+.16)*.4,z]); b.box(mid,.15,s*.93,len,.05,.22,blk,0,45); b.box(mid+len*.5-.05,.24,s*1.02,.24,.2,.03,blk,0,46); }
    b.box(F+.06,.27,.5,.12,.05,.05,'#ff7a1c',0,50); b.box(R-.06,.27,-.5,.12,.05,.05,'#ff7a1c',0,50); for(let i=-3;i<4;i++) b.box(R-.06,.2,i*.2,.28,.17,.03,blk,0,45); }
  if(opt===5){ // VIP: rapat ke jalan, licin dan berkrom
    b.box(F-.08,.17,0,.34,.17,1.76+W,'#fff',1,45); b.box(F+.095,.22,0,.015,.02,1.7,chr,0,46); b.box(F+.1,.15,0,.015,.07,.7,blk,0,47); b.box(R+.08,.17,0,.34,.17,1.76+W,'#fff',1,45); b.box(R-.095,.22,0,.015,.02,1.7,chr,0,46);
    for(const s of[-1,1]){ b.box(mid,.15,s*(.86+W*.6),len+.06,.15,.13,'#fff',1,45); b.box(mid,.215,s*(.93+W*.6),len,.018,.012,chr,0,46); b.box(mid,.86,s*.828,len+.7,.02,.014,chr,0,48); b.box(F+.1,.15,s*.62,.02,.07,.16,'#fff6cf',2,17); } }
  if(opt===6){ // rali: bar depan, kepak lumpur dan plat bawah
    for(const s of[-1,1]){ for(const ax of t.ax){ flare(b,ax,WR+.02,s,.42,.5,.74,.92+W*.7,.05,47); b.box(ax-.5,.2,s*(.8+W*.4),.03,.3,.26,'#d8302f',0,46); } b.box(mid,.17,s*(.88+W*.5),len,.1,.1,blk,0,45);
      b.box(F+.12,.46,s*.42,.06,.42,.06,gry,0,49); tube(b,F+.12,.52,s*.2,.11,.08,blk,0,50); tube(b,F+.17,.52,s*.2,.085,.02,'#fff1b8',2,17); }
    b.box(F+.13,.66,0,.06,.06,1.1,gry,0,49); b.box(F+.13,.33,0,.06,.06,1.3,gry,0,49); b.box(F-.02,.19,0,.32,.05,1.3,chr,0,48,(x,y,z)=>[x,y+(x-F+.02)*.4,z]); b.box(R-.08,.32,0,.1,.12,1.5,blk,0,45); }
  if(opt===7){ // siber: panel tajam dengan garis neon
    for(const ax of t.ax) for(const s of[-1,1]){ const c=s>0?cy:pk, z0=.76, z1=.98+W*.6; b.add(ext([[ax-.6,.3],[ax-.38,.74],[ax+.3,.78],[ax+.58,.4],[ax+.44,.34],[ax+.26,.67],[ax-.32,.65],[ax-.46,.26]],s>0?z0:-z1,s>0?z1:-z0),blk,0,47); b.box(ax-.04,.735,s*(z1+.006),.6,.025,.012,c,2,74); }
    b.add(ext([[F-.4,.1],[F+.26,.1],[F+.3,.16],[F-.1,.2]],-.94,.94),blk,0,45); b.box(F+.29,.165,0,.02,.022,1.8,cy,2,75); b.box(F+.03,.36,0,.04,.16,1.1,blk,0,48); for(let i=0;i<7;i++) b.box(F+.055,.36,-.45+i*.15,.012,.1,.03,i%2?pk:cy,2,76);
    for(const s of[-1,1]){ b.add(ext([[mid-len/2,.12],[mid+len/2,.12],[mid+len/2-.1,.24],[mid-len/2+.3,.32],[mid-len/2,.32]],s>0?.78:-.97-W*.4,s>0?.97+W*.4:-.78),blk,0,45); b.box(mid,.17,s*(.976+W*.4),len-.1,.022,.012,s>0?cy:pk,2,75); }
    for(let i=-3;i<4;i++) b.box(R-.06,.22,i*.21,.26,.2,.03,blk,0,45); b.box(R-.02,.35,0,.05,.025,1.5,pk,2,75); }
  return b.build(); }
// Aksesori rare: kunci = slot + nombor pilihan dalam MODS
const dim=t=>{ const r=t.top.slice(1,-1), xa=r[1][0], xb=r[r.length-2][0], cowl=t.top[t.top.length-1][0], line=[[cowl-.02,t.cy||.86],...(t.np||t.nose||[[t.front-.7,.79],[t.front-.16,.7],[t.front-.05,.56]])]; return {R:t.rear,F:t.front,Y:Math.max(...r.map(p=>p[1])),xa,xb,c:(xa+xb)/2,cowl,W:(t.wz||.71)>.75?.12:0,roof:t.spoil==='roof'||t.roof,
  at:x=>{ for(let i=0;i<line.length-1;i++){ const [a,p]=line[i],[c,q]=line[i+1]; if(x<=c) return p+(q-p)*(x-a)/(c-a); } return line[line.length-1][1]; }}; };
const BK='#16151c', GY='#3b3a45', CH='#dfe3ea', GD='#f2c14e', GD2='#b9812a';
const put=(b,g,x,y,z,c,m,p)=>{ g.translate(x,y,z); b.add(g,c,m,p); };
const gem=(b,x,y,z,r,h,c,p,rx=0,rz=0)=>{ const g=new T.CylinderGeometry(0,r,h*.7,5), k=new T.CylinderGeometry(r,r*.55,h*.3,5); g.translate(0,h*.35,0); k.translate(0,-h*.15,0); for(const q of[g,k]){ q.rotateX(rx); q.rotateZ(rz); put(b,q,x,y,z,c,2,p); } };
const RARE_G={
 // mahkota emas dengan permata
 ac7(b,t){ const {Y,c}=dim(t), n=8, r=.34; put(b,new T.CylinderGeometry(r,r*.94,.13,16),c,Y+.08,0,GD,0,90); put(b,new T.CylinderGeometry(r*.86,r*.86,.02,16),c,Y+.15,0,'#8b2347',0,91); for(let i=0;i<n;i++){ const a=i/n*6.283, x=c+Math.cos(a)*r*.94, z=Math.sin(a)*r*.94, h=i%2?.16:.27; put(b,new T.ConeGeometry(.085,h,4),x,Y+.14+h/2,z,GD,0,92); put(b,new T.IcosahedronGeometry(i%2?.035:.05,0),x,Y+.17+h,z,i%2?'#fff3c4':['#ff3f5e','#38c8ff','#4be36c','#c86bff'][i>>1],2,93+i%2); put(b,new T.IcosahedronGeometry(.03,0),c+Math.cos(a+.39)*r,Y+.08,Math.sin(a+.39)*r,'#ff5f7e',2,95); } return b.build(); },
 // gelang cahaya terapung
 ac8(b,t){ const {Y,c}=dim(t); const g=new T.TorusGeometry(.42,.05,6,24); g.rotateX(Math.PI/2); g.rotateZ(.14); put(b,g,c,Y+.52,0,'#fff0a0',2,90); const h=new T.TorusGeometry(.54,.014,4,24); h.rotateX(Math.PI/2); h.rotateZ(.14); put(b,h,c,Y+.52,0,'#ffc93f',2,91); for(let i=0;i<6;i++){ const a=i*1.047; put(b,new T.OctahedronGeometry(.04),c+Math.cos(a)*.66,Y+.52+Math.cos(a)*.09+(i%2?.09:-.07),Math.sin(a)*.66,'#ffffff',2,92); } return b.build(); },
 // sayap naga
 ac9(b,t){ for(const s of[-1,1]){ const f=(p,c,m,k,w=.018)=>b.add(ext(p,-w,w).rotateX(s*-.62).rotateY(s*.35).translate(t.ax[0]+.5,.92,s*.78),c,m,k); f([[0,0],[.1,.42],[-.12,1.0],[-.42,.78],[-.5,.92],[-.78,.62],[-.9,.7],[-1.06,.34],[-.7,.16],[-.4,.12],[-.3,-.02]],'#8b1f3a',0,90); f([[.02,.0],[.13,.42],[-.1,1.06],[-.15,1.02],[.05,.42],[-.05,.02]],BK,0,91,.045); for(const [x,y] of[[-.5,.92],[-.9,.7],[-1.06,.34]]) f([[-.02,.02],[.03,.08],[x+.03,y+.02],[x-.03,y-.0]],BK,0,92,.032); f([[-.12,.98],[-.06,1.02],[-.1,1.22]],GD,0,93,.03); f([[-.14,.3],[-.1,.36],[-.4,.68],[-.36,.58]],'#ff7a2c',2,94,.024); f([[-.3,.22],[-.26,.28],[-.76,.52],[-.68,.42]],'#ff7a2c',2,94,.024); } return b.build(); },
 // dron pengiring
 ac10(b,t){ const {Y,c}=dim(t), y=Y+.74; b.box(c,y,0,.34,.13,.24,'#f4f1ea',0,90); b.box(c+.12,y+.03,0,.14,.1,.2,BK,0,91); b.box(c+.195,y,0,.02,.07,.14,'#38f0ff',2,92); b.box(c-.18,y,0,.02,.04,.18,'#ff3f5e',2,93); for(const s of[-1,1]) for(const q of[-1,1]){ b.box(c+q*.2,y+.03,s*.2,.24,.03,.04,GY,0,94,(X,Yy,Z)=>[X,Yy,Z+(X-c-q*.2)*q*s*.7]); put(b,new T.CylinderGeometry(.04,.04,.08,8),c+q*.32,y+.07,s*.3,BK,0,95); const g=new T.TorusGeometry(.17,.018,4,14); g.rotateX(Math.PI/2); put(b,g,c+q*.32,y+.1,s*.3,s>0?'#38f0ff':'#ff4fa3',2,96); b.box(c+q*.32,y+.115,s*.3,.3,.012,.03,CH,0,97); } const k=new T.ConeGeometry(.2,.5,10,1,true); put(b,k,c,y-.36,0,'#1d5d78',0,98); put(b,new T.CylinderGeometry(.21,.21,.02,12),c,Y+.02,0,'#38f0ff',2,99); return b.build(); },
 // sayap kristal
 sp8(b,t){ const {R,Y,roof}=dim(t), x=roof?t.top[2][0]+.1:R+.3, y=roof?t.top[2][1]-.03:.86, w=roof?.58:.7, col=['#9ff4ff','#5fd0ff','#b79bff','#ff9be6']; b.box(x-.02,y+.03,0,.3,.07,w*2,BK,0,41); for(let i=0;i<9;i++){ const q=i/4-1, h=.62-.3*Math.abs(q)+(i%2?.0:.1); gem(b,x-.04,y+.1,q*w*.94,.085,h,col[Math.round(Math.abs(q)*3)],42+i%2,q*.45,.42); } for(const s of[-1,1]) gem(b,x+.08,y+.08,s*w*.45,.06,.26,'#e8fdff',44,s*.5,-.3); return b.build(); },
 // reaktor tenaga di bonet
 bn7(b,t){ const {F,cowl,at}=dim(t), x0=cowl+.12, L=F-.32-x0, x=x0+L*.48, y=at(x), r=Math.min(.27,L*.3); put(b,new T.CylinderGeometry(r+.07,r+.12,.12,8),x,y+.04,0,BK,0,61); put(b,new T.CylinderGeometry(r,r,.05,16),x,y+.1,0,'#1fb8ff',2,62); put(b,new T.CylinderGeometry(r*.62,r*.62,.05,16),x,y+.12,0,BK,0,63); put(b,new T.SphereGeometry(r*.48,10,8),x,y+.17,0,'#d8fbff',2,64); for(let i=0;i<4;i++){ const a=i*1.571+.785; b.box(x+Math.cos(a)*r*.98,y+.15,Math.sin(a)*r*.98,.09,.1,.09,CH,0,65); } for(const s of[-1,1]){ b.box(x,y+.03,s*(r+.22),L*.7,.035,.05,'#1fb8ff',2,66,(X,q,Z)=>[X,q+at(X)-y,Z]); b.box(x,y+.02,s*(r+.22),L*.76,.035,.11,BK,0,67,(X,q,Z)=>[X,q+at(X)-y,Z]); } return b.build(); },
 // taman mini di bumbung
 rf10(b,t){ const {Y,xa,xb,c}=dim(t), L=Math.max(.8,xb-xa+.1), leaf=(x,y,z,r,k,p)=>{ const g=new T.IcosahedronGeometry(r,1); g.scale(1.15,.72,1); put(b,g,x,y,z,k,0,p); }; b.box(c,Y+.05,0,L,.1,.9,'#6d4526',0,70); b.box(c,Y+.11,0,L-.08,.03,.82,'#5f9a45',0,71); b.box(c+L*.22,Y+.13,.14,L*.36,.02,.34,'#4cc3e6',2,72); b.box(c-L*.22,Y+.25,-.05,.09,.3,.09,'#5a3820',0,73,(X,q,Z)=>[X+(q-Y-.1)*.5,q,Z]); b.box(c-L*.12,Y+.42,-.05,.07,.2,.07,'#5a3820',0,73,(X,q,Z)=>[X-(q-Y-.42)*.6,q,Z]); leaf(c-L*.02,Y+.46,-.02,.17,'#ff9cc4',74); leaf(c-L*.3,Y+.52,-.1,.2,'#ff7fb0',75); leaf(c-L*.14,Y+.66,-.02,.21,'#ffb8d4',76); for(const [q,z,k] of[[-.4,.3,'#ffd257'],[-.1,.32,'#ffffff'],[.42,-.3,'#ff5f7e'],[.12,-.3,'#ffd257']]) b.box(c+L*q,Y+.15,z,.06,.06,.06,k,0,77); for(const [q,z] of[[.42,.3],[.36,-.1]]) leaf(c+L*q,Y+.14,z,.075,'#9a9aa6',78); b.box(c+L*.3,Y+.24,-.32,.06,.2,.06,'#c9c4bd',0,79); b.box(c+L*.3,Y+.36,-.32,.13,.09,.13,'#ffd76a',2,80); b.box(c+L*.3,Y+.43,-.32,.2,.04,.2,'#8a8580',0,79); return b.build(); },
 // jet kembar
 ex8(b,t){ const {R}=dim(t), tb=(x,y,z,r,q,l,c,m,p)=>{ const g=new T.CylinderGeometry(q,r,l,14); g.rotateZ(Math.PI/2); put(b,g,x,y,z,c,m,p); }; for(const s of[-1,1]){ const z=s*.44,y=.36; tb(R-.06,y,z,.15,.17,.36,CH,0,82); tb(R-.02,y,z,.185,.185,.07,BK,0,83); tb(R-.25,y,z,.19,.13,.12,GY,0,84); tb(R-.31,y,z,.115,.115,.03,'#7fe6ff',2,85); tb(R-.42,y,z,.095,.03,.22,'#2f9dff',2,86); tb(R-.39,y,z,.05,.015,.16,'#ffffff',2,87); for(let i=0;i<4;i++){ const a=i*1.571+.785; b.box(R-.12,y+Math.sin(a)*.18,z+Math.cos(a)*.18,.2,.035,.035,'#e2433f',0,88); } } b.box(R-.02,.36,0,.12,.09,.6,BK,0,89); return b.build(); },
 // Kit Naga: sisik berlapis, taring di bampar dan duri belakang
 kit8(b,t){ const {R,F,W}=dim(t), mid=(t.ax[0]+t.ax[1])/2, len=t.ax[1]-t.ax[0]-.9, red='#a3203c', fir='#ff8a2c';
  for(const ax of t.ax) for(const s of[-1,1]){ flare(b,ax,WR+.02,s,.42,.55,.74,.98+W*.6,.12,47); for(let i=0;i<7;i++){ const a=.25+i*.44, g=new T.ConeGeometry(.075,.19,4); g.rotateZ(a-1.571); put(b,g,ax+Math.cos(a)*.57,WR+.02+Math.sin(a)*.57,s*(.9+W*.6),i%2?GD:red,0,48); } }
  b.box(F-.02,.13,0,.5,.045,1.9,BK,0,45); b.box(F+.03,.33,0,.05,.2,1.24,BK,0,46); b.box(F+.05,.33,0,.03,.09,1.06,fir,2,74); for(let i=-3;i<4;i++) for(const u of[-1,1]){ const g=new T.ConeGeometry(.055,.14,4); if(u>0) g.rotateX(Math.PI); put(b,g,F+.09,.33+u*.055,i*.16+(u>0?.08:0)-(u>0&&i===3?.16:0),'#f6ecd2',0,49); }
  for(const s of[-1,1]){ const h=new T.ConeGeometry(.06,.34,5); h.rotateZ(-1.2); h.rotateY(s*-.3); put(b,h,F+.12,.22,s*.8,GD,0,50); b.box(mid,.15,s*(.9+W*.5),len,.1,.18,BK,0,45); const n=6; for(let i=0;i<n;i++) b.add(ext([[-.13,.0],[.13,.0],[.05,.2],[-.16,.12]],-.02,.02).translate(mid-len/2+len*(i+.5)/n,.2,s*(.95+W*.5)),i%2?red:'#c93a4a',0,51+i%2); b.box(mid,.125,s*(.995+W*.5),len-.1,.022,.015,fir,2,75); }
  for(let i=-3;i<4;i++) b.box(R-.07,.22,i*.21,.28,.2,.035,i%2?red:BK,0,45); b.box(R-.03,.37,0,.05,.03,1.4,fir,2,75); return b.build(); }
};
// ekzos tambahan
const pp=(b,x,y,z,r,l,c,m=0,p=82,rz=0,ry=0)=>{ for(const [q,k,cl,mm,pt] of[[r,l,c,m,p],[r*.72,.02,'#07070a',0,p+1]]){ const g=new T.CylinderGeometry(q,q,k,12); g.rotateZ(Math.PI/2); if(pt!==p) g.translate(-l/2-.006,0,0); g.rotateZ(rz); g.rotateY(ry); put(b,g,x,y,z,cl,mm,pt); } };
const poly=(b,x,y,z,pts,k,l,c,p)=>{ for(const [q,d,cl,o,pt] of[[k,l,c,0,p],[k*.62,.02,'#07070a',-l/2-.008,p+1]]) b.add(ext(pts.map(([u,v])=>[u*q,v*q]),-d/2,d/2).rotateY(Math.PI/2).translate(x+o,y,z),cl,0,pt); };
const HEART=[[0,-.5],[.5,.04],[.5,.3],[.34,.46],[.14,.46],[0,.3],[-.14,.46],[-.34,.46],[-.5,.3],[-.5,.04]], STAR=Array.from({length:10},(_,i)=>{ const a=Math.PI/2+i*Math.PI/5, r=i%2?.26:.56; return [Math.cos(a)*r,Math.sin(a)*r]; });
Object.assign(RARE_G,{
 ac11(b,t){ const Y=Math.max(...t.top.map(p=>p[1])), x=(t.top[1][0]+t.top[t.top.length-2][0])/2, y=Y+.62, gem=(k,c,m,p)=>{ const at=new T.CylinderGeometry(.14*k,.27*k,.12*k,8), bw=new T.CylinderGeometry(.27*k,.004,.34*k,8); at.translate(x,y+.06*k,0); bw.translate(x,y-.17*k,0); b.add(at,c,m,p); b.add(bw,c==='#5ff0ff'?'#2fb8ea':c,m,p+1); }; gem(1,'#5ff0ff',2,84); for(let i=0;i<8;i++){ const a=(i+.5)/8*Math.PI*2; b.box(x+Math.cos(a)*.2,y+.075,Math.sin(a)*.2,.035,.05,.035,'#f4feff',2,86); } for(const [q,h,z] of[[-.42,.1,.2],[.4,.22,-.18],[.1,-.16,.4]]) { const g=new T.OctahedronGeometry(.05); g.translate(x+q,y+h,z); b.add(g,'#c9fbff',2,87); } return b.build(); },
 ex9(b,t){ const {R}=dim(t); for(let i=0;i<6;i++) pp(b,R-.05,.26,-.45+i*.18,.07,.32,CH); b.box(R+.02,.26,0,.1,.05,1.1,BK,0,84); return b.build(); },
 ex10(b,t){ const {R}=dim(t); for(const s of[-1,1]){ b.box(R-.04,.26,s*.5,.3,.17,.3,CH,0,82); b.box(R-.195,.26,s*.5,.012,.12,.25,'#07070a',0,83); b.box(R-.203,.26,s*.5,.01,.13,.025,CH,0,84); } return b.build(); },
 ex11(b,t){ const {R}=dim(t); pp(b,R-.1,.3,.45,.19,.5,CH); pp(b,R+.1,.3,.45,.21,.1,'#4a63d8',0,84); pp(b,R-.02,.3,.45,.205,.06,'#b04ad0',0,86); return b.build(); },
 ex12(b,t){ const {R}=dim(t); for(const s of[-1,1]) for(let i=0;i<2;i++){ const z=s*(.4+i*.2), l=1.05+i*.22, a=-.72; pp(b,R-.02-Math.cos(a)*l*.36,.3-Math.sin(a)*l*.5,z,.055,l,i?GD:CH,0,82+i*2,a); b.box(R+.02,.4,z,.09,.06,.05,BK,0,88); } return b.build(); },
 ex13(b,t){ const {R}=dim(t); for(const [y,z] of[[.24,-.14],[.24,.14],[.45,0]]) pp(b,R-.07,y,z,.1,.3,CH); b.add(ext([[-.32,-.13],[.32,-.13],[.0,.36]],-.02,.02).rotateY(Math.PI/2).translate(R+.0,.28,0),BK,0,84); return b.build(); },
 ex14(b,t){ const {R}=dim(t); for(const s of[-1,1]) poly(b,R-.07,.29,s*.48,HEART,.3,.3,'#ff6fae',82); return b.build(); },
 ex15(b,t){ const {R}=dim(t); for(const s of[-1,1]) poly(b,R-.07,.29,s*.48,STAR,.3,.3,GD,82); return b.build(); },
 ex16(b,t){ const {R}=dim(t); for(const s of[-1,1]) for(const [k,c] of[[.36,'#38f0ff'],[.62,'#ff4fa3']]){ pp(b,R-.05,.27,s*k,.09,.32,BK); const g=new T.TorusGeometry(.1,.022,6,16); g.rotateY(Math.PI/2); put(b,g,R-.215,.27,s*k,c,2,84); } return b.build(); },
 ex17(b,t){ const {R}=dim(t); for(let i=0;i<7;i++){ const q=i-3, h=1.12-Math.abs(q)*.15, x=R-.1, z=q*.15, g=new T.CylinderGeometry(.058,.058,h,10); g.rotateX(q*.05); put(b,g,x,.22+h/2,z,i%2?GD:CH,0,82); put(b,new T.CylinderGeometry(.042,.042,.014,10),x,.23+h,z+q*.05*h/2,'#07070a',0,84); } b.box(R-.06,.3,0,.2,.12,1.16,BK,0,86); return b.build(); },
 ex18(b,t){ const {W}=dim(t), mid=(t.ax[0]+t.ax[1])/2, len=t.ax[1]-t.ax[0]-1.0, z=.93+W; for(const s of[-1,1]){ for(let i=0;i<2;i++) pp(b,mid+.02+i*.05,.2+i*.12,s*z,.055,len+.2,CH,0,82); for(let i=0;i<5;i++) b.box(mid-len/2+.12+i*(len-.24)/4,.33,s*(z+.05),.12,.025,.03,BK,0,84); for(const q of[-1,1]) b.box(mid+q*len*.35,.24,s*(z-.08),.07,.22,.12,BK,0,86); } return b.build(); },
 ex19(b,t){ const {R}=dim(t), jd='#2f9e57', dk='#1d6b3a'; for(const s of[-1,1]){ const z=s*.5,y=.31; pp(b,R+.02,y,z,.09,.2,dk); b.box(R-.14,y+.06,z,.22,.12,.22,jd,0,84); b.box(R-.29,y+.05,z,.16,.08,.17,jd,0,85); b.box(R-.27,y-.07,z,.2,.045,.16,jd,0,86,(X,q,Z)=>[X,q+(X-R+.17)*.35,Z]); b.box(R-.26,y-.01,z,.12,.06,.11,'#ff7a2c',2,87); for(const q of[-1,1]){ b.box(R-.17,y+.13,z+q*.075,.05,.05,.04,'#ffe45c',2,88); const h=new T.ConeGeometry(.03,.17,6); h.rotateZ(-.9); put(b,h,R-.02,y+.18,z+q*.08,GD,0,89); b.box(R-.355,y+.0,z+q*.055,.03,.05,.025,'#fff3dc',0,90); } } return b.build(); }
});
// skirt GT: sisi kiri kanan dan bibir depan yang sepadan. kit = ada bodykit, jadi skirt diletak lebih ke luar dan tanpa bibir
function skirt(b,t,opt,kit,key){ const {F,W}=dim(t), KA=alat(b,t,key), a=t.ax[0]+.44, c=t.ax[1]-.44, L=c-a, mid=(a+c)/2, z0=.76, z=KA.Zs+.05+(kit?.07:0), red='#e2433f', cy='#38f0ff', pk='#ff4fa3';
  const side=(pts,col,m,p,zz=z)=>{ for(const s of[-1,1]) b.add(ext(pts,s>0?z0:-zz,s>0?zz:-z0),col,m,p); }, strip=(y,h,col,m,p,l=L-.06,o=.008)=>{ for(const s of[-1,1]) b.box(mid,y,s*(z+o),l,h,.014,col,m,p); }, lip=(col,m,line,lm)=>{ if(kit) return; KA.dpn(-.2,.1,.095,.14,.9,col,m,45,.03); if(line) KA.dpn(-.05,.108,.108,.13,.88,line,lm,lm===2?75:46,.03); KA.papan(.89,[[-.34,.095],[.07,.095],[.02,.2],[-.34,.27]],col,m,45); };
  if(opt===1){ side([[a,.1],[c,.1],[c,.2],[a,.27]],'#fff',1,45); strip(.115,.03,BK,0,46); lip('#fff',1,BK,0); }
  if(opt===2){ side([[a,.09],[c,.09],[c,.15],[a,.17]],BK,0,45); for(let i=0;i<6;i++) for(const s of[-1,1]) b.add(ext([[0,0],[.13,0],[.02,.17],[-.03,.17]],-.014,.014).translate(a+.12+i*(L-.24)/5-.05,.13,s*(z-.02)),i%2?red:BK,0,47); lip(BK,0,red,0); }
  if(opt===3){ side([[a,.09],[c,.09],[c,.2],[c-.2,.23],[a+.2,.27],[a,.31]],'#26262e',0,45); for(let i=0;i<9;i++) for(const s of[-1,1]) b.box(a+.1+i*(L-.2)/8,.17,s*(z+.004),.045,.12,.01,GY,0,46+i%2,(X,q,Z)=>[X+(q-.17)*.5,q,Z]); strip(.1,.02,red,0,48); lip('#26262e',0,red,0); }
  if(opt===4){ side([[a,.08],[c,.08],[c,.12],[a,.12]],BK,0,45,z+.05); side([[a+.08,.2],[c-.08,.17],[c-.08,.21],[a+.08,.25]],'#fff',1,47); for(let i=0;i<4;i++) for(const s of[-1,1]) b.box(a+.2+i*(L-.4)/3,.16,s*(z-.03),.05,.1,.04,CH,0,48); lip(BK,0,CH,0); }
  if(opt===5){ side([[a,.1],[c,.1],[c,.14],[a+.45,.24],[a+.12,.44],[a-.02,.46]],'#fff',1,45); strip(.11,.025,BK,0,46); for(const s of[-1,1]) b.add(ext([[a+.05,.24],[a+.3,.2],[a+.1,.37]],-.006,.006).translate(0,0,s*(z+.004)),BK,0,47); lip('#fff',1,BK,0); }
  if(opt===6){ side([[a,.1],[c,.1],[c,.3],[a,.3]],'#fff',1,45); for(let i=0;i<4;i++) for(const s of[-1,1]) b.box(a+.14+i*.09,.21,s*(z+.004),.045,.12,.012,BK,0,46+i%2); strip(.125,.03,GD,0,48); lip('#fff',1,GD,0); }
  if(opt===7){ side([[a,.1],[c,.1],[c,.16],[a+.5,.2],[a,.2]],BK,0,45); for(const s of[-1,1]){ b.add(ext([[a-.02,.2],[a+.5,.2],[a+.42,.42],[a-.02,.5]],s>0?z0:-z-.02,s>0?z+.02:-z0),'#fff',1,47); b.add(ext([[0,0],[.02,0],[-.05,.18],[-.07,.18]],s>0?z0+.03:-z+.01,s>0?z-.01:-z0-.03).translate(a+.5,.21,0),'#07070a',0,48); b.box(a+.2,.3,s*(z+.024),.2,.025,.01,red,0,49); } lip(BK,0,red,0); }
  if(opt===8){ side([[a,.09],[c,.09],[c-.05,.2],[a+.05,.24]],BK,0,45); for(const s of[-1,1]){ b.box(mid,.1,s*(z+.01),L-.05,.03,.016,s>0?cy:pk,2,74); for(let i=0;i<5;i++) b.box(a+.2+i*(L-.4)/4,.165,s*(z+.006),.1,.02,.014,s>0?pk:cy,2,75,(X,q,Z)=>[X,q+(X-a-.2-i*(L-.4)/4)*.6,Z]); } lip(BK,0,cy,2); }
  if(opt===9){ side([[a,.1],[c,.1],[c,.22],[a,.25]],CH,0,45); strip(.2,.02,'#8f98ad',0,46); strip(.13,.03,'#ffffff',0,47); lip(CH,0,'#ffffff',0); }
  if(opt===10){ side([[a,.12],[c,.12],[c,.21],[a,.26]],BK,0,45); const n=9; for(let i=0;i<n;i++) for(const s of[-1,1]) b.add(ext([[-.07,.13],[.07,.13],[-.05,.035]],-.02,.02).translate(a+.08+i*(L-.16)/(n-1),0,s*(z-.02)),i%2?GD:CH,0,47); strip(.2,.02,GD,0,48); lip(BK,0,GD,0); }
  // lima skirt baru: 11 bilah aero, 12 ombak, 13 ekzos sisi, 14 tangga besi, 15 anak panah
  if(opt===11){ side([[a,.1],[c,.1],[c,.17],[a,.22]],BK,0,45); for(const s of[-1,1]){ b.add(ext([[a-.03,.072],[c-.02,.072],[c-.12,.096],[a-.03,.096]],s>0?z-.08:-z-.1,s>0?z+.1:-z+.08),'#26262e',0,46); b.box(mid-.06,.084,s*(z+.103),L-.16,.03,.014,red,0,47); b.add(ext([[a-.05,.09],[a+.34,.09],[a+.06,.38],[a-.1,.4]],s*(z+.08)-.014,s*(z+.08)+.014),'#fff',1,48); b.add(ext([[a+.0,.13],[a+.2,.13],[a+.03,.3],[a-.04,.31]],s*(z+.095)-.004,s*(z+.095)+.004),BK,0,49); for(let i=0;i<3;i++) b.box(a+.55+i*(L-.75)/2,.135,s*(z+.035),.022,.022,.13,CH,0,50,(X,q,Z)=>[X,q-(Math.abs(Z)-z-.035)*.55,Z]); } lip('#26262e',0,red,0); }
  if(opt===12){ const n=16, xs=Array.from({length:n+1},(_,i)=>a+L*i/n), tp=x=>{ const k=(c-x)/L; return .165+.27*k*k*k+.022*Math.sin(k*9); }, pita=(o0,o1,col,m,p,e)=>side([...xs.map(x=>[x,tp(x)-o0]),...xs.slice().reverse().map(x=>[x,tp(x)-o1])],col,m,p,z+e); side([[a,.09],[c,.09],...xs.slice().reverse().map(x=>[x,tp(x)])],'#fff',1,45); pita(.062,.036,BK,0,47,.007); side([[a,.085],[c,.085],[c,.108],[a,.108]],GD,0,46,z+.012); lip('#fff',1,GD,0); }
  if(opt===13){ side([[a,.09],[c,.09],[c,.2],[a,.25]],BK,0,45); for(const s of[-1,1]) for(const [y,q] of[[.125,.045],[.205,.02]]){ const x0=a+.1+(y>.15?.16:0), x1=c-.16, paip=(r,u0,u1,col,p)=>{ const g=new T.CylinderGeometry(r,r,u1-u0,10); g.rotateZ(Math.PI/2); g.translate((u0+u1)/2,y,s*(z+q)); b.add(g,col,0,p); }; paip(.036,x0,x1,CH,47); paip(.05,x0-.06,x0+.1,GD,48); paip(.036,x0-.066,x0-.058,'#07070a',49); b.box(x1+.02,y+.03,s*(z+q-.05),.1,.07,.1,CH,0,50,(X,Y,Z)=>[X,Y+(X-x1)*.3,Z]); }
    for(const s of[-1,1]){ b.box(mid+.12,.17,s*(z+.075),L*.4,.13,.016,GY,0,51); for(let i=0;i<5;i++) b.box(mid+.12-L*.16+i*L*.08,.17,s*(z+.085),.03,.08,.008,'#07070a',0,52,(X,Y,Z)=>[X+(Y-.17)*.5,Y,Z]); } lip(BK,0,CH,0); }
  if(opt===14){ side([[a,.12],[c,.12],[c,.18],[a,.2]],BK,0,45); for(const s of[-1,1]){ const Z=s*(z+.1), g=new T.CylinderGeometry(.034,.034,L-.18,10); g.rotateZ(Math.PI/2); g.translate(mid,.15,Z); b.add(g,CH,0,46); for(const x of[a+.09,mid,c-.09]){ const h=new T.CylinderGeometry(.03,.03,.24,8); h.rotateX(Math.PI/2); h.translate(x,.15,s*(z-.01)); b.add(h,CH,0,47); } for(const x of[mid-L*.23,mid+L*.23]){ b.box(x,.187,s*(z+.06),L*.34,.022,.15,GY,0,48); for(let i=-3;i<4;i++) b.box(x+i*L*.045,.202,s*(z+.06),.022,.012,.12,i%2?CH:'#07070a',0,49); } } lip(BK,0,CH,0); }
  if(opt===15){ side([[a,.09],[c,.09],[c,.16],[a,.2]],BK,0,45); const n=8, j=(L-.06)/n; for(let i=n-1;i>=0;i--){ const k=1+.75*Math.pow(1-i/(n-1),2), x=a+i*j, w=i===n-1?j*1.05:j*1.35, h=.135*k, e=(n-i)*.004; side([[x-.02,.105],[x+w*.55,.105],[x+w,.105+h*.34],[x+w*.6,.105+h*.86],[x-.02,.105+h]],'#fff',1,46+i%2,z+.004+e); for(const s of[-1,1]) b.add(ext([[x+w*.55,.107],[x+w,.105+h*.34],[x+w*.6,.103+h*.86],[x+w*.46,.103+h*.86],[x+w*.82,.105+h*.35],[x+w*.41,.107]],s>0?z+e-.01:-z-e-.01,s>0?z+e+.01:-z-e+.01),i%2?GD:CH,0,48+i%2); } lip(BK,0,GD,0); }
  return b.build(); }
// skirt khas Jentayu: bibir depan melengkung ikut hidung runcing, sisi mengalir dari fender depan dan naik ke pinggul belakang
const jnx=(x,z)=>1.32+(x-1.32)*(1-.32*Math.pow(Math.min(1.08,Math.abs(z)/.86),1.2));
function skirtJ(b,t,opt,kit){ const {R}=dim(t), a=t.ax[0]+.43, c=t.ax[1]-.43, L=c-a, red='#e2433f', cb='#26262e', am='#ff9a2a', e0=kit?.09:0, zo=x=>.968+e0+.055*(c-x)/L, S=[-1,1];
  const side=(pts,col,m,p,e=0,z0=.78)=>{ for(const s of S) b.add(ext(pts,s>0?0:-1,s>0?1:0),col,m,p,(x,y,z)=>[x,y,Math.abs(z)>.5?s*(zo(x)+e):s*z0]); };
  // jalur nipis pada muka luar skirt: garis dari titik ke titik
  const line=(P,h,col,m,p,e=.01)=>side([...P,...P.slice().reverse().map(([x,y])=>[x,y+h])],col,m,p,e,.9+e0);
  // bibir: q0 ke q1 = dalam ke luar, y dan tebal, w = separuh lebar, up = naik di hujung
  const lip=(q0,q1,y,h,col,m,p,w=.9,up=0,w0=0)=>{ if(kit) return; const n=24; for(let i=0;i<n;i++){ const z0=-w+2*w*i/n, z1=z0+2*w/n; if(Math.abs(z0+z1)/2<w0) continue; b.add(ext([[q0,y],[q1,y],[q1,y+h],[q0,y+h]],z0,z1),col,m,p,(x,Y,z)=>[jnx(x,z),Y+up*Math.pow(Math.abs(z)/w,4),z]); } };
  const plat=(pts,col,m,p,z=.9)=>{ if(!kit) for(const s of S) b.add(ext(pts,s*z-.016,s*z+.016),col,m,p); };
  const ekor=(col,m,p)=>{ if(!kit) for(const s of S) b.add(ext([[R+.42,.1],[R-.04,.12],[R-.06,.2],[R+.36,.22]],s>0?.62:-.93,s>0?.93:-.62),col,m,p); };
  if(opt===1){ side([[a,.09],[c,.09],[c,.13],[a+.5,.19],[a,.31]],'#fff',1,45); line([[a,.09],[c,.09]],.025,BK,0,46); lip(1.95,2.25,.115,.04,'#fff',1,45); lip(2.2,2.262,.105,.02,BK,0,46); ekor('#fff',1,45); }
  if(opt===2){ side([[a,.08],[c,.08],[c,.12],[a,.15]],BK,0,45); for(let i=0;i<5;i++){ const x=a+.0+i*.29; side([[x,.14],[x+.42,.12],[x+.3,.19],[x-.02,.33-i*.028]],i%2?'#fff':BK,i%2?1:0,47+i%2,.012-i*.004); } lip(1.95,2.24,.105,.03,BK,0,45); for(const q of[0,1,2]) plat([[1.8-q*.05,.17+q*.09],[2.0-q*.07,.15+q*.09],[1.78-q*.05,.24+q*.09]],q%2?BK:'#fff',q%2?0:1,47,.88+q*.02); }
  if(opt===3){ side([[a,.08],[c,.08],[c,.17],[a+.6,.21],[a,.35]],cb,0,45); for(let i=0;i<10;i++) line([[a+.06+i*(L-.18)/9,.11],[a+.1+i*(L-.18)/9,.11]],.07,GY,0,46+i%2,.006); line([[a,.08],[c,.08]],.02,red,0,48); lip(1.95,2.27,.09,.035,cb,0,45); lip(2.23,2.282,.09,.018,red,0,48); plat([[1.76,.1],[2.02,.1],[1.96,.24],[1.76,.36]],cb,0,49); ekor(cb,0,45); }
  if(opt===4){ side([[a,.07],[c,.07],[c,.1],[a,.1]],BK,0,45,.05); side([[a,.19],[c,.15],[c,.19],[a+.4,.23],[a,.34]],'#fff',1,47); for(let i=0;i<4;i++) side([[a+.2+i*.42,.1],[a+.25+i*.42,.1],[a+.2+i*.42,.19],[a+.15+i*.42,.19]],CH,0,48,-.03); lip(1.95,2.29,.075,.028,BK,0,45); lip(1.95,2.22,.145,.03,'#fff',1,47); if(!kit) for(const z of[-.6,-.25,.25,.6]) b.box(jnx(2.2,z),.125,z,.05,.05,.03,CH,0,48); }
  if(opt===5){ side([[a,.09],[c,.09],[c,.13],[a,.15]],BK,0,45); for(let i=0;i<3;i++) side([[a-.0+i*.2,.14],[a+.52+i*.2,.12],[a+.22+i*.17,.2],[a+.04+i*.13,.44-i*.07],[a+.02+i*.16,.24]],i===1?BK:'#fff',i===1?0:1,47+i%2,.014-i*.005); lip(1.95,2.22,.1,.035,BK,0,45); if(!kit) for(const s of S) for(let i=0;i<3;i++){ const z=s*(.44+i*.18), x=jnx(2.2,z); b.add(ext([[x-.14,.1],[x+.06,.1],[x+.1,.23],[x-.0,.15],[x-.14,.15]],z-.03,z+.03),'#fff',1,47); } }
  if(opt===6){ side([[a,.08],[c,.08],[c,.12],[a+.62,.15],[a,.16]],BK,0,45); side([[a-.02,.16],[a+.6,.15],[a+.5,.3],[a+.1,.46],[a-.02,.46]],'#fff',1,47,.05); side([[a+.6,.17],[a+.62,.17],[a+.52,.3],[a+.48,.3]],'#07070a',0,48,.03); line([[a+.08,.29],[a+.4,.26]],.022,red,0,49,.06); lip(1.95,2.25,.095,.035,BK,0,45); lip(2.21,2.262,.095,.018,red,0,49); plat([[1.76,.12],[1.98,.12],[1.94,.3],[1.8,.42],[1.76,.42]],'#fff',1,47); ekor(BK,0,45); }
  if(opt===7){ side([[a,.09],[c,.09],[c,.15],[a+.5,.2],[a,.33]],BK,0,45); line([[a,.09],[c,.09]],.028,am,2,74); for(let i=0;i<4;i++) line([[a+.08+i*.2,.2-i*.012],[a+.3+i*.2,.15-i*.006]],.022,i%2?'#ffe08a':'#ff5a2a',2,75); lip(1.95,2.25,.1,.035,BK,0,45); lip(2.225,2.265,.105,.022,am,2,74); }
  if(opt===8){ side([[a,.08],[c,.08],[c,.15],[a+.5,.2],[a,.34]],BK,0,45); line([[a,.315],[a+.5,.185],[c,.135]],.03,GD,0,46); line([[a,.08],[c,.08]],.022,GD2,0,47); lip(1.95,2.24,.1,.035,BK,0,45); lip(2.19,2.255,.125,.022,GD,0,46); plat([[1.76,.12],[1.97,.12],[1.9,.28],[1.76,.36]],GD,0,46); ekor(BK,0,45); }
  if(opt===9){ side([[a,.1],[c,.1],[c,.13],[a+.7,.16],[a+.3,.24],[a+.06,.5],[a-.03,.54]],'#fff',1,45,.02); side([[a+.04,.13],[a+.5,.13],[a+.26,.21],[a+.05,.42]],BK,0,47,.03); side([[a+.1,.07],[c-.05,.07],[c-.1,.1],[a,.1]],BK,0,46,.03); lip(1.95,2.24,.1,.035,'#fff',1,45,.92,.13); lip(2.0,2.2,.08,.02,BK,0,46,.7); ekor('#fff',1,45); }
  if(opt===10){ side([[a,.08],[c,.08],[c,.12],[a,.14]],BK,0,45); for(let i=5;i>=0;i--){ const x=a+i*.25; side([[x,.12],[x+.4,.11],[x+.2,.2-i*.004],[x-.03,.42-i*.045],[x-.03,.3-i*.03]],'#fff',1,46+i%2,.03-i*.004); side([[x-.03,.42-i*.045],[x-.03,.37-i*.04],[x+.05,.31-i*.033],[x+.05,.35-i*.036]],GD,0,49,.036-i*.004); } lip(1.95,2.24,.095,.035,BK,0,45); lip(2.2,2.258,.1,.022,GD,0,49); for(const q of[0,1,2]) plat([[1.78-q*.04,.13+q*.1],[2.02-q*.08,.13+q*.09],[1.8-q*.05,.25+q*.1]],q===2?GD:'#fff',q===2?0:1,47+q,.9+q*.015); ekor(BK,0,45); }
  return b.build(); }
// sayap tambahan: x,y = tapak sayap (hujung bumbung untuk hatchback, but untuk yang lain)
const wg=t=>{ const {R,roof}=dim(t); return {R,roof,x:roof?t.top[2][0]+.12:R+.28,y:roof?t.top[2][1]-.04:.85,w:roof?.7:.8}; };
const plate=(b,x,y,z,pts,c,m=0,p=42,k=.02)=>b.add(ext(pts.map(([a,q])=>[x+a,y+q]),z-k,z+k),c,m,p);
Object.assign(RARE_G,{
 sp9(b,t){ const {x,y,w,roof}=wg(t), h=roof?.17:.23; for(let i=0;i<3;i++){ const Y=y+.12+h*(i+.4); b.box(x-.02-i*.07,Y,0,.26-i*.03,.04,w*2,i===1?BK:'#fff',i===1?0:1,43+i,(X,q,Z)=>[X,q-(X-x)*.18,Z]); } for(const s of[-1,1]) plate(b,x,y,s*(w+.01),[[.14,.1],[-.2,.1],[-.36,h*3+.1],[.0,h*3+.1]],BK); for(const s of[-1,1]) b.box(x+.02,y+.08,s*w*.5,.09,.26,.05,GY,0,41); return b.build(); },
 sp10(b,t){ const {x,y,w,roof}=wg(t), h=roof?.42:.66; for(const s of[-1,1]){ plate(b,x,y,s*w*.48,[[.2,-.02],[.02,-.02],[-.16,h],[.02,h]],BK,0,41,.03); plate(b,x,y,s*w,[[.16,h-.16],[-.3,h-.12],[-.34,h+.2],[.1,h+.18]],'#fff',1); } b.box(x-.08,y+h+.02,0,.4,.05,w*2,'#fff',1,43,(X,q,Z)=>[X,q-(X-x)*.16,Z]); b.box(x-.26,y+h+.12,0,.05,.13,w*2-.06,BK,0,44); for(let i=-3;i<4;i++) b.box(x-.08,y+h-.05,i*w*.27,.3,.08,.02,GY,0,45); return b.build(); },
 sp11(b,t){ const r=t.top, i=2, x=r[i][0], y=r[i][1], w=.6; b.add(ext([[x+.3,y+.03],[x-.42,y+.05],[x-.46,y-.0],[x-.1,y-.03],[x+.3,y-.01]],-w,w),'#fff',1,43); for(const s of[-1,1]) plate(b,x,y,s*w,[[.2,.03],[-.44,.09],[-.46,-.12],[-.1,-.12]],BK); b.box(x-.44,y+.02,0,.03,.03,.5,'#ff3f4e',2,44); return b.build(); },
 sp12(b,t){ const {x,y,w}=wg(t); for(const s of[-1,1]){ b.box(x-.05,y+.12,s*w*.5,.3,.045,w,'#fff',1,43,(X,q,Z)=>[X-Math.abs(Z)*.22,q+Math.abs(Z)*.62-(X-x)*.14,Z]); b.box(x-.22,y+.17,s*w*.5,.03,.03,w,'#e2433f',0,44,(X,q,Z)=>[X-Math.abs(Z)*.22,q+Math.abs(Z)*.62,Z]); plate(b,x-w*.22,y+w*.62,s*w,[[.14,.02],[-.2,.0],[-.26,.28],[.0,.24]],BK); } b.box(x-.02,y+.05,0,.26,.16,.14,BK,0,41); return b.build(); },
 sp13(b,t){ const {R}=dim(t), z=.7; for(const s of[-1,1]){ plate(b,0,0,s*z,[[R+.85,.84],[R+.05,1.2],[R-.08,1.2],[R+.02,.8]],'#fff',1,42,.035); plate(b,0,0,s*z,[[R+.8,.865],[R+.05,1.215],[R-.09,1.215],[R-.09,1.235],[R+.05,1.24]],CH,0,43,.04); const c=new T.ConeGeometry(.05,.16,8); c.rotateZ(Math.PI/2); put(b,c,R-.1,1.0,s*z,'#ff3f4e',2,44); put(b,new T.CylinderGeometry(.06,.06,.05,10).rotateZ(Math.PI/2),R-.02,1.0,s*z,CH,0,45); } return b.build(); },
 sp14(b,t){ const {x,y,w,roof}=wg(t), h=roof?.36:.5, n=18, P=[]; for(let i=0;i<=n;i++){ const a=Math.PI*i/n; P.push([-Math.cos(a)*w,Math.pow(Math.sin(a),.55)*h]); } for(let i=0;i<n;i++){ const [z0,q0]=P[i],[z1,q1]=P[i+1], l=Math.hypot(z1-z0,q1-q0), g=new T.BoxGeometry(.34,.05,l+.02); g.rotateX(-Math.atan2(q1-q0,z1-z0)); put(b,g,x-.06,y+(q0+q1)/2,(z0+z1)/2,'#fff',1,43); const k=new T.BoxGeometry(.03,.055,l+.02); k.rotateX(-Math.atan2(q1-q0,z1-z0)); put(b,k,x-.24,y+(q0+q1)/2,(z0+z1)/2,'#ffb02e',2,44); } b.box(x-.05,y+.12,0,.24,.035,w*1.86,BK,0,45); return b.build(); },
 sp15(b,t){ const {x,y,w,roof}=wg(t), h=roof?.3:.36; for(const q of[.14,.14+h]) b.box(x-.06,y+q,0,.32,.045,w*2,q>.2?'#fff':BK,q>.2?1:0,q>.2?43:44); for(const s of[-1,1]) b.box(x-.06,y+.14+h/2,s*w,.34,h+.05,.045,'#fff',1,42); for(let i=-2;i<3;i++){ const g=new T.BoxGeometry(.03,.03,Math.hypot(h,w*.4)); g.rotateX((i%2?1:-1)*Math.atan2(h,w*.4)); put(b,g,x-.06,y+.14+h/2,i*w*.4,CH,0,45); } for(const s of[-1,1]) b.box(x+.02,y+.05,s*w*.45,.1,.18,.05,BK,0,41); return b.build(); },
 sp16(b,t){ const {x,y,roof}=wg(t), r=roof?.24:.3, Y=y+r+.1; for(const s of[-1,1]){ const z=s*(r+.09), a=new T.CylinderGeometry(r+.045,r+.045,.2,18,1,true); a.rotateZ(Math.PI/2); put(b,a,x-.02,Y,z,'#fff',1,42); const e=new T.TorusGeometry(r+.03,.035,6,18); e.rotateY(Math.PI/2); put(b,e,x-.12,Y,z,BK,0,43); const f=new T.TorusGeometry(r+.03,.035,6,18); f.rotateY(Math.PI/2); put(b,f,x+.08,Y,z,BK,0,43); for(let i=0;i<6;i++){ const g=new T.BoxGeometry(.03,r*.92,.09); g.rotateY(.5); g.translate(0,r*.48,0); g.rotateX(i*1.047); put(b,g,x-.02,Y,z,i%2?CH:'#8f98ad',0,44); } const c=new T.CylinderGeometry(.07,.07,.12,10); c.rotateZ(Math.PI/2); put(b,c,x-.04,Y,z,'#38f0ff',2,45); b.box(x,y+.05,z,.16,.16,.1,BK,0,41); } return b.build(); },
 sp17(b,t){ const {x,y,w,roof}=wg(t), h=roof?.3:.46, c1='#38f0ff', c2='#ff4fa3'; for(const s of[-1,1]) b.box(x+.02,y+h/2,s*w*.55,.05,h,.04,CH,0,41); b.box(x-.04,y+h+.02,0,.36,.03,w*2,'#1b5a78',3,43); for(const q of[.15,-.23]) b.box(x+q,y+h+.03,0,.03,.045,w*2,q>0?c2:c1,2,44); for(const s of[-1,1]) b.box(x-.04,y+h+.03,s*w,.4,.045,.03,s>0?c1:c2,2,45); return b.build(); },
 sp18(b,t){ const {x,y,w,roof}=wg(t), h=roof?.24:.4; b.box(x+.02,y+h*.45,0,.14,h,.1,BK,0,41); for(const s of[-1,1]){ const pts=[[0,.12],[w*.35,.16],[w*.75,.14],[w*1.2,-.02],[w*1.05,-.2],[w*.86,-.13],[w*.68,-.27],[w*.5,-.15],[w*.3,-.27],[w*.14,-.14],[0,-.2]], g=ext(pts,-.022,.022); g.rotateX(Math.PI/2); g.rotateY(Math.PI/2); g.scale(1,1,-s); if(s>0){ } const k=g.index?g.toNonIndexed():g; if(s>0){ const a=k.attributes.position, m=k.attributes.normal; for(let i=0;i<a.count;i+=3) for(const q of[a,m]){ const v=[q.getX(i+1),q.getY(i+1),q.getZ(i+1)]; q.setXYZ(i+1,q.getX(i+2),q.getY(i+2),q.getZ(i+2)); q.setXYZ(i+2,...v); } k.computeVertexNormals(); } b.add(k,BK,0,43,(X,q,Z)=>[x+X,y+h+q+Math.abs(Z)*.24,Z]); b.box(x+.02,y+h+.12,s*w*.6,.03,.04,w*1.0,'#8b5cff',2,44,(X,q,Z)=>[X+.09,q-.1+Math.abs(Z)*.24,Z]); } return b.build(); }
});
// ---- Kit khas: satu untuk setiap kereta. Bentuk badan diukur dari modelnya, jadi bibir, sisi dan fender ikut lengkung kereta itu sendiri
const UK={};
function ukur(key){ if(UK[key]) return UK[key]; const t=TYPES[key], P=carBody(key).attributes.position.array, N=28, f=Array(N).fill(-9), r=Array(N).fill(9), X=x=>Math.max(0,Math.min(99,Math.round((x+2.6)*19))), sd=Array(100).fill(.8);
  const titik=(x,y,z)=>{ const a=Math.abs(z), i=Math.min(N-1,Math.round(a/.04)); if(y>.17&&y<.47){ if(x>f[i]) f[i]=x; if(x<r[i]&&x>t.rear-.17) r[i]=x; } if(y>.14&&y<.72&&a<1.2){ const j=X(x); if(a>sd[j]) sd[j]=a; } };
  for(let i=0;i<P.length;i+=9){ const e=Math.max(Math.hypot(P[i]-P[i+3],P[i+1]-P[i+4],P[i+2]-P[i+5]),Math.hypot(P[i]-P[i+6],P[i+1]-P[i+7],P[i+2]-P[i+8]),Math.hypot(P[i+3]-P[i+6],P[i+4]-P[i+7],P[i+5]-P[i+8])), n=Math.min(70,Math.max(1,Math.ceil(e/.035))); for(let u=0;u<=n;u++) for(let v=0;v<=n-u;v++){ const a=u/n,b=v/n,c=1-a-b; titik(P[i]*a+P[i+3]*b+P[i+6]*c,P[i+1]*a+P[i+4]*b+P[i+7]*c,P[i+2]*a+P[i+5]*b+P[i+8]*c); } }
  // luar lebar badan: guna nilai tepi. Kemudian licinkan supaya bibir tak bergerigi
  const licin=(q,k)=>{ const m=20; for(let i=m;i<N;i++) q[i]=q[m-1]; for(let i=1;i<m;i++) if(Math.abs(q[i])>8.9) q[i]=q[i-1]; const med=q.map((_,i)=>{ const w=[-2,-1,0,1,2].map(d=>q[Math.min(N-1,Math.abs(i+d))]).sort((a,b)=>a-b); return w[2]; }); return med.map((_,i)=>[-2,-1,0,1,2].reduce((a,d)=>a+med[Math.min(N-1,Math.abs(i+d))],0)/5); };
  const F=licin(f), R=licin(r), ln=(q,z)=>{ const a=Math.min(N-1.001,Math.abs(z)/.04), i=a|0; return q[i]+(q[i+1]-q[i])*(a-i); }, mx=(a,c)=>{ let m=.82; for(let j=X(a);j<=X(c);j++) m=Math.max(m,sd[j]); return m; };
  return UK[key]={fx:z=>ln(F,z),rx:z=>ln(R,z),mx}; }
export const KH={chef:{n:'Kit Raja Dapur',fl:2,fr:2,sd:2,bk:1,c:'#ff7a1c'},amuk:{n:'Kit Raja Amuk',fl:2,fr:2,sd:2,bk:1,c:'#ff2436'},cengkerik:{n:'Kit Raja Lompat',fl:2,fr:2,sd:2,bk:1,c:'#ff5a2a'},kilas:{n:'Kit Raja Touge',fl:2,fr:2,sd:2,bk:1,c:'#e2333d'},kabus:{n:'Kit Raja Kabus',fl:2,fr:2,sd:2,bk:1,c:'#ff7a2a'},badai:{n:'Kit Raja Badai',fl:2,fr:2,sd:2,bk:1,c:'#3f8cff'},kapak:{n:'Kit Raja Kapak',fl:2,fr:2,sd:2,bk:1,c:'#b6ff3a'},semut:{n:'Kit Touge 660',fl:2,fr:2,sd:2,bk:1,c:'#e2433f'},cendera:{n:'Superkit Cenderawasih',fl:3,fr:1,sd:4,bk:1,c:'#f2c14e'}, tedung:{n:'Superkit Tedung',fl:5,fr:5,sd:4,bk:1,c:'#1c1b22'}, geroda:{n:'Superkit Geroda',fl:3,fr:2,sd:2,bk:1,c:'#e0ac34'}, lipan:{n:'Superkit Lipan',fl:1,fr:1,sd:5,bk:3,c:'#38e0ff',neon:1}, naga:{n:'Superkit Naga',fl:5,fr:5,sd:4,bk:1,c:'#d9a62e'},
 hatch:{n:'Kit Cilik Litar',fl:2,fr:5,sd:1,bk:1,c:'#e2433f'}, sedan:{n:'Kit Santai Sport',fl:1,fr:1,sd:5,bk:1,c:'#dfe3ea'}, wagon:{n:'Kit Angkut Pantas',fl:3,fr:3,sd:1,bk:2,c:'#38a0ff'},
 coupe:{n:'Kit Kilat Drift',fl:2,fr:5,sd:4,bk:5,c:'#ff4fa3'}, cili:{n:'Kit Cili Api',fl:3,fr:3,sd:2,bk:1,c:'#4be36c'}, pikap:{n:'Kit Kerbau Ladang',fl:4,fr:4,sd:3,bk:3,c:'#f2c14e'},
 van:{n:'Kit Kafe Bergerak',fl:1,fr:6,sd:5,bk:4,c:'#d9a066'}, belalang:{n:'Kit Lompat Tinggi',fl:5,fr:5,sd:2,bk:1,c:'#b8ff3c'}, rimba:{n:'Kit Rimba Dara',fl:4,fr:4,sd:3,bk:3,c:'#ff7a2c'},
 otai:{n:'Kit Otai Jalanan',fl:1,fr:3,sd:4,bk:4,c:'#dfe3ea'}, bara:{n:'Kit Bara Membara',fl:3,fr:3,sd:2,bk:5,c:'#ff7a2c'}, helang:{n:'Kit Sayap Helang',fl:2,fr:2,sd:4,bk:1,c:'#f2c14e'},
 volta:{n:'Kit Arus Aero',fl:5,fr:1,sd:2,bk:2,c:'#38f0ff',neon:1}, pelanduk:{n:'Kit Pelanduk Kampung',fl:1,fr:6,sd:5,bk:4,c:'#8b5a34'}, daulat:{n:'Kit Diraja',fl:1,fr:6,sd:5,bk:4,c:'#f2c14e'},
 kubik:{n:'Kit Kubu Besi',fl:4,fr:4,sd:3,bk:3,c:'#e2433f'}, mawar:{n:'Kit Duri Mawar',fl:1,fr:2,sd:4,bk:1,c:'#ff6db0'}, taring:{n:'Kit Belang Harimau',fl:3,fr:5,sd:4,bk:2,c:'#ff9a2a'},
 senja:{n:'Kit Senja Merah',fl:1,fr:1,sd:4,bk:5,c:'#e0662a'}, taufan:{n:'Kit Taufan Hutan',fl:2,fr:2,sd:2,bk:3,c:'#f2c14e'}, kapsul:{n:'Kit Pantai',fl:1,fr:6,sd:5,bk:4,c:'#ff8f70'},
 matahari:{n:'Superkit Matahari',fl:3,fr:1,sd:4,bk:1,c:'#ffb52e'}, gerhana:{n:'Superkit Gerhana',fl:3,fr:1,sd:4,bk:1,c:'#f2c14e'}, harimau:{n:'Superkit Harimau',fl:5,fr:2,sd:4,bk:1,c:'#ff8a1f'}, jebat:{n:'Kit Jebat',fl:3,fr:5,sd:4,bk:1,c:'#e8303a'}, panglima:{n:'Kit Panglima',fl:3,fr:5,sd:4,bk:2,c:'#f2b02e'}, kenanga:{n:'Kit Puteri Kenanga',fl:1,fr:2,sd:4,bk:1,c:'#f2c14e'}, seroja:{n:'Kit Auro Sport',fl:3,fr:5,sd:4,bk:2,c:'#dfe3ea'}, rancak:{n:'Kit Rancak Litar',fl:2,fr:5,sd:2,bk:2,c:'#e8303a'}, halilintar:{n:'Kit Ekor Panjang',fl:5,fr:2,sd:2,bk:2,c:'#38c8ff',neon:1}, comel:{n:'Kit Manja',fl:1,fr:1,sd:5,bk:4,c:'#ff9cc4'}, ketam:{n:'Kit Laluan Pasir',fl:3,fr:6,sd:2,bk:3,c:'#ffb36a'}, camar:{n:'Kit Angin Laut',fl:1,fr:1,sd:4,bk:5,c:'#38a0ff'}, pari:{n:'Kit Arus Dalam',fl:1,fr:2,sd:5,bk:3,c:'#5fe0e8'}, jerung:{n:'Kit Arus Deras',fl:5,fr:5,sd:4,bk:1,c:'#e8433f'}, ombak:{n:'Kit Ombak Besar',fl:2,fr:6,sd:5,bk:3,c:'#2fb5b8'}, gagak:{n:'Kit Bulu Gagak',fl:3,fr:5,sd:4,bk:1,c:'#8b6bff'}, jentayu:{n:'Kit Jentayu GT',fl:5,fr:2,sd:2,bk:1,c:'#f2c14e'}, benua:{n:'Kit Rentap',fl:3,fr:2,sd:4,bk:1,c:'#ff7a2c'}};
function kitKhas(b,t,key){ const q=KH[key]||{n:'',fl:1,fr:1,sd:1,bk:1,c:'#e2433f'}, U=ukur(key), R=t.rear, F=t.front, blk='#16151c', dk='#26252e', gry='#3b3a45', chr='#dfe3ea', c=q.c, cm=q.neon?2:0, cp=q.neon?74:46, S=[-1,1], a=t.ax[0]+.44, d=t.ax[1]-.44, L=d-a, mid=(a+d)/2, up=t.lift>.05?.05:0;
  // depan dan belakang mengikut lengkung bampar. o = jauh dari badan, naik = hujung menaik
  const jalur=(fn,arah,o0,o1,y0,y1,w,col,m,p,naik=0,w0=0)=>{ const n=24; for(let i=0;i<n;i++){ const z0=-w+2*w*i/n, z1=z0+2*w/n; if(Math.abs(z0+z1)/2<w0) continue; b.add(ext(arah>0?[[0,y0],[1,y0],[1,y1],[0,y1]]:[[0,y0],[1,y0],[1,y1],[0,y1]],z0,z1),col,m,p,(x,y,z)=>[arah>0?fn(z)+(x>.5?o1:o0):fn(z)-(x>.5?o0:o1),y+naik*Math.pow(Math.abs(z)/w,4),z]); } };
  const dpn=(...v)=>jalur(U.fx,1,...v), blk2=(...v)=>jalur(U.rx,-1,...v), Zs=U.mx(a,d), sisi=(pts,e,col,m,p,z0=.76)=>{ for(const s of S) b.add(ext(pts,s>0?z0:-Zs-e,s>0?Zs+e:-z0),col,m,p); }, fz=z=>U.fx(z);
  const papan=(z,pts,col,m,p,k=.014)=>{ for(const s of S) b.add(ext(pts.map(([x,y])=>[fz(z)+x,y]),s*z-k,s*z+k),col,m,p); };
  // ---- fender
  t.ax.forEach((ax,bi)=>{ const Z=U.mx(ax-.5,ax+.5), dalam=.7, luar=Z+(q.fl===4?.075:q.fl===3?.06:.045), busur=(r0,r1,z0,z1,col,m,p,a0=.1)=>{ const n=12,o=[],i2=[]; for(let i=0;i<=n;i++){ const g=-a0+(Math.PI+2*a0)*i/n; o.push([ax+Math.cos(g)*r1,WR+.02+Math.sin(g)*r1]); i2.push([ax+Math.cos(g)*r0,WR+.02+Math.sin(g)*r0]); } for(const s of S) b.add(ext([...o,...i2.slice().reverse()],s>0?z0:-z1,s>0?z1:-z0),col,m,p); };
    if(q.fl===1){ busur(.41,.52,dalam,luar,'#fff',1,47); busur(.41,.435,luar-.01,luar+.008,c,cm,cp,.05); }
    if(q.fl===2){ busur(.41,.55,dalam,luar,'#fff',1,47,.14); for(const s of S) for(let i=0;i<6;i++){ const g=.32+i*.5; b.box(ax+Math.cos(g)*.49,WR+.02+Math.sin(g)*.49,s*(luar+.006),.042,.042,.02,chr,0,48); } }
    if(q.fl===3){ const h=.41, arc=[]; for(let i=0;i<=10;i++){ const g=Math.PI*i/10; arc.push([ax+Math.cos(g)*h,WR+Math.sin(g)*h]); } for(const s of S) b.add(ext([[ax+.62,.24],[ax+.6,.62],[ax+.44,.835],[ax-.44,.835],[ax-.6,.62],[ax-.62,.24],[ax-.41,.24],...arc.slice().reverse(),[ax+.41,.24]],s>0?dalam:-luar,s>0?luar:-dalam),'#fff',1,47); for(const s of S) b.box(ax+(bi?-.52:.52),.5,s*(luar+.004),.05,.2,.012,blk,0,48); }
    if(q.fl===4){ busur(.41,.54,dalam,luar,dk,0,47,.2); for(const s of S) for(let i=0;i<5;i++){ const g=.3+i*.635; b.box(ax+Math.cos(g)*.48,WR+.02+Math.sin(g)*.48,s*(luar+.006),.05,.05,.02,c,0,48); } }
    if(q.fl===5){ busur(.41,.53,dalam,luar,'#fff',1,47,.16); for(const s of S) for(let i=0;i<3;i++) b.box(ax-.13+i*.13,.862-(i===1?0:.012),s*(luar-.1),.05,.035,.13,blk,0,48,(x,y,z)=>[x,y+(x-ax+.13-i*.13)*.4,z]); } });
  // ---- depan
  if(q.fr===1){ dpn(-.2,.1,.115,.155,.86,blk,0,45); dpn(-.1,.108,.155,.172,.84,c,cm,cp); papan(.86,[[-.3,.115],[.09,.115],[.03,.26],[-.3,.3]],blk,0,49); }
  if(q.fr===2){ dpn(-.2,.15,.09,.125,.9,blk,0,45); dpn(-.15,.07,.175,.205,.86,'#fff',1,46+1); for(const z of[-.62,-.3,.3,.62]) b.box(fz(z)+.05,.15,z,.05,.07,.03,chr,0,48); dpn(.142,.158,.095,.115,.88,c,cm,cp); papan(.89,[[-.34,.09],[.13,.09],[.05,.3],[-.34,.36]],blk,0,49); }
  if(q.fr===3){ dpn(-.2,.055,.12,.31,.84,'#fff',1,45); dpn(.0,.064,.165,.27,.4,blk,0,49); dpn(0,.07,.17,.265,.74,blk,0,50,0,.52); for(let i=-3;i<4;i++) b.box(fz(i*.1)+.07,.218,i*.1,.014,.095,.02,gry,0,51); dpn(-.2,.12,.1,.13,.87,blk,0,45); dpn(.108,.128,.102,.122,.85,c,cm,cp); }
  if(q.fr===4){ const x=fz(0)+.13, y=up; b.box(x,.36+y,0,.08,.16,1.5,dk,0,45); for(const s of S){ b.box(x-.08,.36+y,s*.78,.22,.14,.12,dk,0,45); b.box(x+.03,.62+y,s*.3,.05,.5,.05,gry,0,49); b.box(x+.045,.37+y,s*.55,.03,.09,.14,'#fff1b8',2,24); b.box(x+.06,.3+y,s*.32,.07,.05,.05,c,0,46); } b.box(x+.03,.86+y,0,.05,.05,.66,gry,0,49); b.box(x+.03,.62+y,0,.05,.05,1.1,gry,0,49); for(const s of S) b.box(x+.03,.62+y,s*.55,.05,.05,.05,gry,0,49); b.box(x+.045,.36+y,0,.05,.1,.34,c,0,46); const g=new T.CylinderGeometry(.045,.045,.26,10); g.rotateX(Math.PI/2); g.translate(x+.075,.36+y,0); b.add(g,chr,0,48); b.box(x-.1,.22+y,0,.3,.03,1.1,chr,0,52,(X,Y,Z)=>[X,Y+(X-x+.1)*.55,Z]); }
  if(q.fr===5){ dpn(-.2,.13,.1,.135,.9,blk,0,45); dpn(.118,.138,.105,.127,.88,c,cm,cp); for(const s of S) for(let i=0;i<2;i++) b.box(fz(.84)-.09-i*.05,.27+i*.13,s*.9,.26,.022,.2,blk,0,49,(x,y,z)=>[x,y-(x-fz(.84)+.09)*.38,z]); dpn(-.05,.03,.18,.29,.56,blk,0,50); for(const s of S) b.box(fz(.68)+.03,.24,s*.68,.05,.1,.14,'#ffd34d',2,24); }
  if(q.fr===6){ dpn(-.2,.06,.14,.29,.85,'#fff',1,45); dpn(-.1,.074,.262,.284,.83,c,cm,cp); dpn(-.1,.05,.105,.14,.84,blk,0,49); for(const s of S){ const g=new T.CylinderGeometry(.062,.062,.03,12); g.rotateZ(Math.PI/2); g.translate(fz(.6)+.07,.2,s*.6); b.add(g,chr,0,48); const h=new T.CylinderGeometry(.046,.046,.02,12); h.rotateZ(Math.PI/2); h.translate(fz(.6)+.09,.2,s*.6); b.add(h,'#fff1b8',2,24); } }
  // ---- sisi
  if(q.sd===1){ sisi([[a,.1],[d,.1],[d,.15],[a,.24]],.03,blk,0,45); sisi([[a,.24],[d,.15],[d,.172],[a,.262]],.036,c,cm,cp,.8); }
  if(q.sd===2){ sisi([[a,.09],[d,.09],[d,.14],[a+.55,.18],[a,.18]],.03,blk,0,45); sisi([[a-.02,.18],[a+.52,.18],[a+.4,.36],[a+.06,.5],[a-.02,.5]],.05,'#fff',1,47); sisi([[a+.5,.2],[a+.53,.2],[a+.42,.35],[a+.38,.35]],.03,'#07070a',0,48); sisi([[a+.02,.3],[a+.38,.29],[a+.36,.315],[a+.02,.325]],.058,c,cm,cp,.8); }
  if(q.sd===3){ for(const s of S){ const g=new T.CylinderGeometry(.05,.05,L+.02,10); g.rotateZ(Math.PI/2); g.translate(mid,.24+up,s*(Zs+.09)); b.add(g,gry,0,45); for(const k of[-.34,0,.34]) b.box(mid+L*k,.25+up,s*(Zs+.0),.05,.05,.2,gry,0,45); for(const k of[-.24,.24]) b.box(mid+L*k,.295+up,s*(Zs+.09),L*.32,.015,.085,c,0,46); } }
  if(q.sd===4){ sisi([[a,.09],[d,.09],[d,.13],[a,.16]],.03,blk,0,45); for(let i=0;i<4;i++){ const x=a+.0+i*L*.2; sisi([[x,.15],[x+L*.3,.125],[x+L*.2,.19],[x-.02,.36-i*.045]],.045-i*.006,i%2?blk:'#fff',i%2?0:1,47+i%2); } sisi([[a,.075],[d,.075],[d,.093],[a,.093]],.034,c,cm,cp,.8); }
  if(q.sd===5){ sisi([[a,.1],[d,.1],[d,.24],[a,.24]],.03,'#fff',1,45); sisi([[a+.02,.2],[d-.02,.2],[d-.02,.222],[a+.02,.222]],.038,c,cm,cp,.8); sisi([[a,.085],[d,.085],[d,.11],[a,.11]],.024,blk,0,49); }
  // ---- belakang
  if(q.bk===1){ blk2(-.12,.1,.13,.27,.84,blk,0,45); for(let i=-4;i<5;i++) b.box(U.rx(i*.17)-.09,.17,i*.17,.2,.15,.024,i%2?gry:blk,0,50); blk2(.0,.108,.27,.288,.8,c,cm,cp); }
  if(q.bk===2){ blk2(-.2,.09,.15,.33,.86,'#fff',1,45); blk2(0,.1,.12,.26,.52,blk,0,50); b.box(U.rx(0)-.11,.2,0,.02,.06,.16,'#ff2f3d',2,25); for(let i=-2;i<3;i++) if(i) b.box(U.rx(i*.2)-.11,.18,i*.2,.08,.12,.02,gry,0,51); blk2(0,.1,.315,.332,.84,c,cm,cp); }
  if(q.bk===3){ const x=U.rx(0)-.09,y=up; b.box(x,.36+y,0,.09,.16,1.56,dk,0,45); for(const s of S){ b.box(x+.09,.36+y,s*.8,.22,.14,.1,dk,0,45); b.box(x-.05,.36+y,s*.62,.03,.08,.16,'#ff2f3d',2,25); b.box(x-.06,.28+y,s*.38,.08,.05,.05,c,0,46); } b.box(x-.07,.27+y,0,.14,.05,.09,gry,0,49); b.add(new T.SphereGeometry(.045,8,6).translate(x-.13,.32+y,0),chr,0,48); }
  if(q.bk===4){ blk2(-.2,.06,.14,.28,.85,'#fff',1,45); blk2(-.1,.074,.25,.274,.83,c,cm,cp); blk2(-.1,.05,.105,.14,.84,blk,0,49); }
  if(q.bk===5){ const x=U.rx(0)-.07; b.box(x,.27,0,.05,.05,1.3,c,0,46); for(const s of S){ b.box(x+.07,.27,s*.63,.18,.05,.05,c,0,46); b.box(x+.03,.35,s*.36,.05,.18,.04,c,0,46); } b.box(x+.02,.35,0,.05,.16,.56,gry,0,49); for(let i=0;i<5;i++) b.box(x-.006,.29+i*.03,0,.012,.01,.54,chr,0,50); b.box(x-.05,.24,-.5,.1,.04,.05,'#ffd34d',0,51); blk2(-.1,.05,.1,.135,.84,blk,0,45); }
  tanda(b,key,{R,F,a,d,L,mid,Zs,fz,rx:U.rx,c,blk,gry,chr,S,sisi,up,t}); return b.build(); }
// tanda tangan kecil yang hanya ada pada kereta itu
function tanda(b,key,o){ const {R,F,a,d,L,mid,Zs,fz,rx,c,blk,gry,chr,S,sisi,up,t}=o, z=Zs+.012, tampal=(pts,col,m=0,p=60,e=0)=>{ for(const s of S) b.add(ext(pts,s>0?z-.03:-z-e,s>0?z+e:-z+.03),col,m,p); }, kon=(x,y,zz,r,h,rz,col,p=61)=>{ const g=new T.ConeGeometry(r,h,5); g.rotateZ(rz); g.translate(x,y,zz); b.add(g,col,0,p); };
  if(key==='hatch'||key==='sedan') tampal([[d-.06,.3],[d-.02,.3],[d-.22,.62],[d-.26,.62]],c); if(key==='hatch') tampal([[d-.16,.3],[d-.12,.3],[d-.32,.62],[d-.36,.62]],chr);
  if(key==='wagon') tampal([[a+.05,.4],[d-.1,.4],[d-.1,.43],[a+.05,.43]],c); if(key==='coupe') for(let i=0;i<3;i++) tampal([[a+.2+i*.14,.32],[a+.27+i*.14,.32],[a+.37+i*.14,.6],[a+.3+i*.14,.6]],i%2?chr:c,0,60+i);
  if(key==='cili') for(const s of S){ kon(fz(.0)+.1,.215,s*.18,.045,.2,-1.7,'#e2433f'); b.box(fz(0)+.03,.23,s*.18,.05,.05,.05,'#4be36c',0,62); }
  if(key==='pikap') for(const s of S) kon(fz(.3)+.24,.93+up,s*.42,.05,.34,-.35,'#f4e6c8'); if(key==='rimba') for(const s of S.slice(1)){ b.box(.86,1.12,s*.86,.07,.62,.07,blk,0,62); b.box(.89,1.45,s*.86,.16,.12,.09,blk,0,62); }
  if(key==='van') for(let i=0;i<3;i++) tampal([[a+.18+i*.2,.36],[a+.28+i*.2,.36],[a+.3+i*.2,.5],[a+.16+i*.2,.5]],i%2?'#f4efe2':'#6d4526',0,60+i);
  if(key==='belalang') tampal([[d-.02,.36],[d-.2,.66],[d-.5,.36],[d-.46,.34],[d-.2,.58],[d-.07,.34]],c); if(key==='otai') for(const s of S) for(let i=0;i<4;i++){ const g=new T.CylinderGeometry(.035,.035,.2,8); g.rotateZ(.7); g.translate(d-.1-i*.11,.36,s*(z+.02)); b.add(g,chr,0,62); }
  if(key==='bara') for(let i=0;i<4;i++) tampal([[d-.02-i*.13,.3],[d-.14-i*.13,.3],[d-.2-i*.13,.52-i*.04]],i%2?'#ffd34d':c,2,75); if(key==='helang') for(let i=0;i<4;i++) tampal([[d-.05-i*.06,.36+i*.055],[d-.5+i*.06,.42+i*.055],[d-.5+i*.06,.45+i*.055],[d-.05-i*.06,.39+i*.055]],i%2?chr:c,0,60+i);
  if(key==='volta') tampal([[d-.1,.5],[d-.34,.36],[d-.24,.36],[d-.4,.24],[d-.14,.4],[d-.24,.4]],c,2,74); if(key==='pelanduk') for(let i=0;i<4;i++) tampal([[a+.1+i*.24,.3],[a+.3+i*.24,.3],[a+.3+i*.24,.42],[a+.1+i*.24,.42]],i%2?'#8b5a34':'#a9713f',0,60+i%2);
  if(key==='daulat') for(const s of S){ for(let i=0;i<3;i++) kon(fz(0)+.05,.34+(i===1?.05:.03),(i-1)*.05,.025,i===1?.12:.08,0,c); break; } if(key==='kubik') for(const s of S){ b.box(mid+.02,.52,s*(z+.05),.3,.26,.11,'#c8322b',0,62); b.box(mid+.02,.52,s*(z+.11),.2,.03,.01,blk,0,63); b.box(mid+.02,.67,s*(z+.05),.1,.04,.05,blk,0,63); }
  if(key==='mawar') for(let i=0;i<5;i++) for(const s of S) kon(a+.1+i*L*.2,.29,s*(z+.01),.035,.13,.5,i%2?'#4be36c':c); if(key==='taring') for(let i=0;i<4;i++) tampal([[d-.05-i*.17,.62],[d-.13-i*.17,.62],[d-.2-i*.17,.4],[d-.1-i*.17,.28]],i%2?c:blk,0,60+i);
  if(key==='senja') ['#f2b02e','#e0662a','#8b2f4b'].forEach((k,i)=>b.box(rx(0)-.075,.215-i*.035,0,.02,.03,.9-i*.2,k,0,60+i)); if(key==='taufan') tampal([[a+.1,.3],[a+.35,.58],[a+.5,.42],[a+.68,.64],[a+.95,.3]],c);
  if(key==='kapsul') for(let i=0;i<3;i++) tampal([[a+.05,.3+i*.06],[d-.05,.3+i*.06],[d-.05,.34+i*.06],[a+.05,.34+i*.06]],['#ffd257','#ff8f70','#8fdcc8'][i],0,60+i); if(key==='halilintar') tampal([[d-.04,.6],[d-.4,.4],[d-.26,.4],[d-.62,.22],[d-.2,.44],[d-.34,.44]],c,2,74);
  if(key==='comel') for(let i=0;i<3;i++){ const x=a+.18+i*.24,y=.36; tampal([[x,y-.06],[x+.075,y+.02],[x+.06,y+.06],[x+.02,y+.06],[x,y+.035],[x-.02,y+.06],[x-.06,y+.06],[x-.075,y+.02]],i%2?'#fff3f8':c,0,60+i); }
  if(key==='benua') for(let i=0;i<3;i++) tampal([[d-.08-i*.13,.6],[d-.14-i*.13,.6],[d-.3-i*.13,.3],[d-.2-i*.13,.3]],i===1?chr:c,0,60+i);
  if(key==='gagak') for(let i=0;i<5;i++) tampal([[a-.02+i*.16,.24],[a+.2+i*.16,.24],[a-.06+i*.16,.6-i*.05]],i%2?'#2b2836':c,0,60+i); if(key==='jentayu') for(let i=0;i<3;i++) tampal([[a+.02+i*.1,.52],[a+.3+i*.12,.4],[a+.42+i*.12,.42],[a+.02+i*.1,.62-i*.02]],i===1?c:'#fff',i===1?0:1,60+i); }
// ---- sayap khas supercar (19 hingga 23): aerofoil melengkung sebenar, bukan papan rata
const aero=(b,x,y,z0,z1,c,col,m,id,f=(z)=>[0,0],n=14,k=1)=>{ const P=[[c*.5,0],[c*.3,.026*k],[-.1*c,.04*k],[-.5*c,.1*k],[-.5*c,.075*k],[-.1*c,.004],[c*.3,-.016*k]]; for(let i=0;i<n;i++){ const a=z0+(z1-z0)*i/n, d=z0+(z1-z0)*(i+1)/n; b.add(ext(P.map(([p,q])=>[x+p,y+q]),Math.min(a,d),Math.max(a,d)),col,m,id,(X,Y,Z)=>{ const o=f(Z); return [X+o[0],Y+o[1],Z]; }); } };
const kepak=(b,z,pts,col,m,id,k=.016,fn)=>b.add(ext(pts,z-k,z+k),col,m,id,fn);
const KB='#17161d', KG='#3b3d48', KM='#ff2f3d';
Object.assign(RARE_G,{
 // Leher Angsa: sayap litar lebar digantung dari atas, tengah melendut, plat hujung bertakuk
 sp19(b,t){ const R=t.rear, x=R+.16, y=.84, h=.5, w=.9, f=z=>[-.1*(z/w)**2,.07*(z/w)**2-.03]; aero(b,x-.08,y+h,-w,w,.36,'#fff',1,43,f); aero(b,x-.3,y+h+.1,-w,w,.13,KB,0,44,f,14,.8);
  for(const s of[-1,1]){ kepak(b,s*.34,[[x+.44,y-.06],[x+.24,y-.06],[x+.14,y+h*.72],[x+.08,y+h+.1],[x-.06,y+h+.13],[x-.14,y+h+.09],[x-.14,y+h+.02],[x-.02,y+h+.05],[x+.03,y+h-.02],[x+.02,y+h*.6]].slice(0,8).concat([[x+.02,y+h+.04],[x+.05,y+h*.62]]),KG,0,41,.022);
   kepak(b,s*w,[[x+.12,y+h-.02],[x-.1,y+h-.12],[x-.42,y+h-.05],[x-.5,y+h+.2],[x-.32,y+h+.22],[x-.26,y+h+.15],[x+.06,y+h+.11]],KB,0,42,.018); b.box(x-.45,y+h+.08,s*(w+.012),.035,.13,.03,KM,2,45,(X,Y,Z)=>[X-(Y-y-h)*.18,Y,Z]); } return b.build(); },
 // Hantu: dua bilah terpisah yang jatuh ke tengah, celah kosong dan sirip di garis tengah
 sp20(b,t){ const R=t.rear, x=R+.14, y=.84, h=.36, w=.92; for(const s of[-1,1]){ const f=z=>{ const u=Math.abs(z)/w; return [-.2*u,.1*u*u-.02]; }; aero(b,x-.02,y+h,s*.17,s*w,.34,'#fff',1,43,f,10); aero(b,x-.13,y+h-.1,s*.2,s*w,.2,KB,0,44,f,10,.8);
   kepak(b,s*.17,[[x+.36,y-.05],[x+.06,y-.05],[x-.2,y+h+.1],[x+.16,y+h+.01]],KG,0,41,.018); kepak(b,s*w,[[x-.02,y+h+.06],[x-.36,y+h+.02],[x-.54,y+h+.24],[x-.42,y+h+.25],[x-.14,y+h+.13]],KB,0,42,.018); b.box(x-.36,y+h+.155,s*.6,.02,.022,.56,KM,2,45,(X,Y,Z)=>{ const o=f(Z); return [X+o[0]+.17,Y+o[1]-.05,Z]; }); }
  return b.build(); },
 // Taring: bilah anak panah tajam ke belakang, hujung melengkung turun jadi taring
 sp21(b,t){ const R=t.rear, x=R+.3, y=.84, h=.4, w=.96, f=z=>{ const u=Math.abs(z)/w; return [-.36*u,.05*u-(u>.86?(u-.86)*1.2:0)]; }; aero(b,x-.04,y+h,-w,w,.38,'#fff',1,43,f,20); aero(b,x-.25,y+h+.1,-w*.84,w*.84,.12,KB,0,44,f,16,.8);
  for(const s of[-1,1]){ kepak(b,s*.3,[[x+.3,y-.05],[x+.02,y-.05],[x-.2,y+h+.06],[x-.02,y+h+.05]],KG,0,41,.02,(X,Y,Z)=>[X,Y,Z+s*(Y-y)*.25]); kepak(b,s*w,[[x-.2,y+h-.13],[x-.42,y+h-.07],[x-.68,y+h+.02],[x-.56,y+h-.16],[x-.4,y+h-.33]],KM,0,42,.02); } b.box(x-.1,y+h*.35,0,.03,.03,.62,KM,2,45); return b.build(); },
 // Jambatan: bilah penuh lebar yang turun menyatu ke dua fender, dengan sirip jerung di tengah
 sp22(b,t){ const R=t.rear, x=R+.1, y=.82, h=.34, w=.9, f=z=>{ const u=Math.abs(z)/w; return [-.1+.26*u**5,-(u**6)*h*1.02]; }; aero(b,x,y+h,-w,w,.36,'#fff',1,43,f,30); aero(b,x-.14,y+h*.42,-w*.93,w*.93,.24,KB,0,44,z=>[-.03,0],12,.8);
  const Y=Math.max(...t.top.map(p=>p[1])), a=t.top[2][0]+.5; kepak(b,0,[[a,Y-.05],[a-.3,Y+.07],[x-.12,y+h+.1],[x-.12,y-.03],[x+.4,y-.03]],KB,0,41,.02); b.box(x-.33,y+h+.052,0,.022,.024,1.2,KM,2,45,(X,Y2,Z)=>[X+f(Z)[0]+.12,Y2+f(Z)[1]+.03,Z]); return b.build(); },
 // Tiga Cakar: tiga bilah berlapis yang makin tinggi makin ke belakang, plat hujung bercakar
 sp23(b,t){ const R=t.rear, x=R+.3, y=.84, w=.92; for(let i=0;i<3;i++){ const W=w-i*.02, f=z=>{ const u=Math.abs(z)/w; return [-.08*u*u,.05*u*u]; }; aero(b,x-.06-i*.2,y+.17+i*.17,-W,W,.27-i*.02,i===1?KB:'#fff',i===1?0:1,43+i,f,12); }
  for(const s of[-1,1]){ for(let i=0;i<3;i++) kepak(b,s*(w+.004),[[x+.16-i*.2,y+.06+i*.17],[x-.1-i*.2,y+.08+i*.17],[x-.42-i*.2,y+.34+i*.17],[x-.2-i*.2,y+.27+i*.17],[x+.1-i*.2,y+.2+i*.17]],i===1?KM:KB,0,46+i,.02); kepak(b,s*.32,[[x+.26,y-.05],[x,y-.05],[x-.5,y+.52],[x-.38,y+.53]],KG,0,41,.02); } return b.build(); }
});
// ---- Gagak V8: kit, skirt dan sayap sendiri, semuanya ikut hidung bulat dan fender lebar dia
function alat(b,t,key){ const U=ukur(key), S=[-1,1], a=t.ax[0]+.46, d=t.ax[1]-.46, Zs=U.mx(a,d), fz=U.fx, rx=U.rx;
  const jalur=(peta,y0,y1,w,col,m,p,naik,w0)=>{ const n=26; for(let i=0;i<n;i++){ const z0=-w+2*w*i/n, z1=z0+2*w/n; if(Math.abs(z0+z1)/2<w0) continue; b.add(ext([[0,y0],[1,y0],[1,y1],[0,y1]],z0,z1),col,m,p,(x,y,z)=>[peta(x,z),y+naik*Math.pow(Math.abs(z)/w,4),z]); } };
  const o={U,S,a,d,L:d-a,mid:(a+d)/2,Zs,fz,rx,R:t.rear,F:t.front,at:dim(t).at,
   dpn:(o0,o1,y0,y1,w,col,m,p,naik=0,w0=0,tir=0)=>jalur((x,z)=>fz(z)+(x>.5?o1+tir*Math.max(0,1-Math.abs(z)/.55):o0),y0,y1,w,col,m,p,naik,w0),
   blk:(o0,o1,y0,y1,w,col,m,p,naik=0,w0=0)=>jalur((x,z)=>rx(z)-(x>.5?o0:o1),y0,y1,w,col,m,p,naik,w0),
   sisi:(pts,e,col,m,p,z0=.76)=>{ if(z0<0) z0=Zs+e-.03; for(const s of S) b.add(ext(pts,s>0?z0:-Zs-e,s>0?Zs+e:-z0),col,m,p); },
   papan:(z,pts,col,m,p,k=.014)=>{ for(const s of S) b.add(ext(pts.map(([x,y])=>[fz(z)+x,y]),s*z-k,s*z+k),col,m,p); },
   luar:ax=>U.mx(ax-.5,ax+.5),
   busur:(ax,r0,r1,e,col,m,p,a0=.1,dl=.7)=>{ const Z=o.luar(ax)+e, n=14, u=[], v=[]; for(let i=0;i<=n;i++){ const g=-a0+(Math.PI+2*a0)*i/n; u.push([ax+Math.cos(g)*r1,WR+.02+Math.sin(g)*r1]); v.push([ax+Math.cos(g)*r0,WR+.02+Math.sin(g)*r0]); } v.reverse(); for(const s of S) b.add(ext([...u,...v],s>0?(dl<0?Z-.03:dl):-Z,s>0?Z:-(dl<0?Z-.03:dl)),col,m,p); },
   baut:(ax,r1,e,n,col,p=48,k=.042)=>{ for(const s of S) for(let i=0;i<n;i++){ const g=.3+(Math.PI-.6)*i/(n-1); b.box(ax+Math.cos(g)*r1,WR+.02+Math.sin(g)*r1,s*(o.luar(ax)+e),k,k,.022,col,0,p); } },
   kotak:(ax,e,col,m,p)=>{ const h=.41, arc=[], Z=o.luar(ax)+e; for(let i=0;i<=10;i++){ const g=Math.PI*(1-i/10); arc.push([ax+Math.cos(g)*h,WR+Math.sin(g)*h]); } for(const s of S) b.add(ext([[ax+.62,.24],[ax+.6,.6],[ax+.43,.83],[ax-.43,.83],[ax-.6,.6],[ax-.62,.24],[ax-.41,.24],...arc,[ax+.41,.24]],s>0?.7:-Z,s>0?Z:-.7),col,m,p); },
   sirip:(n,j,y,h,pj,col,p=50)=>{ for(let i=0;i<n;i++){ const z=(i-(n-1)/2)*j; b.box(rx(z)-pj/2+.04,y,z,pj,h,.024,col,0,p); } },
   tampal:(pts,col,m,p,e=.012)=>{ for(const s of S) b.add(ext(pts,s>0?Zs-.03:-Zs-e,s>0?Zs+e:-Zs+.03),col,m,p); }}; return o; }
// bulu: bentuk sehelai bulu burung, dari pangkal ke hujung. Dipakai untuk kit, skirt dan sayap Gagak
const bulu=(x,y,l,h,c=0)=>[[x,y],[x+l*.5,y-h*.16],[x+l,y-h*.1],[x+l*.78,y+h*.3],[x+l*.3,y+h*.72+c],[x-l*.1,y+h+c],[x-l*.04,y+h*.4]];
const UG='#8b6bff', UT='#5b4aa6', MR='#e2433f';
function kitGagak(b,t,opt,noHood){ const A=alat(b,t,'gagak'), {S,a,d,L,mid,Zs,fz,rx,at,dpn,blk,sisi,papan,busur,baut,kotak,sirip,tampal}=A, bl='#121118', gr='#3b3a45', ch='#dfe3ea', [bk,dp]=t.ax;
  if(opt===1){ dpn(-.2,.085,.115,.15,.86,bl,0,45); dpn(0.05,.095,.15,.168,.85,MR,0,46); sisi([[a,.1],[d,.1],[d,.15],[a,.22]],.03,bl,0,45); sisi([[a,.22],[d,.15],[d,.17],[a,.242]],.036,MR,0,46,-1); blk(-.15,.05,.12,.17,.84,bl,0,45); sirip(5,.24,.18,.13,.18,bl); }
  if(opt===2){ for(const ax of t.ax){ busur(ax,.41,.56,.05,'#fff',1,47,.14); baut(ax,.495,.056,8,ch); } dpn(-.2,.1,.115,.155,.88,bl,0,45); sisi([[a,.09],[d,.09],[d,.17],[a,.25]],.07,bl,0,45); for(const s of S) for(let i=0;i<4;i++) b.box(a+.14+i*(L-.28)/3,.155,s*(Zs+.076),.04,.04,.02,ch,0,48); blk(-.2,.07,.12,.2,.86,bl,0,45); sirip(5,.24,.19,.14,.2,gr); }
  if(opt===3){ for(const ax of t.ax) busur(ax,.41,.53,.045,'#fff',1,47,.12); dpn(-.2,.17,.09,.122,.9,bl,0,45); dpn(0.16,.178,.094,.114,.88,MR,0,46); dpn(-.15,.07,.19,.215,.8,bl,0,49); for(const z of[-.6,-.24,.24,.6]) b.box(fz(z)+.05,.155,z,.05,.07,.03,ch,0,48); papan(.89,[[-.36,.09],[.14,.09],[.05,.27],[-.36,.36]],bl,0,49); for(const s of S) b.box(fz(.84)-.1,.42,s*.93,.24,.022,.16,bl,0,49,(x,y,z)=>[x,y-(x-fz(.84)+.1)*.4,z]);
    if(!noHood) for(const s of S) for(let i=0;i<3;i++){ const x=1.02+i*.13; b.box(x,at(x)+.012,s*.3,.07,.03,.3,i?bl:gr,0,60,(X,Y,Z)=>[X,Y-(X-x)*.35,Z]); }
    sisi([[a,.08],[d,.08],[d,.13],[a+.5,.17],[a,.17]],.05,bl,0,45); sisi([[a-.02,.17],[a+.46,.17],[a+.36,.34],[a+.05,.47],[a-.02,.47]],.05,'#fff',1,47); sisi([[a+.44,.19],[a+.47,.19],[a+.38,.33],[a+.34,.33]],.03,'#07070a',0,48); blk(-.15,.12,.12,.25,.86,bl,0,45); blk(0.083,.128,.25,.268,.84,MR,0,46); sirip(9,.17,.17,.16,.26,gr); b.box(rx(0)-.14,.2,0,.02,.07,.13,'#ff2f3d',2,25); }
  if(opt===4){ for(const ax of t.ax){ busur(ax,.41,.55,.06,bl,0,47,.16); baut(ax,.485,.066,7,'#ff8a1f'); } dpn(-.2,.12,.1,.13,.88,bl,0,45); dpn(-.02,.045,.17,.27,.5,'#07070a',0,50); for(const s of S) for(let i=0;i<2;i++) b.box(fz(.82)-.12-i*.04,.27+i*.12,s*.93,.25,.022,.18,bl,0,49,(x,y,z)=>[x,y-(x-fz(.82)+.12)*.42,z]); { const x=fz(.42)+.07; b.box(x,.2,.42,.14,.05,.045,'#ff8a1f',0,51); b.box(x+.07,.225,.42,.03,.1,.045,'#ff8a1f',0,51); } sisi([[a,.09],[d,.09],[d,.13],[a,.16]],.075,bl,0,45); sisi([[d-.05,.13],[d-.04,.3],[d-.2,.3],[d-.3,.14]],.08,bl,0,49,Zs+.05);
    { const x=rx(0)-.08; b.box(x,.29,0,.045,.045,1.34,'#ff8a1f',0,46); for(const s of S){ b.box(x+.1,.29,s*.65,.22,.045,.045,'#ff8a1f',0,46); b.box(x+.06,.2,s*.4,.14,.045,.045,'#ff8a1f',0,46); } b.box(x+.03,.2,0,.05,.13,.62,gr,0,49); for(let i=0;i<4;i++) b.box(x+.001,.155+i*.03,0,.012,.01,.6,ch,0,50); } }
  if(opt===5){ dpn(-.25,.065,.095,.27,.87,'#fff',1,45); dpn(0.032,.077,.245,.265,.86,ch,0,46); dpn(-.1,.072,.095,.118,.86,bl,0,49); dpn(-.02,.078,.145,.22,.34,bl,0,50); sisi([[a-.02,.085],[d+.02,.085],[d+.02,.25],[a-.02,.25]],.055,'#fff',1,45); sisi([[a,.222],[d,.222],[d,.24],[a,.24]],.063,ch,0,46,-1); for(const ax of t.ax) busur(ax,.4,.425,.01,ch,0,48,.02,-1); blk(-.25,.055,.095,.27,.87,'#fff',1,45); blk(0.022,.067,.245,.265,.86,ch,0,46); for(const s of S){ const g=new T.CylinderGeometry(.045,.045,.02,12); g.rotateZ(Math.PI/2); g.translate(fz(.62)+.075,.18,s*.62); b.add(g,'#fff6cf',2,24); } }
  if(opt===6){ for(const ax of t.ax){ busur(ax,.41,.53,.05,bl,0,47,.24); for(const s of S){ const Z=A.luar(ax); b.add(ext([[ax-.5,.06],[ax-.47,.06],[ax-.43,.36],[ax-.5,.36]],s>0?Z-.26:-Z-.045,s>0?Z+.045:-Z+.26),MR,0,46); } } dpn(-.2,.07,.16,.24,.84,bl,0,45); for(let i=0;i<9;i++){ const z=(i-4)*.13; b.box(fz(z)+.03,.15,z,.2,.022,.125,ch,0,52,(x,y,q)=>[x,y+(x-fz(z)-.03)*.55,q]); }
    for(const z of[-.36,-.12,.12,.36]){ const x=fz(z)+.07; b.box(x-.05,.42,z,.12,.05,.05,gr,0,49); const g=new T.CylinderGeometry(.095,.095,.08,14); g.rotateZ(Math.PI/2); g.translate(x+.03,.46,z); b.add(g,bl,0,50); const h=new T.CylinderGeometry(.075,.075,.02,14); h.rotateZ(Math.PI/2); h.translate(x+.075,.46,z); b.add(h,'#fff1b8',2,24); } sisi([[a,.1],[d,.1],[d,.2],[a,.2]],.06,bl,0,45); sisi([[a+.05,.14],[d-.05,.14],[d-.05,.16],[a+.05,.16]],.066,ch,0,48,-1); blk(-.2,.06,.13,.25,.86,bl,0,45); b.box(rx(-.5)-.1,.2,-.5,.1,.05,.05,MR,0,51); }
  if(opt===7){ const cy='#38f0ff', pk='#ff4fa3'; for(const ax of t.ax){ kotak(ax,.05,bl,0,47); for(const s of S) b.box(ax,.79,s*(A.luar(ax)+.054),.8,.024,.014,s>0?cy:pk,2,74); } dpn(-.2,.14,.1,.14,.9,bl,0,45); dpn(0.13,.15,.108,.13,.89,cy,2,75); dpn(-.02,.05,.18,.3,.55,bl,0,50); for(let i=-3;i<4;i++) b.box(fz(i*.14)+.055,.24,i*.14,.014,.08,.03,i%2?pk:cy,2,76); sisi([[a,.09],[d,.09],[d,.2],[a+.3,.26],[a,.3]],.05,bl,0,45); for(const s of S) b.box(mid,.135,s*(Zs+.056),L-.08,.022,.014,s>0?cy:pk,2,75); blk(-.15,.09,.12,.27,.86,bl,0,45); blk(0.053,.098,.25,.272,.84,pk,2,75); sirip(7,.2,.17,.14,.2,bl); }
  if(opt===8||opt===9){ const raja=opt===8, e1=raja?GD:UG, e2=raja?UT:'#fff', m2=raja?0:1; for(const ax of t.ax){ if(raja) busur(ax,.41,.55,.05,bl,0,47,.14); else kotak(ax,.045,'#fff',1,47); busur(ax,.405,.43,raja?.058:.052,e1,0,46,.05,-1); }
    // bibir berparuh: meruncing ke tengah
    dpn(-.2,.1,.1,.14,.89,bl,0,45,raja?.05:0,0,raja?.13:.06); dpn(0.067,.112,.14,.158,.88,e1,0,46,raja?.05:0,0,raja?.13:.06); if(raja) for(const s of S) for(let i=0;i<3;i++){ const z=s*(.34+i*.2), g=new T.ConeGeometry(.035,.19,5); g.rotateZ(-1.05); g.translate(fz(z)+.1,.215,z); b.add(g,GD,0,49); } else { dpn(-.02,.05,.19,.29,.6,bl,0,50); for(const s of S) b.box(fz(.72)+.03,.25,s*.72,.05,.08,.12,'#ffd34d',2,24); }
    // sisi: bulu berlapis mengalir dari roda depan ke pinggul
    sisi([[a,.085],[d,.085],[d,.13],[a,.15]],.045,bl,0,45); const n=raja?6:5; for(let i=0;i<n;i++){ const x=a+.0+(L-.42)*i/(n-1), h=raja?.42-i*.045:.34-i*.04; sisi(bulu(x,.15,.44,h),.075-i*.005,i%2?bl:e2,i%2?0:m2,60+i,.8); if(raja||i%2===0) sisi([[x-.044,.15+h*.86],[x-.044,.15+h],[x+.13,.15+h*.72],[x+.13,.15+h*.6]],.082-i*.005,e1,0,49,-1); }
    // belakang: kipas ekor
    blk(-.15,.08,.12,.24,.86,bl,0,45); blk(0.045,.09,.24,.258,.84,e1,0,46); for(let i=-4;i<5;i++) b.box(rx(i*.17)-.1,.17,i*.17,.22-Math.abs(i)*.014,.16,.028,i%2?bl:raja?GD2:UT,0,50+(i&1),(x,y,z)=>[x,y+Math.max(0,rx(0)-x)*.25,z+Math.max(0,rx(0)-x)*i*.12]);
    if(!noHood){ for(const s of S) for(let i=0;i<4;i++){ const x=.98+i*.13; b.box(x,at(x)+.014,s*(.2+i*.045),.2,.016,.045,i%2?bl:e1,0,62+i%2,(X,Y,Z)=>[X,Y+at(X)-at(x),Z+(X-x)*s*.3]); } }
    if(raja){ const x=1.42,y=at(1.42); b.box(x,y+.03,0,.12,.05,.16,GD,0,64); for(let i=-1;i<2;i++){ const g=new T.ConeGeometry(.028,i?.1:.15,5); g.translate(x,y+(i?.1:.125),i*.055); b.add(g,GD,0,65); } } }
  return b.build(); }
function skirtGagak(b,t,opt,kit){ const A=alat(b,t,'gagak'), {S,a,d,L,mid,Zs}=A, bl='#121118', gr='#3b3a45', ch='#dfe3ea', e=kit?.09:.035, si=(p,x,...q)=>A.sisi(p,e+x,...q), dpn=(...q)=>{ if(!kit) A.dpn(...q); }, blk=(...q)=>{ if(!kit) A.blk(...q); }, pp=(...q)=>{ if(!kit) A.papan(...q); }, ln=(y0,y1,h,x,c,m,p)=>si([[a,y0],[d,y1],[d,y1+h],[a,y0+h]],x,c,m,p,-1);
  if(opt===1){ si([[a,.1],[d,.1],[d,.145],[a+.5,.18],[a,.28]],0,'#fff',1,45); ln(.095,.095,.025,.006,ch,0,46); dpn(-.2,.09,.11,.15,.87,'#fff',1,45); dpn(0.055,.1,.104,.124,.86,ch,0,46); blk(-.15,.05,.12,.2,.86,'#fff',1,45); }
  if(opt===2){ si([[a,.085],[d,.085],[d,.12],[a,.14]],0,bl,0,45); for(let i=0;i<5;i++) si(bulu(a+(L-.4)*i/4,.13,.42,.26-i*.025),.03-i*.003,i%2?bl:'#fff',i%2?0:1,60+i,.8); dpn(-.2,.09,.105,.135,.87,bl,0,45); pp(.87,[[-.3,.13],[.02,.13],[-.1,.2],[-.32,.32]],'#fff',1,47); blk(-.15,.05,.12,.17,.86,bl,0,45); }
  if(opt===3){ const c='#26252e'; si([[a,.08],[d,.08],[d,.17],[a+.5,.21],[a,.32]],0,c,0,45); for(let i=0;i<9;i++){ const x=a+.06+i*(L-.18)/8; si([[x,.11],[x+.04,.11],[x+.07,.17],[x+.03,.17]],.005,gr,0,46+i%2,-1); } ln(.08,.08,.02,.006,MR,0,48); dpn(-.2,.13,.09,.122,.89,c,0,45); dpn(.12,.14,.092,.11,.88,MR,0,48); pp(.88,[[-.34,.09],[.1,.09],[.03,.23],[-.34,.32]],c,0,49); blk(-.15,.07,.11,.2,.87,c,0,45); }
  if(opt===4){ si([[a,.07],[d,.07],[d,.1],[a,.1]],.045,bl,0,45); si([[a,.17],[d,.145],[d,.19],[a+.4,.22],[a,.31]],0,'#fff',1,47); for(let i=0;i<4;i++){ const x=a+.16+i*(L-.3)/3; si([[x,.1],[x+.05,.1],[x,.17],[x-.05,.17]],-.01,ch,0,48); } dpn(-.2,.15,.08,.108,.88,bl,0,45); dpn(-.2,.08,.155,.19,.86,'#fff',1,47); if(!kit) for(const z of[-.6,-.22,.22,.6]) b.box(A.fz(z)+.055,.132,z,.05,.05,.03,ch,0,48); blk(-.15,.06,.12,.18,.86,bl,0,45); }
  if(opt===5){ si([[a,.09],[d,.09],[d,.13],[a,.15]],0,bl,0,45); for(let i=0;i<3;i++) si([[a+i*.2,.14],[a+.46+i*.19,.12],[a+.24+i*.17,.2],[a+.04+i*.14,.42-i*.07],[a+.03+i*.16,.24]],.03-i*.006,i===1?bl:UG,0,60+i,.8); dpn(-.2,.08,.1,.135,.87,bl,0,45); if(!kit) for(const s of S) for(let i=0;i<3;i++){ const z=s*(.4+i*.18),x=A.fz(z); b.add(ext([[x-.08,.1],[x+.1,.1],[x+.14,.23],[x+.03,.16],[x-.08,.16]],z-.028,z+.028),UG,0,49); } blk(-.15,.05,.12,.17,.86,bl,0,45); }
  if(opt===6){ si([[a,.08],[d,.08],[d,.12],[a,.15]],0,bl,0,45); si([[a-.02,.15],[a+.56,.14],[a+.44,.32],[a+.06,.45],[a-.02,.45]],.03,'#fff',1,47); si([[a+.53,.16],[a+.57,.16],[a+.46,.31],[a+.42,.31]],.012,'#07070a',0,48); for(let i=0;i<3;i++) si([[a+.06+i*.1,.24],[a+.1+i*.1,.24],[a+.08+i*.1,.33],[a+.04+i*.1,.33]],.036,i===1?MR:bl,0,49,-1); dpn(-.2,.1,.095,.13,.87,bl,0,45); if(!kit) for(const s of S) b.box(A.fz(.6)+.02,.2,s*.6,.1,.11,.26,bl,0,50); blk(-.15,.06,.12,.19,.86,bl,0,45); }
  if(opt===7){ si([[a,.09],[d,.09],[d,.16],[a+.5,.2],[a,.3]],0,bl,0,45); ln(.095,.095,.028,.006,'#ff4a2a',2,74); for(let i=0;i<4;i++){ const x=a+.1+i*.2; si([[x,.185-i*.008],[x+.14,.165-i*.008],[x+.14,.185-i*.008],[x,.21-i*.008]],.006,i%2?'#ffb02e':'#ff4a2a',2,75,-1); } dpn(-.2,.1,.1,.14,.88,bl,0,45); dpn(0.08,.112,.108,.13,.87,'#ff4a2a',2,74); blk(-.15,.06,.12,.19,.86,bl,0,45); blk(0.023,.068,.13,.15,.84,'#ff4a2a',2,74); }
  if(opt===8){ si([[a,.085],[d,.085],[d,.16],[a+.5,.2],[a,.32]],0,bl,0,45); si([[a,.295],[a+.5,.18],[d,.14],[d,.165],[a+.5,.207],[a,.325]],.006,GD,0,46,-1); dpn(-.2,.1,.1,.135,.88,bl,0,45); dpn(0.065,.11,.135,.156,.87,GD,0,46); pp(.88,[[-.32,.12],[.06,.12],[.0,.22],[-.32,.3]],GD,0,46); blk(-.15,.06,.12,.19,.86,bl,0,45); blk(0.023,.068,.19,.207,.84,GD,0,46); }
  if(opt===9){ si([[a,.09],[d,.09],[d,.19],[a,.23]],0,bl,0,45); ln(.1,.1,.026,.006,UG,2,74); ln(.205,.165,.02,.006,'#d9c9ff',2,75); dpn(-.2,.11,.1,.145,.88,bl,0,45); dpn(0.09,.122,.11,.134,.87,UG,2,74); blk(-.15,.07,.12,.2,.86,bl,0,45); blk(0.033,.078,.14,.16,.84,UG,2,74); }
  if(opt===10){ si([[a,.08],[d,.08],[d,.12],[a,.14]],.005,bl,0,45); for(let i=0;i<6;i++){ const x=a+(L-.42)*i/5, h=.4-i*.042; si(bulu(x,.13,.44,h),.036-i*.003,i%2?bl:UT,0,60+i,.8); si([[x-.044,.13+h*.84],[x-.044,.13+h],[x+.13,.13+h*.72],[x+.13,.13+h*.6]],.042-i*.003,GD,0,49,-1); } dpn(-.2,.1,.095,.13,.88,bl,0,45,.04,0,.08); dpn(0.065,.11,.13,.15,.87,GD,0,46,.04,0,.08); pp(.88,[[-.32,.13],[.03,.15],[-.12,.23],[-.34,.4]],UT,0,47); blk(-.15,.06,.12,.19,.86,bl,0,45); blk(0.023,.068,.19,.207,.84,GD,0,46); }
  return b.build(); }
// sayap Gagak: tapak tepat di atas but, di belakang cermin
function sayapGagak(b,t,opt){ const R=t.rear, x=R+.13, y=.86, w=.82, S=[-1,1], bl='#121118', gr='#3b3a45', ch='#dfe3ea';
  if(opt===3){ const h=.46; for(const s of S) b.add(ext([[x+.2,y-.03],[x+.1,y-.03],[x+.06,y+h*.7],[x-.02,y+h+.05],[x-.14,y+h+.02],[x-.15,y+h+.07],[x-.02,y+h+.11],[x+.12,y+h*.8]],s*.42-.02,s*.42+.02),gr,0,41); b.box(x-.12,y+h-.01,0,.32,.04,w*2.1,bl,0,43,(X,Y,Z)=>[X,Y-(X-x+.12)*.2,Z]); b.box(x-.28,y+h+.05,0,.03,.06,w*2.1,MR,0,44); for(const s of S) b.add(ext([[x+.08,y+h-.16],[x-.32,y+h-.12],[x-.34,y+h+.1],[x+.06,y+h+.06]],s*w*1.06-.014,s*w*1.06+.014),bl,0,42); return b.build(); }
  if(opt===6){ for(let i=-3;i<4;i++){ const z=i*.21, h=.24-Math.abs(i)*.025; b.add(ext([[x+.2,y+.0],[x-.1,y+h],[x-.2,y+h*.96],[x-.13,y-.04]],-.098,.098),i%2?UT:'#fff',i%2?0:1,41+(i&1),(X,Y,Z)=>[X,Y,Z+z]); } b.box(x-.13,y-.0,0,.04,.03,1.36,UG,2,44); return b.build(); }
  if(opt===8){ // sepasang sayap gagak terbuka
    for(const s of S){ for(let i=0;i<8;i++){ const g=.1+i*.19, l=[.66,.74,.78,.76,.7,.6,.48,.36][i]; for(const [k,c,p,w] of[[[[0,-.045],[l*.5,-.06],[l*.88,-.045],[l,.0],[l*.86,.045],[l*.4,.055],[0,.045]],i%2?'#2a2440':UT,42+i%2,.016],[[[l*.84,-.048],[l*.9,-.043],[l,.0],[l*.87,.045],[l*.82,.048]],GD,44,.022]]){ const q=ext(k,-w,w); q.rotateZ(g); q.rotateY(-Math.PI/2*s); q.translate(x+.06-i*.018,y+.08+i*.012,s*.3); b.add(q,c,0,p,(X,Y,Z)=>[X-(Y-y)*.45,Y,Z]); } } b.box(x+.03,y+.07,s*.3,.2,.16,.2,bl,0,41); }
    b.box(x,y+.03,0,.12,.06,.8,GD2,0,45); return b.build(); }
  if(opt===13){ b.add(ext([[x+.24,y+.03],[x-.02,y+.13],[x-.2,y+.23],[x-.24,y+.2],[x-.14,y+.02],[x-.12,y-.08]],-.84,.84),'#fff',1,41,(X,Y,Z)=>[X+Math.pow(Math.abs(Z)/.84,3)*.09,Y-Math.pow(Math.abs(Z)/.84,3)*.05*(Y>y+.05?1:0),Z]); b.box(x-.2,y+.13,0,.03,.03,1.3,'#ff2f3d',2,44); return b.build(); }
  if(opt===14){ const n=18, h=.3; for(let i=0;i<n;i++){ const f=q=>y+h*Math.min(1,(1-Math.abs(q))*4.2), q0=-1+2*i/n, q1=-1+2*(i+1)/n, z0=q0*.88, z1=q1*.88, k=(f(q1)-f(q0))/(z1-z0), zz=(z0+z1)/2; b.box(x-.06,(f(q0)+f(q1))/2,zz,.3,.05,z1-z0+.004,bl,0,43,(X,Y,Z)=>[X-(Y-y)*.25,Y+(Z-zz)*k-(X-x)*.15,Z]); } b.box(x-.28,y+h+.045,0,.025,.03,1.2,'#ff8a1f',0,44); return b.build(); }
  if(opt===15){ const h=.3; for(const [q,c,m] of[[.12,bl,0],[.12+h,'#fff',1]]) b.box(x-.06-(q>.2?.06:0),y+q,0,.28,.035,w*2,c,m,q>.2?43:44,(X,Y,Z)=>[X,Y-(X-x)*.17,Z]); for(const s of S){ b.add(ext([[x+.12,y+.04],[x-.2,y+.06],[x-.32,y+h+.2],[x+.02,y+h+.16]],s*w-.015,s*w+.015),bl,0,42); b.add(ext([[x+.12,y-.03],[x+.02,y-.03],[x-.06,y+h+.1],[x+.0,y+h+.1]],s*.36-.02,s*.36+.02),gr,0,41); } return b.build(); }
  if(opt===16){ const h=.4; b.add(ext([[x+.24,y-.03],[x-.02,y-.03],[x-.16,y+h],[x+.0,y+h]],-.035,.035),bl,0,41); for(const s of S) b.add(ext([[x+.1,y+h-.02],[x-.24,y+h+.03],[x-.26,y+h+.07],[x+.1,y+h+.03]],s>0?0:-w,s>0?w:0),'#fff',1,43,(X,Y,Z)=>[X-Math.abs(Z)*.2,Y-Math.abs(Z)*.14,Z]); for(const s of S) b.add(ext([[x-.05,y+h-.22],[x-.42,y+h-.16],[x-.44,y+h+.02],[x-.1,y+h-.04]],s*w-.014,s*w+.014),bl,0,42); b.box(x-.25,y+h+.075,0,.02,.02,w*2,MR,0,44,(X,Y,Z)=>[X-Math.abs(Z)*.2,Y-Math.abs(Z)*.14,Z]); return b.build(); }
  return null; }
// bonet Gagak: 8 hingga 15, mengikut lengkung bonet
function bonetGagak(b,t,opt){ const at=dim(t).at, S=[-1,1], x0=.93, x1=1.6, bl='#121118', gr='#3b3a45', ch='#dfe3ea';
  const kep=(a,c,h,lb,col,m,p,z=0,bw=-.03)=>{ const n=8, xs=Array.from({length:n+1},(_,i)=>a+(c-a)*i/n), H=typeof h==='function'?h:()=>h; b.add(ext([...xs.map(x=>[x,at(x)+H((x-a)/(c-a))]),...xs.slice().reverse().map(x=>[x,at(x)+bw])],-1,1),col,m,p,(x,y,q)=>[x,y,z+q*lb((x-a)/(c-a))]); }, dua=(f)=>S.forEach(f), sil=(x,y,z,r0,r1,h,col,m,p,n=10,ax='y')=>{ const g=new T.CylinderGeometry(r0,r1,h,n); if(ax==='x') g.rotateZ(Math.PI/2); if(ax==='z') g.rotateX(Math.PI/2); put(b,g,x,y,z,col,m,p); };
  if(opt===8){ kep(x0,x1,u=>.105*Math.pow(1-u,.55)+.012,u=>.34-.14*u,'#fff',1,61); b.box(x0-.005,at(x0)+.06,0,.03,.075,.56,'#07070a',0,62); for(let i=-3;i<4;i++) b.box(x0-.022,at(x0)+.06,i*.075,.01,.07,.012,MR,0,63); dua(s=>kep(x0+.12,x1-.12,.018,()=>.014,bl,0,64,s*.44)); }
  if(opt===9) dua(s=>{ for(let i=4;i>=0;i--){ const x=x0+.03+i*.11, w=.1; b.add(ext([[0,0],[.3,0],[.4,.05],[.3,.1],[.02,.085]],0,1),i%2?bl:UT,0,61+i%2,(X,Y,Z)=>{ const xx=x+X*.95, zz=s*(.09+i*.012+Y*(s>0?1:1)+X*.55); return [xx,at(Math.min(1.7,xx))+.012+(5-i)*.007+(s>0?1-Z:Z)*.02,zz]; }); } kep(x0+.0,x1+.02,.045,u=>.05-.035*u,GD,0,64); });
  if(opt===10) dua(s=>{ kep(1.0,1.5,u=>.05*Math.sin(Math.PI*Math.min(1,u*1.1))+.01,u=>.17-.05*u,'#fff',1,61,s*.27); kep(1.12,1.42,u=>.066,u=>.115-.03*u,'#07070a',0,62,s*.27); for(let i=0;i<3;i++) b.box(1.18+i*.08,at(1.18+i*.08)+.072,s*.27,.018,.012,.2,gr,0,63); });
  if(opt===11){ dua(s=>{ kep(x0,x1+.06,.014,()=>.085,'#f4efe2',0,61,s*.13); kep(x0,x1+.06,.013,()=>.012,MR,0,62,s*.25); for(const x of[1.02,1.5]){ sil(x,at(x)+.022,s*.52,.032,.036,.02,ch,0,63); b.box(x,at(x)+.036,s*.52,.05,.01,.012,MR,0,64); } }); }
  if(opt===12){ const x=1.2,y=at(x); b.box(x,y+.05,0,.46,.12,.36,gr,0,61); for(let i=0;i<4;i++) dua(s=>b.box(x-.16+i*.107,y+.06,s*.2,.05,.09,.05,ch,0,62)); b.box(x-.02,y+.18,0,.36,.15,.28,ch,0,63); for(let i=0;i<5;i++) b.box(x-.16+i*.07,y+.262,0,.02,.015,.27,gr,0,64); b.add(ext([[-.17,0],[.16,0],[.2,.05],[.2,.14],[-.17,.1]],-.15,.15).translate(x-.02,y+.265,0),GD,0,65); b.box(x+.185,y+.36,0,.012,.07,.25,'#07070a',0,66); dua(s=>b.box(x+.193,y+.36,s*.065,.01,.055,.1,MR,0,67)); sil(x+.24,y+.16,0,.07,.07,.05,bl,0,68,12,'x'); sil(x+.24,y+.04,0,.05,.05,.05,ch,0,69,12,'x'); b.box(x+.24,y+.1,.055,.03,.16,.014,bl,0,68); b.box(x+.24,y+.1,-.055,.03,.16,.014,bl,0,68); }
  if(opt===13){ kep(x0,x1+.04,.02,u=>.6-.38*u,'#201f28',0,61); for(let i=0;i<6;i++) kep(x0+.05+i*.1,x0+.08+i*.1,.024,()=>.5-i*.055,gr,0,62); dua(s=>{ for(let i=0;i<9;i++){ const u=i/9, x=x0+(x1+.04-x0)*u; b.box(x+.037,at(x+.037)+.02,s*(.6-.38*(u+.055)),.08,.018,.03,'#ff8a1f',0,63,(X,Y,Z)=>[X,Y,Z-s*(X-x-.037)*.53]); } }); }
  if(opt===14){ kep(1.0,1.46,.03,()=>.36,bl,0,61); kep(1.03,1.43,.036,()=>.32,'#0d1420',3,62); dua(s=>{ kep(1.07,1.39,.052,()=>.085,MR,0,63,s*.18); for(let i=0;i<4;i++) b.box(1.11+i*.08,at(1.11+i*.08)+.058,s*.18,.03,.012,.1,'#ff8a5c',2,64); }); kep(1.07,1.39,.05,()=>.05,ch,0,65); for(const x of[1.02,1.44]) dua(s=>b.box(x,at(x)+.036,s*.33,.03,.02,.03,ch,0,66)); }
  if(opt===15){ kep(x0,x1+.12,u=>.02+.07*Math.sin(Math.PI*Math.min(1,.25+u*.75)),u=>.15*(1-u)+.012,GD,0,61); kep(x0,x1+.02,.022,u=>.24*(1-u)+.03,bl,0,62); dua(s=>{ for(let i=0;i<3;i++) kep(1.0+i*.13,1.17+i*.13,.02,u=>.018+.03*(1-u),i===1?GD:UT,0,63+i,s*(.42-i*.055)); }); }
  return b.build(); }
Object.assign(RARE_G,{
 // Jerit: tong tunggal condong, hujung terbakar biru
 ex20(b,t){ const {R}=dim(t); pp(b,R-.04,.29,.5,.125,.46,CH,0,82,.16); pp(b,R-.2,.316,.5,.13,.06,'#4a63d8',0,84,.16); pp(b,R-.13,.305,.5,.129,.05,'#b04ad0',0,86,.16); b.box(R+.02,.4,.5,.1,.05,.05,BK,0,88); b.box(R+.0,.285,.63,.18,.07,.012,MR,0,89); return b.build(); },
 // Jerit kembar: dua laras setiap sisi, hujung dipotong serong
 ex21(b,t){ const {R}=dim(t); for(const s of[-1,1]) for(const [z,q,l] of[[.38,.085,.3],[.58,.085,.4]]){ const g=new T.CylinderGeometry(q,q,l,12); g.rotateZ(Math.PI/2); g.translate(R-.06,.27,s*z); b.add(g,'#8f98ad',0,82,(x,y,w)=>[x<R-.06?x-(y-.27)*.7:x,y,w]); const h=new T.CylinderGeometry(q*.74,q*.74,.02,12); h.rotateZ(Math.PI/2); h.translate(R-.07-l/2,.27,s*z); b.add(h,'#07070a',0,83,(x,y,w)=>[x-(y-.27)*.7,y,w]); pp(b,R-.0,.27,s*z,q+.006,.05,'#ff8a1f',0,84); } return b.build(); },
 // Jerit raja: corong besar emas di tengah dengan gelang panas menyala
 ex22(b,t){ const {R}=dim(t), k=(x,r0,r1,l,c,m,p)=>{ const g=new T.CylinderGeometry(r0,r1,l,16); g.rotateZ(Math.PI/2); put(b,g,x,.32,0,c,m,p); }; k(R-.02,.13,.13,.24,CH,0,82); k(R-.17,.13,.19,.12,GD,0,83); k(R-.235,.155,.155,.014,'#07070a',0,84); k(R-.243,.075,.075,.012,'#ff7a2c',2,85); for(const [x,c] of[[-.05,'#4a63d8'],[.0,'#b04ad0'],[.05,GD2]]) k(R+x,.137,.137,.03,c,0,86+(x*20|0)); for(const s of[-1,1]) b.box(R+.02,.32,s*.2,.12,.06,.2,BK,0,90); return b.build(); }
});
// ---- Superkit: badan, bonet dan bumbung khas untuk lima supercar. Semua ikut garisan badan sebenar (ukur), jadi tak tenggelam atau terapung
// c = warna aksen, m/p = bahan (2 = menyala), g = gaya hiasan superkit
const SK={matahari:{c:'#ffb52e',m:0,p:46,g:''},gerhana:{c:'#f2c14e',m:0,p:46,g:'ekor'},harimau:{c:'#ff8a1f',m:0,p:46,g:'cakar'},cendera:{c:'#f2c14e',m:0,p:46,g:'ekor'},tedung:{c:'#a4f53a',m:0,p:46,g:'taring'},geroda:{c:'#e0ac34',m:0,p:46,g:'sayap'},lipan:{c:'#38e0ff',m:2,p:74,g:'kaki'},naga:{c:'#f2b02e',m:0,p:46,g:'sisik'}};
function superBadan(b,t,key,opt){ const A=alat(b,t,key), {S,a,d,L,mid,Zs,fz,rx,R,F}=A, q=SK[key], bl='#15141b', gr='#3b3a45', ch='#dfe3ea', ax=t.ax, raja=opt===9;
  // bibir depan: bilah karbon, garis aksen, sokongan nipis
  const o=opt===1?.13:opt===2?.16:.22; A.dpn(-.25,o,.075,.105,.93,bl,0,45,.0,0,opt>2?.05:0); A.dpn(-.05,o-.012,.105,.122,.91,q.c,q.m,q.p,0,0,opt>2?.05:0); for(const z of[.3,.62]) for(const s of S) b.box(fz(z)+o*.45,.15,s*z,.035,.1,.024,ch,0,48);
  // plat hujung depan dan canard
  A.papan(.92,[[-.42,.08],[o-.01,.08],[o-.05,.2],[-.02,.33],[-.42,.38]],bl,0,49); for(let i=0;i<(opt===3||raja?2:1);i++) for(const s of S) b.box(fz(.86)-.1-i*.04,.3+i*.13,s*.95,.3,.022,.17,i?q.c:bl,i?q.m:0,i?q.p:50+i,(x,y,z)=>[x,y-(x-fz(.86)+.1)*.42,z+s*(x-fz(.86)+.1)*-.18]);
  // fender
  if(opt===2||raja) for(let i=0;i<2;i++){ A.busur(ax[i],.41,.555,.075,'#fff',1,47,.2); A.busur(ax[i],.41,.432,.085,q.c,q.m,q.p,.08,-1); for(const s of S) for(let k=0;k<3;k++) b.box(ax[i]-.14+k*.13,.93-Math.abs(k-1)*.012,s*(A.luar(ax[i])-.02),.045,.03,.14,bl,0,48,(x,y,z)=>[x,y+(x-ax[i]+.14-k*.13)*.4,z]); }
  if(opt===3) for(let i=0;i<2;i++){ A.busur(ax[i],.41,.5,.05,bl,0,47,.15); A.baut(ax[i],.455,.056,6,'#6d7280'); }
  // sisi: skirt bersayap, garis aksen, bilah tegak
  const e=opt===1?.06:.1; A.sisi([[a-.02,.07],[d+.02,.07],[d-.04,.125],[a-.02,.15]],e,bl,0,45); A.sisi([[a+.02,.15],[d-.05,.126],[d-.05,.142],[a+.02,.17]],e+.006,q.c,q.m,q.p,-1); A.sisi([[a-.02,.12],[a+.34,.12],[a+.1,.4],[a-.02,.46]],e*.75,bl,0,46);
  if(opt===3||raja) for(let i=0;i<4;i++) for(const s of S) b.add(ext([[0,0],[.13,0],[.07,.15],[-.03,.15]],-.012,.012).translate(a+.42+i*L*.17,.135,s*(Zs+e-.03)),i%2?gr:bl,0,50);
  // belakang: penyebar dan sirip
  const n=opt===1?5:opt===2?5:7, pj=opt===1?.2:opt===3||raja?.36:.26; A.blk(-.2,.03,.09,.125,.92,bl,0,45); A.blk(-.1,.045,.125,.142,.9,q.c,q.m,q.p); A.sirip(n,opt===1||opt===2?.27:.2,.16,.17,pj,gr,59); for(const s of S) b.add(ext([[R+.42,.09],[R-pj*.7,.09],[R-pj*.6,.34],[R+.1,.4],[R+.42,.34]],s*.9-.014,s*.9+.014),bl,0,51);
  if(!raja) return b.build();
  // superkit penuh: hiasan khas setiap kereta
  const W=Zs+.012;
  if(q.g==='cakar') for(const s of S){ for(let i=0;i<4;i++) b.add(ext([[0,0],[.05,.02],[-.16,.42],[-.24,.46]],-.01,.01).translate(a+.3+i*.17,.2+i*.012,s*(W+.05)),i%2?bl:q.c,0,60+i%2); }
  if(q.g==='ekor') for(const s of S) for(let i=0;i<3;i++) b.add(ext(bulu(a+.06+i*.13,.5-i*.07,.62-i*.1,.07),-.01,.01).translate(0,0,s*(W+.012-i*.002)),i===1?bl:q.c,0,60+i);
  if(q.g==='taring') for(const s of S){ for(let i=0;i<4;i++) b.add(ext([[0,0],[.12,0],[.02,.19-i*.02]],-.012,.012).translate(d-.2-i*.17,.17,s*(Zs+.09)),i%2?bl:q.c,0,60+i); b.add(ext([[-.05,.4],[.05,.4],[.02,.12]],-.016,.016).rotateY(Math.PI/2).translate(fz(.5)+.09,0,s*.5),'#f4efe2',0,64); }
  if(q.g==='sayap') for(const s of S) for(let i=0;i<4;i++) b.add(ext(bulu(a-.02+i*.17,.42+i*.02,.5,.1),-.012,.012).translate(0,0,s*(W+.02-i*.003)),i%2?bl:q.c,0,60+i%2);
  if(q.g==='kaki') for(const s of S){ for(let i=0;i<8;i++) b.add(ext([[0,0],[.045,0],[-.03,.16],[-.07,.16]],-.01,.01).translate(a+.14+i*(L-.2)/8,.18,s*(W+.05)),i%2?q.c:bl,i%2?2:0,i%2?74:60); A.busur(ax[0],.5,.52,.012,q.c,2,75,.05,-1); A.busur(ax[1],.5,.52,.012,q.c,2,75,.05,-1); }
  if(q.g==='sisik') for(const s of S) for(let r=0;r<3;r++) for(let i=0;i<7-r;i++) b.add(ext([[-.06,.05],[0,.075],[.06,.05],[0,-.05]],-.008,.008).translate(a+.14+i*.125+r*.06,.24+r*.085,s*(W+.012+r*.002)),(i+r)%2?bl:q.c,0,60+(i+r)%2);
  return b.build(); }
const naikKe=(L,x)=>{ for(let i=0;i<L.length-1;i++){ const [a,p]=L[i],[c,q]=L[i+1]; if(x<=c) return p+(q-p)*Math.max(0,(x-a)/(c-a)); } return L[L.length-1][1]; };
function superBonet(b,t,key,opt){ const {at,cowl,F}=dim(t), q=SK[key], S=[-1,1], bl='#15141b', gr='#3b3a45', x0=cowl+.1, x1=Math.min(F-.5,cowl+.62), Lb=x1-x0;
  const kep=(a,c,h,lb,col,m,p,z=0)=>{ const n=8, xs=Array.from({length:n+1},(_,i)=>a+(c-a)*i/n); b.add(ext([...xs.map(x=>[x,at(x)+h((x-a)/(c-a))]),...xs.slice().reverse().map(x=>[x,at(x)-.05])],-1,1),col,m,p,(x,y,w)=>[x,y,z+w*lb((x-a)/(c-a))]); };
  if(opt===1){ kep(x0,x1,()=>.03,u=>.34-.08*u,'#fff',1,60); kep(x0+Lb*.25,x1-.02,()=>.038,u=>.27-.06*u,'#07070a',0,61); for(let i=0;i<3;i++) b.box(x0+Lb*(.42+i*.2),at(x0+Lb*(.42+i*.2))+.045,0,.03,.03,.46-.05*i,gr,0,62,(x,y,z)=>[x,y-(x-x0-Lb*(.42+i*.2))*.6,z]); kep(x0+Lb*.12,x0+Lb*.2,()=>.05,()=>.3,q.c,q.m,q.p); }
  if(opt===2) for(const s of S){ kep(x0,x1,()=>.032,u=>.13-.04*u,'#fff',1,60,s*.4); kep(x0+.05,x1-.04,()=>.04,u=>.1-.035*u,'#07070a',0,61,s*.4); for(let i=0;i<4;i++){ const x=x0+.09+i*(Lb-.16)/4; b.box(x,at(x)+.05,s*.4,.03,.035,.17-.012*i,i===3?q.c:gr,i===3?q.m:0,i===3?q.p:62,(X,Y,Z)=>[X,Y-(X-x)*.8,Z]); } }
  if(opt===3){ kep(x0,x1+.05,()=>.022,u=>.62-.2*u,bl,0,60); for(let i=0;i<5;i++){ const x=x0+.04+i*Lb/5; kep(x,x+.03,()=>.027,()=>.56-.035*i,'#26252e',0,61); } kep(x0,x1+.05,()=>.032,()=>.022,q.c,q.m,q.p); for(const s of S) for(const x of[x0+.05,x1-.02]) b.box(x,at(x)+.035,s*(x<x0+.1?.52:.38),.05,.018,.05,'#dfe3ea',0,63); }
  if(opt===4){ kep(x0-.04,x1+.06,u=>.085*Math.sin(Math.PI*Math.min(1,.18+u*.82))+.02,u=>.2-.13*u,'#fff',1,60); kep(x0-.02,x1+.04,u=>.1*Math.sin(Math.PI*Math.min(1,.18+u*.82))+.024,u=>.035-.015*u,q.c,q.m,q.p); for(const s of S){ b.box(x0-.03,at(x0)+.055,s*.1,.03,.05,.12,'#07070a',0,62); for(let i=0;i<3;i++) b.add(ext([[0,0],[.26,.0],[.32,.02],[.05,.055]],-.012,.012).translate(x0+.02+i*.1,at(x0+.1+i*.1)+.012,s*(.28+i*.07)),i===1?q.c:bl,i===1?q.m:0,i===1?q.p:63+i); } }
  return b.build(); }
function superBumbung(b,t,key,opt){ let xa; const r=t.top.slice(1,-1), q=SK[key], S=[-1,1], bl='#15141b', gr='#3b3a45', xb=r[r.length-1][0], Y=Math.max(...r.map(p=>p[1])), ip=r.findIndex(p=>p[1]===Y), h=x=>naikKe(t.top,x); xa=r[Math.max(0,ip-1)][0];
  const lap=(a,c,o,lb,col,m,p,z=0,bw=.03)=>{ const n=10, xs=Array.from({length:n+1},(_,i)=>a+(c-a)*i/n); b.add(ext([...xs.map(x=>[x,h(x)+(typeof o==='function'?o((x-a)/(c-a)):o)]),...xs.slice().reverse().map(x=>[x,h(x)-bw])],-1,1),col,m,p,(x,y,w)=>[x,y,z+w*(typeof lb==='function'?lb((x-a)/(c-a)):lb)]); };
  if(opt===1){ lap(xa,xb,.03,.5,bl,0,70); for(let i=0;i<5;i++){ const x=xa+.06+i*(xb-xa-.1)/5; lap(x,x+.03,.036,.46,'#26252e',0,71); } for(const s of S) lap(xa,xb,.045,.018,q.c,q.m,q.p,s*.5); }
  if(opt===2){ const a=xa-.5; lap(a,xb-.02,u=>.02+.16*Math.pow(Math.max(0,u),1.4),u=>.1+.09*u,'#fff',1,70); b.box(xb-.015,h(xb-.02)+.1,0,.03,.12,.3,'#07070a',0,71); b.box(xb+.004,h(xb-.02)+.1,0,.012,.12,.02,gr,0,72); lap(a+.1,xb-.05,u=>.05+.145*Math.pow(Math.max(0,u),1.4),.022,q.c,q.m,q.p); for(const s of S) b.box(xb-.01,h(xb-.02)+.1,s*.16,.05,.15,.022,q.c,q.m,q.p); }
  if(opt===3){ const e=t.rear+.16, n=12, xs=Array.from({length:n+1},(_,i)=>e+(xb-.25-e)*i/n), top=x=>{ const u=(x-e)/(xb-.25-e); return h(Math.max(t.top[0][0],x))+(u<.12?.3*u/.12*.4+.18:.3*(1-u)+.03); }; b.add(ext([...xs.map(x=>[x,top(x)]),...xs.slice().reverse().map(x=>[x,Math.min(h(Math.max(t.top[0][0],x)),(t.deck.at(-1)[1]))-.06])],-.016,.016),bl,0,70); b.add(ext([...xs.map(x=>[x,top(x)+.018]),...xs.slice().reverse().map(x=>[x,top(x)-.004])],-.02,.02),q.c,q.m,q.p); b.box(e+.02,top(e+.02)-.06,0,.03,.09,.05,'#ff2f3d',2,24); lap(xb-.45,xb-.05,.022,u=>.05-.03*u,bl,0,71); }
  if(opt===4){ if(key==='naga'||key==='geroda') xa+=.34; lap(xa+.02,xb-.02,.03,.5,q.c,q.m,q.p); lap(xa+.05,xb-.05,.038,.45,'#0d1622',3,71); for(const s of S) lap(xa+.02,xb-.02,.05,.03,'#fff',1,70); b.box((xa+xb)/2,h((xa+xb)/2)+.045,0,.03,.022,.9,bl,0,72); }
  return b.build(); }
// nombor lama (bahagian biasa) pada supercar ditukar kepada yang paling hampir, supaya kereta yang dah siap tak berubah kosong
export const superNo=(slot,i)=>!i?0:slot==='kit'?(i<4||i===9?i:9):slot==='bn'||slot==='rf'?(i-1)%4+1:i;
const SPG=[3,6,8,13,14,15,16];
export const KHUSUS={chef:{kit:['Asal','Bibir jalan','Bahu lebar','Litar V1','Pasukan dapur','Licin padat','Rali bukit','Neon malam','Api besar'],sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon merah','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],sp:{3:'Ekor itik',4:'Spoiler padat',6:'Sirip berkembar',13:'Sayap litar',14:'Leher angsa',15:'Dua tingkat'}},amuk:{kit:['Asal','Bibir jalan','Bahu roket','Litar Amuk','Pasukan drift','Licin padat','Rali bukit','Neon malam','Naga Amuk'],sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon merah','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],sp:{3:'Ekor itik',4:'Spoiler padat',6:'Sirip berkembar',13:'Sayap litar',14:'Leher angsa',15:'Dua tingkat'}},cengkerik:{kit:['Asal','Bibir jalan','Bahu lebar','Litar kota','Drift kampung','Licin padat','Rali lumpur','Neon malam','Naga Cengkerik'],sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon jingga','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],sp:{3:'Sayap bumbung',4:'Spoiler padat',6:'Sirip berkembar',13:'Sayap litar',14:'Leher angsa',15:'Dua tingkat'},bn:['Asal','Corong kuasa','Karbon pin','Kisi tengah','Turbo terbuka','Dua corong','Kisi penuh','Bonet berapi']},kilas:{kit:['Asal','Bibir jalan','Bahu roket','Litar Resah','Pasukan drift','Licin putih','Rali bukit','Neon malam','Naga Resah'],
  sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon jingga','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],
  sp:{3:'Sayap drift',4:'Ekor itik Resah',6:'Sirip berkembar',13:'Sayap jalanan',14:'Leher angsa merah',15:'Dua tingkat touge'},bn:['Asal','Corong kuasa','Karbon pin','Kisi tengah','Turbo terbuka','Dua corong','Kisi penuh','Bonet berapi'],rf:{2:'Corong bumbung',5:'Sirip angin'}},badai:{kit:['Asal','Bibir VIP','Bahu besar','Litar Badai','Drift jalanan','Licin bos','Rali ribut','Neon Badai','Naga Badai'],sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon jingga','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],sp:{3:'Sayap drift',4:'Ekor itik',6:'Sirip berkembar',13:'Sayap jalanan',14:'Leher angsa',15:'Dua tingkat'},bn:['Asal','Corong kuasa','Karbon pin','Kisi tengah','Turbo terbuka','Dua corong','Kisi penuh','Bonet berapi']},kapak:{kit:['Asal','Bibir tajam','Bahu kapak','Litar Z','Drift liar','Licin panjang','Rali rimba','Neon asid','Naga Kapak'],sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon jingga','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],sp:{3:'Sayap drift',4:'Ekor itik',6:'Sirip berkembar',13:'Sayap jalanan',14:'Leher angsa',15:'Dua tingkat'},bn:['Asal','Corong kuasa','Karbon pin','Kisi tengah','Turbo terbuka','Dua corong','Kisi penuh','Bonet berapi']},kabus:{kit:['Asal','Bibir kampung','Bahu paku','Litar 83','Drift gunung','Licin retro','Rali kabus','Neon pagi','Naga Kabus'],sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon jingga','Krom','Gigi jerung','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],sp:{3:'Sayap gunung',4:'Ekor itik 83',6:'Sirip berkembar',13:'Sayap jalanan',14:'Leher angsa',15:'Dua tingkat'},bn:['Asal','Corong kuasa','Karbon pin','Kisi tengah','Turbo terbuka','Dua corong','Kisi penuh','Bonet berapi']},semut:{kit:['Asal','Bibir kampung','Bahu lebar','Litar 660','Drift Semut','Diraja putih','Kebun lasak','Lori hias','Semut Raja'],
  sk:['Tiada','Papan putih','Papan bersirip','Papan karbon','Dua tingkat','Bilah tirus','Petak retro','Corong sisi','Neon jingga','Krom','Gigi semut','Bilah aero','Ombak emas','Ekzos sisi','Tangga besi','Anak panah'],
  sp:{3:'Sayap litar bak',4:'Ekor bak',6:'Sirip kabin',11:'Bibir kabin',14:'Palang bersayap',15:'Dua tingkat bak'},
  rf:{2:'Rak barang',4:'Kotak ais',5:'Visor cermin',6:'Corong pasar malam'},
  bn:['Bak kosong','Jerami','Kayu balak','Tayar lama','Gerai burger','Kebun bunga','Sofa lepak','Enjin jet','Peti sayur','Durian','Tong gas','Kotak barang','Motosikal','Kanopi kanvas','Pembesar suara','Akuarium']},gagak:{kit:['Asal','Bibir malam','Bahu besi','Trek Gagak','Drift Gagak','Tuan besar','Rali Gagak','Siber Gagak','Raja Gagak'],
  sk:['Tiada','Bilah perak','Bulu tirus','Karbon litar','Dua tingkat','Cakar ungu','Corong V8','Bara merah','Garis emas','Neon ungu','Sayap Gagak'],
  sp:{3:'Leher angsa',6:'Ekor bulu',8:'Sayap Gagak emas',13:'Ekor itik V8',14:'Jambatan karbon',15:'Dua tingkat tirus',16:'Paruh Gagak'}}};
const SKN={matahari:['Tulang Suria','Matahari'],gerhana:['Tulang Gerhana','Gerhana'],harimau:['Tulang Cakar','Harimau'],cendera:['Tulang Ekor','Ekor'],tedung:['Tulang Bisa','Tedung'],geroda:['Paruh Geroda','Geroda'],lipan:['Arus Lipan','Lipan'],naga:['Tulang Naga','Naga']}; for(const k in SKN) KHUSUS[k]={kit:['Asal','Superkit Aero','Superkit Lebar','Superkit Litar'],bn:['Asal','Salur S','Dua lubang','Karbon penuh',SKN[k][0]],rf:['Asal','Karbon','Corong bumbung','Sirip tengah','Kaca panorama']}; KHUSUS.matahari.sp={14:'Gerbang Suria'};
// ---- bodykit yang mengikut badan: setiap bahagian diukur daripada lengkung kereta itu sendiri (alat/ukur), bukan kotak lurus
function kitIkut(b,t,key,opt){ const A=alat(b,t,key), {S,a,d,L,mid,Zs,fz,rx}=A, bl='#16151c', gr='#3b3a45', ch='#dfe3ea', rd='#d8302f', cy='#38f0ff', pk='#ff4fa3', ax=t.ax, up=Math.max(0,t.lift||0)*.4;
  // fender bulat: tiga lapis yang makin masuk ke badan, jadi bahunya melengkung
  const bahu=(x,e,r,col,m,p,a0=.12)=>{ A.busur(x,.405,r-.075,e,col,m,p,a0); A.busur(x,r-.08,r-.035,e-.012,col,m,p,a0); A.busur(x,r-.04,r,e-.036,col,m,p,a0); };
  // skirt: atas masuk ke badan, bawah keluar sedikit, hujung menirus
  const skirt=(y0,y1,e,col,m,p,ekor=.08)=>{ A.sisi([[a-.02,y0],[d+.02,y0],[d-.02,y0+(y1-y0)*.55],[a-.02,y0+(y1-y0)*.8]],e,col,m,p); A.sisi([[a-.02,y0+.03],[d-.03,y0+.03],[d-.08,y1],[a-.02,y1+ekor]],e*.55,col,m,p); };
  const garis=(y,e,col,m,p,h=.018)=>A.sisi([[a+.01,y],[d-.02,y],[d-.03,y+h],[a+.01,y+h]],e,col,m,p,-1);
  const canard=(n,col=bl,z=.86,m=0,p=49)=>{ for(let i=0;i<n;i++) for(const s of S) b.box(fz(z)-.1-i*.035,.29+i*.12,s*(z+.05),.26,.02,.17,col,m,p+i,(x,y,q)=>[x,y-(x-fz(z)+.1)*.4,q+s*(x-fz(z)+.1)*-.16]); };
  if(opt===1){ A.dpn(-.2,.09,.09,.13,.88,bl,0,45,.02); A.dpn(-.05,.098,.13,.147,.86,rd,0,46,.02); skirt(.1,.18,.04,bl,0,45); garis(.165,.046,rd,0,46); A.blk(-.2,.03,.1,.16,.86,bl,0,45); A.sirip(5,.23,.18,.13,.13,bl,45); }
  if(opt===2){ for(const x of ax){ bahu(x,.075,.54,'#fff',1,47); A.baut(x,.445,.082,5,ch); } A.dpn(-.2,.11,.09,.13,.92,bl,0,45,.03); A.dpn(-.05,.118,.13,.147,.9,rd,0,46,.03); skirt(.09,.2,.075,bl,0,45); garis(.18,.081,rd,0,46); A.blk(-.2,.05,.1,.17,.9,bl,0,45); A.sirip(5,.25,.19,.14,.15,bl,45); }
  if(opt===3){ // litar: bibir berkarbon, corong depan, fender berbilah, penyebar panjang
    A.dpn(-.25,.16,.08,.112,.95,bl,0,45,.05,0,.03); A.dpn(-.05,.15,.112,.13,.93,rd,0,46,.05,0,.03); A.dpn(-.05,.028,.2,.34,.5,bl,0,47); for(let i=-3;i<4;i++) b.box(fz(i*.12)+.035,.27,i*.12,.014,.13,.02,gr,0,48); for(const z of[.34,.66]) for(const s of S) b.box(fz(z)+.07,.15,s*z,.03,.09,.022,ch,0,52); A.papan(.93,[[-.4,.08],[.13,.08],[.09,.2],[-.02,.32],[-.4,.36]],bl,0,45); canard(2);
    for(const x of ax){ bahu(x,.085,.55,'#fff',1,55); for(let i=0;i<3;i++) for(const s of S){ const g=1.27+i*.3; b.box(x+Math.cos(g)*.5,WR+.02+Math.sin(g)*.5,s*(A.luar(x)+.015),.045,.045,.1,bl,0,56); } }
    skirt(.08,.19,.1,bl,0,45,.1); garis(.17,.106,rd,0,46); A.sisi([[a-.02,.12],[a+.3,.12],[a+.1,.34],[a-.02,.42]],.08,bl,0,57); A.blk(-.2,.06,.09,.15,.92,bl,0,45); A.sirip(7,.21,.2,.15,.18,bl,58); A.sirip(2,.42,.2,.15,.186,rd,59); }
  if(opt===4){ // drift: fender berskru, canard berlapis, cangkuk tunda
    for(const x of ax){ bahu(x,.095,.56,'#fff',1,47,.14); A.baut(x,.45,.102,6,ch); } A.dpn(-.22,.15,.085,.118,.95,bl,0,45,.05); A.dpn(-.05,.03,.2,.33,.56,bl,0,51); canard(2); A.papan(.93,[[-.4,.085],[.12,.085],[.07,.2],[-.4,.3]],bl,0,45); skirt(.09,.18,.1,bl,0,45,.06); A.sisi([[d-.26,.09],[d,.09],[d-.03,.3],[d-.18,.26]],.115,bl,0,46);
    A.blk(-.2,.05,.1,.16,.9,bl,0,45); A.sirip(7,.2,.2,.15,.17,bl,45); for(const [z,q] of[[.46,1],[-.46,-1]]){ const x=q>0?fz(z)+.05:rx(z)-.05; const g=new T.TorusGeometry(.05,.016,6,12); g.rotateY(Math.PI/2); put(b,g,x+q*.06,.25,z,'#ff7a1c',0,50); b.box(x,.25,z,.1,.035,.035,'#ff7a1c',0,50); } }
  if(opt===5){ // VIP: bampar licin sewarna badan, garis krom, rapat ke jalan
    A.dpn(-.25,.05,.1,.22,.88,'#fff',1,45); A.dpn(-.25,.075,.085,.13,.89,'#fff',1,45); A.dpn(-.05,.058,.205,.222,.86,ch,0,46); A.dpn(-.05,.082,.105,.165,.44,bl,0,47); for(const s of S) b.box(fz(.66)+.07,.15,s*.66,.04,.05,.13,'#fff6cf',2,17); skirt(.085,.22,.055,'#fff',1,45,.0); garis(.2,.05,ch,0,46,.016); A.blk(-.25,.05,.1,.24,.88,'#fff',1,45); A.blk(-.05,.058,.215,.232,.86,ch,0,46); A.blk(-.05,.065,.1,.17,.5,bl,0,47); for(const s of S){ tube(b,rx(.36)-.07,.145,s*.33,.045,.08,ch,0,48); tube(b,rx(.36)-.115,.145,s*.33,.032,.01,'#07070a',0,49); } }
  if(opt===6){ // rali: lampu pod, plat bawah, kepak lumpur
    for(const x of ax){ bahu(x,.055,.51,'#fff',1,47,.06); for(const s of S) b.box(x-.47,.2+up,s*(A.luar(x)-.09),.028,.26,.2,rd,0,46,(X,Y,Z)=>[X-(.33+up-Y)*.2,Y,Z]); } skirt(.11,.2,.05,bl,0,45,.04); garis(.18,.056,rd,0,46); A.dpn(-.2,.06,.12,.2,.84,bl,0,45,.03); A.dpn(-.3,.075,.09,.125,.6,ch,0,48);
    // bar melengkung ikut muka, empat lampu
    A.dpn(.03,.065,.31,.345,.74,gr,0,49); for(const z of[-.42,-.15,.15,.42]){ const x=fz(z)+.07; tube(b,x,.44+up,z,.082,.08,bl,0,50); tube(b,x+.045,.44+up,z,.066,.02,'#fff1b8',2,17); b.box(x-.02,.35+up*.5,z,.03,.1,.03,gr,0,49); } A.blk(-.15,.05,.12,.2,.84,bl,0,45); }
  if(opt===7){ // siber: panel tajam rapat ke badan dengan garis neon
    for(const x of ax){ const Z=A.luar(x); for(const s of S){ const c=s>0?cy:pk, lp2=(e,q)=>b.add(ext([[-.59,.28],[-.42,.68],[-.24,.835],[.24,.835],[.43,.68],[.58,.34],[.44,.3],[.36,.58],[.2,.735],[-.2,.735],[-.35,.6],[-.45,.24]].map(([u,v])=>[x+u*q,v]),s>0?.7:-Z-e,s>0?Z+e:-.7),bl,0,47); lp2(.045,1.02); lp2(.075,.97); b.add(ext([[-.2,.775],[.2,.775],[.36,.63],[.375,.645],[.21,.797],[-.21,.797]].map(([u,v])=>[x+u,v]),s>0?Z+.07:-Z-.084,s>0?Z+.084:-Z-.07),c,2,s>0?74:75); } }
    A.dpn(-.25,.17,.085,.125,.93,bl,0,45,.06,0,.06); A.dpn(.1,.182,.118,.138,.9,cy,2,75,.06,0,.06); A.dpn(-.05,.03,.2,.33,.6,bl,0,48); for(let i=0;i<7;i++){ const z=-.48+i*.16; b.box(fz(z)+.036,.265,z,.014,.085,.03,i%2?pk:cy,2,i%2?76:75); }
    skirt(.085,.21,.08,bl,0,45,.12); for(const s of S) b.box(mid,.135,s*(Zs+.084),L-.12,.02,.012,s>0?cy:pk,2,s>0?75:76); A.blk(-.2,.06,.09,.16,.92,bl,0,45); A.sirip(7,.21,.2,.15,.17,bl,45); A.blk(0,.066,.165,.185,.88,pk,2,76); }
  return b; }
// Kit Matahari dan Gerhana: semua bahagian lahir dari garisan badan. mk = lengkung bibir depan, bk = lengkung belakang, x = julat skirt, j = jarak sirip belakang
const KLG={matahari:{e:'#ffc02e',j2:'#ff8a1c',nm:'#ff8a1c',mk:(t,z)=>t.front+.12-.4*Math.pow(Math.abs(z)/.82,2.2),bk:(t,z)=>t.rear-.13+.24*Math.pow(Math.abs(z)/.86,2.4),x:[-.96,1.0],j:.2,yb:.068,nk:.045,cn:.222,w0:.66},
 gerhana:{e:'#f2b02e',j2:'#ffd98a',nm:'#ffd98a',mk:(t,z)=>t.front+.16-.68*Math.pow(Math.abs(z)/.86,1.18),bk:(t,z)=>t.rear-.06+.16*Math.pow(Math.abs(z)/.9,3),x:[-.9,.96],j:.21,yb:.052,nk:.0,cn:.245,w0:.7}};
function kitMatahari(b,t,key,opt){ const G=KLG[key]; const A=alat(b,t,key), {S,Zs,fz,R}=A, bl='#15141b', gr='#2b2a34', emas=G.e, raja=opt===9, ax=t.ax, cy=WR*(t.ws||1), PI=Math.PI, y0=cy+.0;
  // lengkung muka dan belakang yang sama dengan badan asal, jadi bibir licin tanpa riak
  const mk=z=>G.mk(t,z), bl_=z=>G.bk(t,z), yb=G.yb, cn=G.cn, w0=G.w0, jalur=(fn,arah,o0,o1,y0,y1,w,col,m,p,naik=0,w0=0,n=36)=>{ const sg=w0?S:[0]; for(const s of sg){ const A0=w0?(s>0?w0:-w):-w, B0=w0?(s>0?w:-w0):w, k=w0?10:n; for(let i=0;i<k;i++){ const z0=A0+(B0-A0)*i/k, z1=A0+(B0-A0)*(i+1)/k; b.add(ext([[0,y0],[1,y0],[1,y1],[0,y1]],z0,z1),col,m,p,(x,y,z)=>{ const u=arah>0?x>.5:x<.5, q=(Math.abs(z)-w0)/(w-w0); return [fn(z)+arah*(u?o1*(w0?Math.min(1,.25+q*1.6):1):o0),y+naik*Math.pow(Math.abs(z)/w,4),z]; }); } } };
  // ---- depan: satu bilah nipis yang naik di hujung, garis emas di bibirnya
  const o=opt===1?.06:.11, nk=G.nk*(opt===1?.45:1); jalur(mk,1,-.3,o,yb,yb+.024,.95,bl,0,45,nk); jalur(mk,1,o-.026,o+.004,yb+.024,yb+.038,.95,emas,0,46,nk);
  // canard mengikut lengkung bucu, selari dengan lampu paling bawah
  if(key==='matahari') jalur(mk,1,-.24,.0,cn,cn+.018,.95,bl,0,49,.05,w0); if(opt>1&&key==='matahari') jalur(mk,1,-.24,.03,cn-.062,cn-.044,.955,bl,0,50,.05,w0-.02); if(raja&&key==='matahari') jalur(mk,1,-.24,-.012,cn+.018,cn+.027,.945,emas,0,46,.05,w0+.04);
  // ---- fender: gelang melengkung yang hilang ke dalam badan
  const gelang=(x,e,r0,r1,a0,col,m,p,pj=6)=>{ const Z=A.luar(x), n=20, tb=(r,g)=>Z-.012+e*Math.pow(Math.cos(Math.min(1,Math.max(0,(r-r0)/(r1-r0)))*PI/2),.75)*(.5+.5*Math.max(0,Math.sin(g))); for(let j=0;j<pj;j++){ const q0=r0+(r1-r0)*j/pj, q1=r0+(r1-r0)*(j+1)/pj, P=[]; for(let i=0;i<=n;i++){ const g=-a0+(PI+2*a0)*i/n; P.push([x+Math.cos(g)*q1,y0+Math.sin(g)*q1]); } for(let i=n;i>=0;i--){ const g=-a0+(PI+2*a0)*i/n; P.push([x+Math.cos(g)*q0,y0+Math.sin(g)*q0]); } for(const s of S) b.add(ext(P,s>0?0:-1,s>0?1:0),col,m,p,(u,v,w)=>{ const dx=u-x, dy=v-y0; return [u,v,Math.abs(w)<.5?s*(Z-.2):s*tb(Math.hypot(dx,dy),Math.atan2(dy,dx))]; }); } return tb; };
  const lengkung=(x,tb,r,w,g0,g1,col,m,p,naik=.006)=>{ const n=14, P=[]; for(let i=0;i<=n;i++){ const g=g0+(g1-g0)*i/n; const q=typeof w==='function'?w(i/n):w; P.push([x+Math.cos(g)*(r+q),y0+Math.sin(g)*(r+q)]); } for(let i=n;i>=0;i--){ const g=g0+(g1-g0)*i/n; P.push([x+Math.cos(g)*r,y0+Math.sin(g)*r]); } for(const s of S) b.add(ext(P,s>0?0:-1,s>0?1:0),col,m,p,(u,v,q)=>{ const dx=u-x, dy=v-y0, z=tb(Math.hypot(dx,dy),Math.atan2(dy,dx)); return [u,v,s*(Math.abs(q)<.5?z-.03:z+naik)]; }); };
  if(opt>1) ax.forEach((x,i)=>{ const lb=i?1:1.12, tb=gelang(x,(opt===3?.055:.085)*lb,.415,opt===3?.5:.6,opt===3?.12:.2,opt===3?bl:'#fff',opt===3?0:1,47); lengkung(x,tb,.415,.016,opt===3?-.1:-.18,PI+(opt===3?.1:.18),emas,0,46); if(raja&&key==='matahari') for(let k=0;k<3;k++) lengkung(x,tb,.462+k*.034,.013,1.13+k*.05,2.01-k*.05,bl,0,51,.004); if(raja&&key==='gerhana'){ lengkung(x,tb,.458,u=>.004+.06*Math.sin(PI*u),.95,2.19,bl,0,51,.004); lengkung(x,tb,.452,u=>.003+.016*Math.sin(PI*u),1.0,2.14,emas,0,46,.007); } });
  // ---- sisi: bilah nipis bawah skirt, garis emas, satu sirip kecil depan tayar belakang
  const [X0,X1]=G.x, e=opt===1?.05:.085, z1=1+e; for(const s of S){ const z=(p,q)=>s>0?[p,q]:[-q,-p]; b.add(ext([[X0,.062],[X1,.062],[X1+.05,.088],[X0,.088]],...z(.8,z1)),bl,0,45); b.add(ext([[X0+.01,.088],[X1+.03,.088],[X1,.1],[X0+.01,.1]],...z(z1-.03,z1+.004)),emas,0,46); if(opt>1) b.add(ext([[X0-.01,.088],[X0+.36,.088],[X0+.22,.17],[X0+.08,.33],[X0-.02,.37]],...z(z1-.03,z1-.012)),bl,0,49); if(raja) b.add(ext([[X0+.06,.33],[X0-.02,.37],[X0-.02,.392],[X0+.075,.35],[X0+.225,.18],[X0+.215,.165]],...z(z1-.034,z1-.008)),emas,0,46); }
  // ---- belakang: dulang nipis dengan garis emas, sirip sama tinggi yang memancar dari ekzos
  const pj=opt===1?.05:.12, n=opt===1?2:3; jalur(bl_,-1,-.35,pj,.066,.09,.9,bl,0,45,.03); jalur(bl_,-1,pj-.026,pj+.004,.09,.104,.9,emas,0,46,.03); for(let i=-n;i<=n;i++){ const zb=i*G.j, xe=bl_(zb)-pj+.05; b.add(ext([[R+.2,.09],[xe,.09],[xe+.02,.125],[R-.075+Math.abs(i)*.01,.25],[R+.2,.25]],zb-.012,zb+.012),raja&&!i?emas:gr,0,59); }
  if(opt>1) for(const s of S) b.add(ext([[bl_(.86)+.2,.09],[bl_(.86)-pj+.03,.09],[bl_(.86)-pj+.06,.15],[bl_(.86)-.0,.24],[bl_(.86)+.2,.24]],s*.875-.012,s*.875+.012),bl,0,52);
  return b.build(); }
// Bonet, sirip bumbung dan skirt Matahari: rendah, tak tutup cakera suria di pintu atau bilah di bonet
function bonetMatahari(b,t,opt){ const {at,F}=dim(t), S=[-1,1], PI=Math.PI, bl='#15141b', gr='#3b3a45', emas='#ffc02e', jng='#ff8a1c', cx=F+.1;
  const sinar=(a,r0,r1,w0,w1,n=7)=>{ const A=[],B=[],u=Math.cos(a),v=Math.sin(a); for(let i=0;i<=n;i++){ const k=i/n, r=r0+(r1-r0)*k, w=(w0+(w1-w0)*k)/2; A.push([cx+u*r+v*w,v*r-u*w]); B.push([cx+u*r-v*w,v*r+u*w]); } return [...A,...B.reverse()]; }, atas=(P,o,d,c,m,p,nk)=>b.add(ext(P,0,d),c,m,p,(x,z,q)=>[x,at(x)+o+q*(nk?nk(x):1),-z]);
  const kep=(x0,x1,h,lb,c,m,p)=>{ const n=10, xs=Array.from({length:n+1},(_,i)=>x0+(x1-x0)*i/n); b.add(ext([...xs.map(x=>[x,at(x)+h((x-x0)/(x1-x0))]),...xs.slice().reverse().map(x=>[x,at(x)-.04])],-1,1),c,m,p,(x,y,w)=>[x,y,w*lb((x-x0)/(x1-x0))]); };
  if(opt===1){ kep(1.44,1.9,()=>.02,u=>.17-.09*u,emas,0,60); kep(1.46,1.885,()=>.026,u=>.152-.083*u,'#07070a',0,61); for(let i=0;i<4;i++){ const u=.14+i*.23, x=1.46+.425*u; b.box(x,at(x)+.034,0,.045,.012,2*(.152-.083*u)-.02,gr,0,62,(X,Y,Z)=>[X,Y-(X-x)*.55,Z]); } }
  if(opt===2) for(const s of S){ const P=sinar(PI-s*.42,.6,1.2,.05,.2); atas(P,-.02,.1,'#fff',1,60,x=>.25+.75*Math.min(1,Math.max(0,(1.98-x)/.5))); const Q=sinar(PI-s*.42,1.0,1.205,.115,.15); atas(Q,.0,.088,'#07070a',0,61,x=>.55+.45*Math.min(1,(1.98-x)/.5)); atas(sinar(PI-s*.42,.64,.99,.012,.02),.0,.088,emas,0,46,x=>.3+.7*Math.min(1,(1.98-x)/.5)); }
  if(opt===3){ kep(1.4,2.02,()=>.044,u=>.62-.22*u,bl,0,60); for(const a of[-.5,-.25,0,.25,.5]) atas(sinar(PI+a,.58,1.08,.014,.045),.02,.032,a===0||Math.abs(a)>.4?emas:jng,0,46); }
  if(opt===4){ kep(1.38,2.0,u=>.012+.055*Math.sin(PI*Math.min(1,.25+u*.75)),u=>.085-.045*u,'#fff',1,60); kep(1.4,1.98,u=>.02+.055*Math.sin(PI*Math.min(1,.25+u*.75)),u=>.018-.008*u,emas,0,46); }
  return b.build(); }
function siripMatahari(b,t,key){ const R=t.rear, h=x=>naikKe(t.top,x), x0=R+.34, x1=-.35, n=16, xs=Array.from({length:n+1},(_,i)=>x0+(x1-x0)*i/n), top=x=>{ const u=(x-x0)/(x1-x0); return h(Math.max(t.top[0][0],x))+.012+.19*Math.pow(1-u,1.15)*(u<.05?.92+u*1.6:1); }; b.add(ext([...xs.map(x=>[x,top(x)]),...xs.slice().reverse().map(x=>[x,h(Math.max(t.top[0][0],x))-.04])],-.013,.013),'#fff',1,70); b.add(ext([...xs.map(x=>[x,top(x)+.014]),...xs.slice().reverse().map(x=>[x,top(x)-.002])],-.017,.017),KLG[key].e,0,46); b.box(x0-.004,top(x0)-.09,0,.014,.12,.03,'#ff2f3d',2,24); return b.build(); }
function skirtMatahari(b,t,opt,key){ const S=[-1,1], bl='#15141b', gr='#3b3a45', ch='#dfe3ea', G=KLG[key], emas=G.e, jng=G.j2, [x0,x1]=G.x, Lx=x1-x0, zl=1.0; const z=(s,p,q)=>s>0?[p,q]:[-q,-p], pl=(P,p,q,c,m,id)=>{ for(const s of S) b.add(ext(P,...z(s,p,q)),c,m,id); };
  const papan=(e=.08,c=bl,m=0,y=.062)=>pl([[x0,y],[x1,y],[x1+.05,y+.026],[x0,y+.026]],.8,zl+e,c,m,45), tepi=(e,c,m=0,p=46,y=.088,h=.012)=>pl([[x0+.01,y],[x1+.03,y],[x1,y+h],[x0+.01,y+h]],zl+e-.03,zl+e+.004,c,m,p), muka=(y0,y1,c,m,p,e=.012,a=x0,d=x1)=>pl([[a,y0],[d,y0],[d-.03,y1],[a,y1]],.9,zl+e,c,m,p), ekor=(h,c=bl,m=0,e=.07)=>pl([[x0-.01,.088],[x0+.34,.088],[x0+.2,.16],[x0+.08,h-.03],[x0-.01,h]],zl+e-.02,zl+e,c,m,49);
  if(opt===1){ papan(.05); muka(.088,.182,'#fff',1,47,.03); tepi(.05,emas); }
  if(opt===2){ papan(); for(let i=0;i<7;i++) pl([[0,0],[.09,0],[.05,.07],[-.01,.07]].map(([u,v])=>[x0+.2+i*.25+u,.088+v]),zl+.05,zl+.064,gr,0,50); tepi(.08,emas); }
  if(opt===3){ papan(.09,'#1d1c24'); for(let i=0;i<20;i++) pl([[0,0],[.045,0],[.075,.026],[.03,.026]].map(([u,v])=>[x0+.03+i*.096+u,.0885+v*.0+(v?.004:0)]),zl-.02,zl+.085,gr,0,50); tepi(.09,'#6d7280'); }
  if(opt===4){ papan(.09); pl([[x0,.128],[x1-.05,.128],[x1,.146],[x0,.146]],.9,zl+.06,'#fff',1,47); tepi(.09,emas); tepi(.06,emas,0,46,.146,.008); }
  if(opt===5){ papan(.07); pl([[x0,.088],[x1,.088],[x0+.5,.15],[x0,.25]],.9,zl+.035,'#fff',1,47); pl([[x0,.25],[x0+.5,.15],[x1,.088],[x1,.1],[x0+.5,.163],[x0,.266]],zl+.01,zl+.04,emas,0,46); }
  if(opt===6){ papan(.06); for(let i=0;i<14;i++) pl([[0,0],[Lx/14,0],[Lx/14,.075],[0,.075]].map(([u,v])=>[x0+i*Lx/14+u,.095+v]),.95,zl+.018,i%2?'#fffaf0':'#17161c',0,50+i%2); }
  if(opt===7){ papan(.08); pl([[x0+.02,.088],[x0+.72,.088],[x0+.62,.17],[x0+.02,.2]],.95,zl+.06,'#fff',1,47); pl([[x0+.44,.102],[x0+.73,.1],[x0+.64,.158],[x0+.44,.165]],zl+.0,zl+.066,'#07070a',0,51); tepi(.08,emas); }
  if(opt===8){ papan(.08); tepi(.08,jng,2,74,.088,.016); pl([[x0+.02,.056],[x1,.056],[x1,.064],[x0+.02,.064]],.86,zl+.05,jng,2,74); }
  if(opt===9){ papan(.08,'#8f98ad'); tepi(.08,ch,0,46,.088,.02); muka(.12,.15,ch,0,48,.01); }
  if(opt===10){ papan(.08); for(let i=0;i<12;i++) pl([[0,0],[.12,0],[.045,-.034]].map(([u,v])=>[x0+.06+i*.155+u,.064+v]),zl+.05,zl+.066,'#fffaf0',0,50); tepi(.08,emas); }
  if(opt===11){ papan(.1); ekor(.36); pl([[x1-.22,.088],[x1+.04,.088],[x1+.06,.19],[x1-.02,.17]],zl+.05,zl+.07,bl,0,49); tepi(.1,emas); }
  if(opt===12){ papan(.07); const n=32, f=u=>.135+.022*Math.sin(u*Math.PI*8); pl([...Array.from({length:n+1},(_,i)=>[x0+.03+i*(Lx-.06)/n,f(i/n)-.009]),...Array.from({length:n+1},(_,i)=>[x1-.03-i*(Lx-.06)/n,f(1-i/n)+.009])],zl-.02,zl+.014,emas,0,46); tepi(.07,emas); }
  if(opt===13){ papan(.06); for(const [y,l] of[[.118,1.5],[.168,1.2]]) for(const s of S){ const g=new T.CylinderGeometry(.021,.021,l,10); g.rotateZ(Math.PI/2); g.translate(x0+.14+l/2,y,s*(zl+.03)); b.add(g,ch,0,48); const k=new T.CylinderGeometry(.03,.026,.09,12); k.rotateZ(Math.PI/2); k.translate(x0+.11,y,s*(zl+.036)); b.add(k,'#8f98ad',0,49); const m=new T.CylinderGeometry(.021,.021,.01,10); m.rotateZ(Math.PI/2); m.translate(x0+.062,y,s*(zl+.036)); b.add(m,'#07070a',0,51); } }
  if(opt===14){ papan(.14,ch); for(let i=0;i<13;i++) for(const s of S) b.box(x0+.1+i*.148,.0895,s*(zl+.07),.09,.006,.09,'#33323c',0,50); tepi(.14,gr); }
  if(opt===15){ papan(.07); for(let i=0;i<9;i++) pl([[0,0],[.05,0],[.095,.036],[.05,.072],[0,.072],[.045,.036]].map(([u,v])=>[x0+.14+i*.2+u,.1+v]),zl-.02,zl+.014,i%2?jng:emas,0,46); }
  return b.build(); }
// bonet Gerhana: kekalkan dua tulang asal dan muncung anak panah
function bonetGerhana(b,t,opt){ const {at}=dim(t), S=[-1,1], PI=Math.PI, bl='#15141b', gr='#3b3a45', emas='#f2b02e', hal='#ffd98a', V=z=>Math.abs(z)*.5;
  const kep=(x0,x1,h,lb,c,m,p,z=0)=>{ const n=10, xs=Array.from({length:n+1},(_,i)=>x0+(x1-x0)*i/n); b.add(ext([...xs.map(x=>[x,at(x)+h((x-x0)/(x1-x0))]),...xs.slice().reverse().map(x=>[x,at(x)-.05])],-1,1),c,m,p,(x,y,w)=>[x,y,z*(1-.35*(x-x0)/(x1-x0))+w*lb((x-x0)/(x1-x0))]); }, cincin=(x,r0,r1,o,c,m,p)=>{ const n=20,P=[]; for(let i=0;i<=n;i++){ const g=2*PI*i/n; P.push([x+Math.cos(g)*r1,Math.sin(g)*r1]); } for(let i=n;i>=0;i--){ const g=2*PI*i/n; P.push([x+Math.cos(g)*r0,Math.sin(g)*r0]); } b.add(ext(P,0,.012),c,m,p,(u,v,q)=>[u,at(u)+o+q,-v]); };
  if(opt===1){ kep(1.27,1.74,()=>.034,u=>.19-.1*u,emas,0,60); kep(1.285,1.725,()=>.04,u=>.172-.092*u,'#07070a',0,61); for(let i=0;i<4;i++){ const u=.16+i*.22, x=1.285+.44*u; b.box(x,at(x)+.048,0,.045,.012,2*(.172-.092*u)-.02,gr,0,62,(X,Y,Z)=>[X,Y-(X-x)*.5,Z]); } }
  if(opt===2) for(const s of S){ kep(1.25,1.74,u=>.07-.05*u,u=>.07-.042*u,'#fff',1,60,s*.3); kep(1.235,1.255,()=>.052,()=>.05,'#07070a',0,61,s*.3); kep(1.29,1.7,u=>.072-.046*u,()=>.007,emas,0,46,s*.297); }
  if(opt===3){ kep(1.26,1.84,()=>.034,u=>.42-.2*u,bl,0,60); for(const s of S) kep(1.3,1.8,()=>.041,()=>.009,emas,0,46,s*.24); kep(1.3,1.82,()=>.041,()=>.012,hal,0,46); }
  if(opt===4){ kep(1.25,1.86,u=>.034+.045*Math.sin(PI*Math.min(1,.25+u*.75)),u=>.1-.055*u,'#fff',1,60); kep(1.27,1.84,u=>.041+.045*Math.sin(PI*Math.min(1,.25+u*.75)),u=>.02-.009*u,emas,0,46); }
  return b.build(); }
// kereta lagenda yang cecah jalan: titik bawah .3 dimampat, yang paling rendah (.05) duduk atas lantai; puncak fender naik sikit supaya tayar tak tembus
export function rendah(key,g){ if(!KLG[key]) return g; g=g.clone(); const p=g.attributes.position, mp=g.attributes.aMP; for(let i=0;i<p.count;i++){ const y=p.getY(i); if(y<.3) p.setY(i,.3-(.3-y)*.655); else if(y>.5&&mp.getY(i)!==15){ const x=p.getX(i), z=Math.min(1,Math.max(0,(Math.abs(p.getZ(i))-.84)/.08)), k=Math.max(...TYPES[key].ax.map(a=>1-((x-a)/.62)**2)); if(k>0&&z>0) p.setY(i,y+.06*z*Math.min(1,k*1.6)*Math.min(1,(y-.5)/.25)); } } return g; }
// ---- set khas Semut: kit, skirt, sayap, bumbung dan muatan bak
function kitSemut(b,t,opt){ const A=alat(b,t,'semut'), {S,a,d,L,mid,Zs,fz,rx,dpn,blk,sisi,papan,busur,baut,sirip}=A, bl='#15141b', gr='#45434f', ch='#dfe3ea', kn='#ffc02e', mr='#e2433f', or='#ff8a1c', cyl=(x,y,z,r,l,c,m,p,ax='z',n=12)=>{ const g=new T.CylinderGeometry(r,r,l,n); if(ax==='z') g.rotateX(Math.PI/2); if(ax==='x') g.rotateZ(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,p); }, ax=t.ax, x0=fz(0);
  const bibir=(o,c,w=.86)=>{ dpn(-.2,o,.1,.135,w,bl,0,45); dpn(o-.03,o+.006,.135,.152,w,c,0,46); }, sisiR=(e,c)=>{ sisi([[a-.02,.1],[d+.02,.1],[d,.17],[a,.17]],e,bl,0,45); sisi([[a,.17],[d,.17],[d,.187],[a,.187]],e+.004,c,0,46,-1); }, blkR=(o,c)=>{ b.box(t.rear-.01,.145,0,.3,.05,1.68,bl,0,45); b.box(t.rear-.145,.178,0,.036,.017,1.68,c,0,46); };
  if(opt===1){ bibir(.12,kn); sisiR(.03,kn); blkR(.07,kn); }
  if(opt===2){ for(const x of ax){ busur(x,.4,.53,.075,'#fff',1,47,.12); baut(x,.47,.08,7,ch); } dpn(-.2,.12,.1,.145,.88,bl,0,45); sisi([[a,.09],[d,.09],[d,.2],[a,.2]],.07,bl,0,45); for(const s of S) for(let i=0;i<4;i++) b.box(a+.1+i*(L-.2)/3,.145,s*(Zs+.076),.035,.035,.02,ch,0,48); blk(-.2,.08,.12,.2,.86,bl,0,45); }
  if(opt===3){ for(const x of ax) busur(x,.4,.5,.05,bl,0,47,.1); dpn(-.2,.24,.09,.115,.92,bl,0,45); dpn(.21,.245,.115,.13,.92,mr,0,46); for(const z of[-.5,.5]) b.box(fz(z)+.12,.2,z,.03,.16,.03,ch,0,48); for(const s of S) for(let i=0;i<2;i++) b.box(fz(.8)-.12,.34+i*.13,s*.9,.24,.02,.14,bl,0,49,(x,y,z)=>[x,y-(x-fz(.8)+.12)*.4,z]); sisi([[a,.08],[d,.08],[d,.12],[a+.3,.16],[a,.3]],.06,bl,0,45); sisi([[a,.3],[a+.3,.16],[d,.12],[d,.135],[a+.3,.176],[a,.32]],.066,mr,0,46,-1); blk(-.15,.14,.12,.22,.86,bl,0,45); sirip(7,.2,.17,.2,.24,gr); }
  if(opt===4){ for(const x of ax){ busur(x,.4,.53,.08,bl,0,47,.14); baut(x,.47,.086,7,or); } dpn(-.2,.1,.1,.13,.88,bl,0,45); for(const y of[.27,.46]) b.box(x0+.12,y,0,.045,.045,1.3,or,0,49); for(const s of S){ b.box(x0+.06,.365,s*.62,.16,.045,.045,or,0,49); b.box(x0+.12,.365,s*.62,.045,.23,.045,or,0,49); } b.box(x0+.11,.365,0,.03,.15,.7,ch,0,50); for(let i=0;i<5;i++) b.box(x0+.128,.31+i*.028,0,.01,.008,.68,gr,0,51); sisi([[a,.09],[d,.09],[d,.15],[a,.15]],.07,bl,0,45); const x=rx(0)-.1; for(const y of[.26,.44]) b.box(x,y,0,.045,.045,1.3,or,0,49); for(const s of S) b.box(x,.35,s*.63,.045,.22,.045,or,0,49); }
  if(opt===5){ dpn(-.2,.08,.09,.3,.87,'#fff',1,45); dpn(.05,.09,.27,.292,.86,ch,0,46); dpn(-.1,.086,.09,.112,.86,bl,0,49); dpn(0,.09,.15,.24,.5,bl,0,50); sisi([[a-.03,.085],[d+.03,.085],[d+.03,.32],[a-.03,.32]],.05,'#fff',1,45); sisi([[a,.29],[d,.29],[d,.31],[a,.31]],.058,ch,0,46,-1); blk(-.2,.07,.09,.3,.86,'#fff',1,45); blk(.04,.08,.27,.29,.85,ch,0,46); for(const x of ax) busur(x,.385,.41,.012,ch,0,48,.02,-1); }
  if(opt===6){ for(const x of ax){ busur(x,.4,.52,.06,bl,0,47,.2); for(const s of S) b.box(x-.45,.24,s*(A.luar(x)-.08),.02,.3,.26,mr,0,50); } const x=x0+.16; for(const s of S){ cyl(x,.62,s*.42,.03,.62,ch,0,49,'y'); b.box(x-.08,.36,s*.42,.2,.05,.05,gr,0,49); } for(const y of[.5,.7,.92]) cyl(x,y,0,.03,y>.9?.84:1.3,ch,0,49); for(const s of S) for(const z of[.2]) { cyl(x+.04,.82,s*z,.095,.06,bl,0,50,'x'); cyl(x+.075,.82,s*z,.075,.02,'#ffe9a8',2,24,'x'); } b.box(x0+.06,.23,0,.3,.03,1.0,ch,0,52,(X,Y,Z)=>[X,Y+(X-x0-.06)*.6,Z]); for(const s of S){ cyl(mid,.2,s*(Zs+.09),.035,L+.06,ch,0,45,'x'); for(const k of[-.3,.3]) b.box(mid+k,.2,s*(Zs+.03),.04,.04,.14,gr,0,45); } b.box(rx(0)-.09,.36,0,.08,.13,1.4,bl,0,45); }
  if(opt===7){ // lori hias: krom, deretan lampu warna
    const W=['#ff3f5e','#ffc02e','#37e06a','#38c8ff','#b06bff']; b.box(x0+.1,.33,0,.12,.3,1.74,ch,0,45); b.box(x0+.165,.33,0,.012,.12,1.0,bl,0,46); for(let i=0;i<9;i++) cyl(x0+.17,.44,(i-4)*.19,.032,.03,W[i%5],2,60+i%5,'x'); for(let i=0;i<9;i++) cyl(x0+.17,.22,(i-4)*.19,.026,.03,'#fff1c4',2,66,'x');
    sisi([[a-.04,.1],[d+.04,.1],[d+.04,.3],[a-.04,.3]],.05,ch,0,45); for(const s of S) for(let i=0;i<6;i++) cyl(a+.05+i*(L-.1)/5,.2,s*(Zs+.06),.036,.03,W[(i+2)%5],2,60+(i+2)%5); for(const s of S) for(let i=0;i<9;i++) b.box(t.rear+.12+i*.215,1.115,s*.8,.05,.05,.05,W[i%5],2,60+i%5); for(const x of ax) busur(x,.4,.45,.03,ch,0,47,.1,-1); b.box(rx(0)-.07,.34,0,.1,.26,1.66,ch,0,45); for(let i=0;i<9;i++) cyl(rx(0)-.13,.34,(i-4)*.18,.034,.03,i%2?'#ff3f3f':'#ffc02e',2,70+i%2,'x'); b.box(1.34,1.6,0,.05,.1,1.24,ch,0,47); for(let i=0;i<7;i++) cyl(1.37,1.6,(i-3)*.17,.03,.03,W[i%5],2,60+i%5,'x'); }
  if(opt===8){ // Semut Raja: rahang emas dan sesungut
    for(const x of ax){ busur(x,.4,.52,.06,bl,0,47,.14); busur(x,.392,.415,.068,kn,0,46,.05,-1); } bibir(.12,kn); for(const s of S){ const n=16, P=[], Q=[]; for(let i=0;i<=n;i++){ const g=i/n, u=x0+.04+.36*Math.sin(g*1.75), v=.56+.09*Math.sin(g*3.14)-.42*g*g, w=.055*(1-g)+.006, T1=[.63*Math.cos(g*1.75),.283*Math.cos(g*3.14)-.84*g], l=Math.hypot(...T1)||1; P.push([u-T1[1]/l*w,v+T1[0]/l*w]); Q.push([u+T1[1]/l*w,v-T1[0]/l*w]); } b.add(ext([...P,...Q.reverse()],0,1),kn,0,49,(x,y,q)=>[x,.2+(s>0?1-q:q)*.075,s*y]);
      for(let i=0;i<18;i++) b.box(1.02+i*.0206,1.66+Math.sin(i/17*2.2)*.27,s*(.3+i*.0103),.04,.055,.035,bl,0,52); b.add(new T.IcosahedronGeometry(.055,1).translate(1.4,1.66+Math.sin(2.2)*.27,s*.49),kn,0,53); } sisiR(.05,kn); blkR(.09,kn); for(let i=0;i<4;i++) sisi([[a+.06+i*.2,.2],[a+.16+i*.2,.2],[a+.1+i*.2,.42],[a+.02+i*.2,.42]],.02,i%2?bl:kn,0,54+i%2); }
  if(opt===9){ // Kit Touge 660
    for(const x of ax){ busur(x,.4,.54,.09,'#fff',1,47,.16); busur(x,.392,.41,.098,mr,0,46,.05,-1); } dpn(-.2,.2,.095,.122,.93,bl,0,45); dpn(.17,.206,.122,.138,.93,mr,0,46); dpn(-.02,.075,.17,.3,.52,bl,0,50); for(let i=0;i<4;i++) dpn(.07,.082,.19+i*.028,.198+i*.028,.5,gr,0,51); for(const s of S){ cyl(x0+.1,.4,s*.56,.1,.06,bl,0,50,'x'); cyl(x0+.135,.4,s*.56,.08,.02,'#ffd23a',2,24,'x'); } sisi([[a,.085],[d,.085],[d,.13],[a+.3,.17],[a,.17]],.08,bl,0,45); sisi([[a,.17],[a+.3,.17],[d,.13],[d,.147],[a+.3,.187],[a,.187]],.086,mr,0,46,-1); sisi([[a-.02,.187],[a+.4,.187],[a+.26,.4],[a-.02,.46]],.05,'#fff',1,48); sisi([[a+.05,.23],[a+.27,.23],[a+.19,.35],[a+.05,.38]],.056,bl,0,49); b.box(t.rear-.02,.185,0,.26,.13,1.7,bl,0,45); b.box(t.rear-.135,.258,0,.036,.018,1.7,mr,0,46); sirip(7,.2,.17,.18,.24,gr); }
  return b.build(); }
// skirt: 15 bentuk yang sama ukuran dengan badan pendek Semut
function skirtSemut(b,t,opt,kit){ const A=alat(b,t,'semut'), k=A.L/1.96, f=(x,y,z)=>[A.a+(x+.96)*k,y,z-Math.sign(z)*(1.0-A.Zs-(kit?.045:0))]; return skirtMatahari({add:(g,c,m,p)=>b.add(g,c,m,p,f),box:(x,y,z,w,h,d,c,m,p)=>b.box(x,y,z,w,h,d,c,m,p,f),build:()=>b.build()},t,opt,'matahari'); }
const SPSM=[3,4,6,11,14,15];
function sayapSemut(b,t,opt){ const R=t.rear, S=[-1,1], bl='#15141b', gr='#45434f', kn='#ffc02e', mr='#e2433f', bilah=(x,y,w,c,h,m=0,p=43)=>{ b.add(ext([[x+h,y-.01],[x+h*.3,y+.04],[x-h,y+.1],[x-h,y+.075],[x+h*.3,y-.005]],-w,w),c,m,p); };
  if(opt===3){ for(const s of S){ b.box(R+.2,1.33,s*.5,.12,.52,.04,bl,0,41,(x,y,z)=>[x-(y-1.08)*.3,y,z]); b.box(R+.02,1.66,s*.86,.44,.24,.03,bl,0,42); } bilah(R+.02,1.58,.85,'#fff',.2,1); bilah(R-.14,1.7,.85,mr,.08); }
  if(opt===4){ b.add(ext([[R+.3,1.09],[R-.12,1.27],[R-.15,1.22],[R-.0,1.09]],-.82,.82),'#fff',1,43); b.box(R-.13,1.245,0,.03,.03,1.62,kn,0,44); }
  if(opt===6){ for(const s of S) b.add(ext([[.42,1.62],[.2,1.98],[.02,2.0],[.12,1.6]],s*.5-.022,s*.5+.022),'#fff',1,43); b.box(.11,1.99,0,.2,.035,1.05,bl,0,44); }
  if(opt===11){ b.add(ext([[.62,1.66],[.3,1.76],[.08,1.75],[.1,1.71],[.32,1.68]],-.66,.66),'#fff',1,43); for(const s of S) b.box(.26,1.73,s*.67,.36,.1,.03,bl,0,44); }
  if(opt===14){ for(const s of S){ b.add(ext([[.1,1.08],[-.0,1.08],[-.42,1.74],[-.34,1.78]],s*.76-.03,s*.76+.03),gr,0,41); b.add(ext([[-1.0,1.08],[-1.1,1.08],[-.44,1.74],[-.4,1.78]],s*.76-.03,s*.76+.03),gr,0,41); } b.box(-.4,1.76,0,.07,.07,1.58,gr,0,41); bilah(-.5,1.82,.84,'#fff',.2,1); for(const s of S) b.box(-.5,1.87,s*.85,.44,.18,.03,mr,0,42); }
  if(opt===15){ for(const s of S) b.box(R+.1,1.36,s*.82,.46,.58,.03,'#fff',1,42,(x,y,z)=>[x-(y-1.1)*.25,y,z]); bilah(R+.1,1.32,.82,bl,.18); bilah(R-.0,1.56,.82,bl,.2); b.box(R-.2,1.655,0,.02,.025,1.62,kn,0,44); }
  return b.build(); }
function bumbungSemut(b,t,opt){ const S=[-1,1], bl='#15141b', gr='#45434f', ch='#dfe3ea', y=1.65;
  if(opt===2){ for(const s of S){ b.box(.8,y+.12,s*.56,.7,.03,.03,ch,0,71); for(const x of[.48,.8,1.12]) b.box(x,y+.06,s*.56,.03,.13,.03,ch,0,71); } for(let i=0;i<5;i++) b.box(.48+i*.16,y+.07,0,.03,.025,1.12,ch,0,72); for(const x of[.46,1.14]) b.box(x,y+.12,0,.03,.03,1.14,ch,0,71); b.box(.66,y+.18,-.2,.3,.2,.46,'#a8743f',0,74); b.box(.66,y+.285,-.2,.32,.02,.48,'#8a5a2c',0,75); const g=new T.CylinderGeometry(.09,.09,.62,10); g.rotateX(Math.PI/2); g.translate(.98,y+.18,.12); b.add(g,'#3f7f86',0,76); }
  if(opt===5){ b.add(ext([[1.2,1.6],[1.5,1.47],[1.5,1.43],[1.2,1.55]],-.66,.66),'#0b0c12',3,70); b.add(ext([[1.18,1.64],[1.22,1.64],[1.51,1.5],[1.5,1.46]],-.68,.68),'#fff',1,71); }
  if(opt===6){ b.box(.8,y+.03,0,.3,.05,.9,gr,0,71); for(const s of S){ const g=new T.CylinderGeometry(.2,.05,.36,14); g.rotateZ(-Math.PI/2); g.translate(1.02,y+.22,s*.32); b.add(g,ch,0,72); const h=new T.CylinderGeometry(.17,.17,.012,14); h.rotateZ(Math.PI/2); h.translate(1.2,y+.22,s*.32); b.add(h,'#2a2933',0,73); b.box(.76,y+.2,s*.32,.18,.14,.14,'#e2433f',0,74); b.box(.8,y+.1,s*.32,.05,.14,.05,gr,0,75); } }
  return b.build(); }
// muatan bak (slot bonet, sebab lori ini tiada bonet). Lantai bak y .8, x -1.66 hingga .24, z sampai .74
function muatanSemut(b,t,opt){ const S=[-1,1], y=.8, bl='#17161c', gr='#45434f', ch='#dfe3ea', kayu='#a8743f', kd='#8a5a2c', bola=(x,Y,z,r,c,p=70,d=1)=>b.add(new T.IcosahedronGeometry(r,d).translate(x,Y,z),c,0,p), cyl=(x,Y,z,r,l,c,m=0,p=70,ax='y',n=12,r2=r)=>{ const g=new T.CylinderGeometry(r2,r,l,n); if(ax==='z') g.rotateX(Math.PI/2); if(ax==='x') g.rotateZ(Math.PI/2); g.translate(x,Y,z); b.add(g,c,m,p); }, peti=(x,z,w=.5,d=.62,h=.24,Y=y)=>{ b.box(x,Y+.02,z,w,.04,d,kd,0,60); for(const s of S){ for(let i=0;i<3;i++){ b.box(x,Y+.05+i*.08,z+s*d/2,w,.055,.025,kayu,0,61); b.box(x+s*w/2,Y+.05+i*.08,z,.025,.055,d,kayu,0,62); } } };
  if(opt===1){ for(const [x,Y,z] of[[-1.3,0,-.36],[-1.3,0,.36],[-.66,0,-.36],[-.66,0,.36],[-.04,0,-.36],[-.04,0,.36],[-1.0,.36,-.3],[-1.0,.36,.34],[-.36,.36,0]]){ b.box(x,y+.18+Y,z,.56,.34,.66,'#e0b04a',0,60); for(const q of[-.14,.14]) b.box(x+q,y+.18+Y,z,.03,.35,.67,'#a87a26',0,61); } }
  if(opt===2){ const r=.17; for(const [z,Y] of[[-.52,0],[-.17,0],[.18,0],[.53,0],[-.34,.3],[.01,.3],[.36,.3],[-.16,.6],[.18,.6]]){ cyl(-.74,y+r+Y,z,r,1.84,'#7a4d28',0,60,'x',10); for(const x of[-1.665,.185]){ cyl(x,y+r+Y,z,r*.86,.012,'#e2b77a',0,61,'x',10); cyl(x*1.005,y+r+Y,z,r*.4,.012,'#c48d4e',0,62,'x',10); } } for(const x of[-1.2,-.3]) b.box(x,y+.5,0,.05,.99,.04,mrS,0,63,(X,Y,Z)=>[X,Y,Z]); }
  if(opt===3){ const tay=(x,Y,z)=>{ cyl(x,Y,z,.3,.18,'#1c1b22',0,60,'y',16); cyl(x,Y+.005,z,.17,.182,ch,0,61,'y',12); cyl(x,Y+.01,z,.06,.184,bl,0,62,'y',8); }; for(const [x,z,n] of[[-1.32,-.38,3],[-1.32,.38,2],[-.62,-.38,2],[-.62,.38,3],[-.04,0,1]]) for(let i=0;i<n;i++) tay(x,y+.1+i*.19,z); }
  if(opt===4){ // gerai burger
    b.box(-.72,y+.28,0,1.7,.52,1.42,'#e2433f',0,60); b.box(-.72,y+.55,0,1.76,.04,1.5,ch,0,61); b.box(-.72,y+.3,.716,1.3,.3,.012,'#fff1c4',0,62); for(let i=0;i<4;i++) for(const s of S) b.box(-1.5+(i>>1)*1.56,y+.9,(i&1?1:-1)*.66,.04,.7,.04,ch,0,63); for(let i=0;i<10;i++) b.box(-1.57+i*.19,y+1.28,0,.19,.05,1.72,i%2?'#fffaf0':'#e2433f',0,64+i%2); for(let i=0;i<10;i++) for(const s of S) b.box(-1.57+i*.19,y+1.2,s*.86,.19,.13,.02,i%2?'#fffaf0':'#e2433f',0,64+i%2); b.box(-.4,y+.6,-.1,.7,.07,.7,'#2a2933',0,66); for(const z of[-.3,0,.2]) cyl(-.4,y+.65,z,.09,.04,'#7a3b1e',0,67); cyl(-1.2,y+.61,.2,.2,.08,'#e0a04a',0,68); cyl(-1.2,y+.66,.2,.21,.03,'#6cc24a',0,69); cyl(-1.2,y+.7,.2,.19,.05,'#7a3b1e',0,70); b.add(new T.SphereGeometry(.2,12,6,0,6.3,0,1.57).translate(-1.2,y+.72,.2),'#e0a04a',0,71); }
  if(opt===5){ peti(-1.24,0,.82,1.36,.24); peti(-.26,0,.86,1.36,.24); const W=['#ff5f8f','#ffd257','#ff8a1f','#b48bff','#ffffff','#ff4a4a']; for(let i=0;i<6;i++) for(let j=0;j<4;j++){ const x=-1.52+i*.3, z=-.5+j*.33, h=.3+((i*7+j*5)%4)*.07; cyl(x,y+h/2+.05,z,.018,h,'#3f8a3f',0,72); bola(x,y+h*.55,z,.12,(i+j)%2?'#4fae4a':'#3c8f45',73+(i+j)%2); bola(x,y+h+.1,z,.095,W[(i*3+j)%6],75+(i*3+j)%6); } }
  if(opt===6){ // sofa lepak
    b.box(-.3,y+.16,0,.62,.26,1.36,'#2f7a86',0,60); b.box(-.0,y+.42,0,.2,.56,1.36,'#37909e',0,61); for(const s of S) b.box(-.3,y+.3,s*.62,.6,.3,.16,'#2a6a75',0,62); for(const s of S) b.box(-.36,y+.31,s*.27,.46,.08,.5,'#48aab8',0,63); b.box(-1.05,y+.16,0,.46,.05,.74,kayu,0,64); for(const s of S) for(const q of S) b.box(-1.05+s*.18,y+.07,q*.3,.05,.14,.05,kd,0,65); cyl(-1.05,y+.24,.12,.05,.1,'#e2433f',0,66); cyl(-1.5,y+.45,-.5,.02,.88,ch,0,67); cyl(-1.5,y+.92,-.5,.2,.22,'#ffe9a8',2,68,'y',12,.12); b.box(-.28,y+.42,.34,.1,.24,.26,'#ffc02e',0,69); }
  if(opt===7){ // enjin jet
    for(const s of S) for(const x of[-1.3,-.3]) b.box(x,y+.16,s*.3,.1,.32,.08,gr,0,60); cyl(-.76,y+.52,0,.34,1.3,ch,0,61,'x',18); cyl(-1.46,y+.52,0,.24,.2,'#8f98ad',0,62,'x',18,.33); cyl(-1.62,y+.52,0,.25,.16,gr,0,63,'x',18); cyl(-1.71,y+.52,0,.2,.02,'#ff7a1c',2,64,'x',18); cyl(-1.722,y+.52,0,.11,.02,'#fff1c4',2,65,'x',14); cyl(-.06,y+.52,0,.38,.16,'#e2433f',0,66,'x',18); cyl(.03,y+.52,0,.31,.02,bl,0,67,'x',18); for(let i=0;i<9;i++){ const g=i/9*6.283; b.box(.045,y+.52+Math.cos(g)*.17,Math.sin(g)*.17,.02,.24,.05,'#8f98ad',0,68,(X,Y,Z)=>{ const u=Y-(y+.52+Math.cos(g)*.17), v=Z-Math.sin(g)*.17; return [X,y+.52+Math.cos(g)*(.17+u)-Math.sin(g)*v,Math.sin(g)*(.17+u)+Math.cos(g)*v]; }); } bola(.06,y+.52,0,.07,'#ffc02e',69); for(const x of[-.35,-.75,-1.15]) cyl(x,y+.52,0,.352,.04,gr,0,70,'x',18); }
  if(opt===8){ const isi=[['#4fae4a',.1],['#ff7a1c',.075],['#e2433f',.08],['#8fd14a',.1],['#6a3f9e',.085],['#ffd257',.08]]; [[-1.36,-.37],[-1.36,.37],[-.74,-.37],[-.74,.37],[-.12,-.37],[-.12,.37]].forEach(([x,z],k)=>{ peti(x,z); const [c,r]=isi[k]; for(let i=0;i<3;i++) for(let j=0;j<4;j++) bola(x-.15+i*.15,y+.2+((i+j)%2)*.04,z-.2+j*.135,r,c,72+k); }); }
  if(opt===9){ // timbunan durian
    const dr=(x,Y,z)=>{ const g=new T.IcosahedronGeometry(.17,1), p=g.attributes.position; for(let i=0;i<p.count;i++){ const k=Math.round((p.getX(i)*31+p.getY(i)*57+p.getZ(i)*83)*50)%2?1.18:.94; p.setXYZ(i,p.getX(i)*k*1.12,p.getY(i)*k,p.getZ(i)*k); } g.computeVertexNormals(); g.translate(x,Y,z); b.add(g,((x*10+z*7)|0)%2?'#8a9a34':'#a2ad3c',0,70+(Math.abs(x*10+z*7)|0)%3); b.box(x,Y+.2,z,.03,.09,.03,'#5a4020',0,74); }; for(let i=0;i<5;i++) for(let j=0;j<4;j++) dr(-1.44+i*.37,y+.16,-.52+j*.35); for(let i=0;i<4;i++) for(let j=0;j<3;j++) dr(-1.26+i*.37,y+.42,-.35+j*.35); for(let i=0;i<3;i++) for(let j=0;j<2;j++) dr(-1.07+i*.37,y+.67,-.17+j*.35); }
  if(opt===10){ const W=['#2f7fe8','#e2433f','#37a05a','#ff8a1c']; for(let i=0;i<5;i++) for(let j=0;j<4;j++){ if(i===4&&j%3===0) continue; const x=-1.46+i*.37, z=-.51+j*.34, c=W[(i+j)%4]; cyl(x,y+.23,z,.15,.42,c,0,60+(i+j)%4); cyl(x,y+.47,z,.08,.08,c,0,60+(i+j)%4); cyl(x,y+.54,z,.09,.04,gr,0,66,'y',8); } }
  if(opt===11){ const kt=(x,Y,z,w,h,d,c='#c99a5f')=>{ b.box(x,y+Y+h/2,z,w,h,d,c,0,60+((x*9+z*5)|0&1)); b.box(x,y+Y+h/2,z,w*.16,h+.006,d+.006,'#efe3c4',0,63); }; kt(-1.3,0,-.34,.62,.46,.66); kt(-1.32,0,.36,.56,.36,.62,'#b98552'); kt(-.62,0,-.3,.6,.56,.74,'#b98552'); kt(-.62,0,.42,.6,.4,.5); kt(0,0,0,.46,.5,1.2); kt(-1.28,.46,-.3,.44,.3,.46,'#d8ab70'); kt(-.6,.56,-.26,.4,.28,.44); kt(-.62,.4,.42,.4,.26,.38,'#d8ab70'); }
  if(opt===12){ // motosikal kecil diikat
    const r=.27, rd=x=>{ const g=new T.TorusGeometry(r,.06,8,20); g.translate(x,y+.33,0); b.add(g,bl,0,60); for(let i=0;i<4;i++){ const q=new T.BoxGeometry(r*2,.02,.02); q.rotateZ(i*.785); q.translate(x,y+.33,0); b.add(q,ch,0,61); } cyl(x,y+.33,0,.06,.1,ch,0,62,'z'); }, bar=(x1,y1,x2,y2,w,c,p,z=0)=>{ const l=Math.hypot(x2-x1,y2-y1), g=new T.BoxGeometry(l,w,w); g.rotateZ(Math.atan2(y2-y1,x2-x1)); g.translate((x1+x2)/2,y+(y1+y2)/2,z); b.add(g,c,0,p); }; rd(-1.28); rd(-.14); for(const s of S){ bar(-.14,.33,-.34,.86,.035,ch,63,s*.09); bar(-1.28,.33,-.86,.42,.04,gr,64,s*.09); } bar(-.86,.4,-.4,.76,.1,'#e2433f',65); b.box(-.72,y+.4,0,.36,.3,.24,'#8f98ad',0,66); b.box(-.62,y+.76,0,.44,.17,.26,'#e2433f',0,67); b.box(-1.1,y+.8,0,.6,.09,.24,bl,0,68); b.box(-1.36,y+.68,0,.3,.06,.2,'#e2433f',0,69); b.box(-.34,y+.92,0,.04,.04,.62,ch,0,70); for(const s of S) b.box(-.36,y+.92,s*.32,.05,.055,.14,bl,0,71); cyl(-.22,y+.78,0,.1,.08,'#fff1c4',2,72,'x'); for(const s of S) for(const x of[-1.1,-.4]) b.box(x,y+.42,s*.42,.03,.03,.74,'#ffc02e',0,73,(X,Y,Z)=>[X,Y+.34-Math.abs(Z)*.8,Z]); }
  if(opt===13){ // kanopi kanvas
    const P=[], n=10, w=.8, h=.92; for(let i=0;i<=n;i++){ const g=Math.PI*i/n; P.push([-Math.cos(g)*w,y+.62+Math.pow(Math.sin(g),.7)*(h-.42)]); } const o=[[-w,1.09],...P,[w,1.09]], q=o.slice().reverse().map(([u,v])=>[u*.95,Math.max(1.09,v-.035)]); const g=ext([...o,...q],-.95,.95); g.rotateY(Math.PI/2); g.translate(-.72,0,0); b.add(g,'#4f7a52',0,60); for(let i=0;i<5;i++){ const k=ext([...o.map(([u,v])=>[u*1.012,v+.012]),...q],-.02,.02); k.rotateY(Math.PI/2); k.translate(-1.62+i*.45,0,0); b.add(k,'#3a5c3e',0,61); } b.box(.18,1.3,0,.02,.42,1.5,'#456b48',0,62); b.box(-1.2,1.0,-.2,.5,.4,.6,kayu,0,63); b.box(-1.24,.96,.42,.4,.32,.4,'#c99a5f',0,64); }
  if(opt===14){ // pembesar suara
    const W=['#ff3f8e','#38f0ff','#ffd23a']; for(const s of S){ b.box(-.62,y+.52,s*.42,1.3,1.02,.6,bl,0,60); for(const [x,q,r] of[[-.94,.32,.22],[-.36,.32,.22],[-.94,.76,.15],[-.36,.76,.15]]){ cyl(x,y+q,s*.73,r,.03,gr,0,61,'z',16); cyl(x,y+q,s*.745,r*.82,.03,'#22212a',0,62,'z',16); cyl(x,y+q,s*.755,r*.34,.04,ch,0,63,'z',12); } for(let i=0;i<8;i++) b.box(-1.2+i*.166,y+1.06,s*.7,.12,.04,.04,W[i%3],2,64+i%3); } for(const s of S){ cyl(-1.3,y+.3,s*.4,.2,.03,gr,0,61,'x',16); cyl(-1.32,y+.3,s*.4,.15,.03,'#22212a',0,62,'x',16); } b.box(-.6,y+.3,0,.9,.5,.24,'#2f2d3a',0,66); bola(-.6,y+1.2,0,.17,'#e8ecff',67,1); cyl(-.6,y+1.0,0,.02,.3,gr,0,68); }
  if(opt===15){ // akuarium
    b.box(-.72,y+.06,0,1.76,.12,1.42,bl,0,60); b.box(-.72,y+.16,0,1.68,.08,1.34,'#e6cf8f',0,61); b.box(-.72,y+.48,0,1.68,.6,1.34,'#2b8fc4',0,62); for(const s of S) for(const q of S) b.box(-.72+s*.86,y+.48,q*.69,.05,.76,.05,bl,0,63); b.box(-.72,y+.86,0,1.78,.05,1.44,bl,0,64); b.box(-.72,y+.79,0,1.68,.014,1.34,'#c9f2ff',2,65); const ik=(x,Y,z,c,k=1)=>{ for(const s of S){ const g=new T.SphereGeometry(.11*k,10,8); g.scale(1.3,.8,.2); g.translate(x,y+Y,s*.685); b.add(g,c,2,66+(k*10|0)%4); b.add(ext([[x-.12*k,y+Y],[x-.24*k,y+Y+.08*k],[x-.24*k,y+Y-.08*k]],s*.685-.012,s*.685+.012),c,2,66); b.box(x+.08*k,y+Y+.02,s*.71,.022,.022,.01,bl,0,70); } }; ik(-1.2,.56,0,'#ff8a1c',1.2); ik(-.62,.38,0,'#ffd23a',1); ik(-.2,.62,0,'#ff5f8f',1.1); for(const s of S) for(const [x,h] of[[-1.42,.4],[-.92,.3],[-.02,.36]]) for(let i=0;i<4;i++) b.box(x+Math.sin(i*1.5)*.025,y+.22+i*h/4,s*.68,.04,h/4+.01,.02,'#37c06a',2,71); }
  return b.build(); }
const mrS='#e2433f';
// ---- set khas Kilas
const WKL={kilas:['#e2333d','#ffc02e'],kabus:['#ff7a2a','#f4e2b8'],badai:['#3f8cff','#e8edf5'],kapak:['#b6ff3a','#ff8a2a'],cengkerik:['#ff5a2a','#dfe3ea'],amuk:['#ff2436','#f4efe2'],chef:['#ff7a1c','#f4efe2']};
function fenderL(b,t,A,e,r1,c='#fff',m=1,pin){ const S=[-1,1], ax=t.ax, P0=t._L; ax.forEach((X,i)=>{ const Z=A.luar(X)+e+(1-i)*.02, RR=r1+.05+(1-i)*.03, a0=.2, N=20, ttk=(g,u)=>{ const r=.405+(RR-.405)*u, x=X+Math.cos(g)*r, y=Math.max(.13,P0.cy+Math.sin(g)*r), [q,yy]=P0.luar(x,y), k=u<.12?1:Math.pow(Math.cos((u-.12)/.88*Math.PI/2),.8), p=P0.geser(x,yy+(y-yy)*Math.min(1,k*.6),q); return [p[0],p[1],q+.012+(Z-q-.012)*k]; };
    for(const s of S){ const G=Array.from({length:N+1},(_,j)=>{ const g=-a0+(Math.PI+2*a0)*j/N; return [0,.12,.3,.5,.72,1].map(u=>{ const q=ttk(g,u); return [q[0],q[1],s*q[2]]; }); }); jaring(b,G,c,m,47,s>0); jaring(b,G.map(r=>[[r[0][0],r[0][1],s*.62],r[0]]),'#0b0b10',0,48,s>0); jaring(b,G.map(r=>[r[5],[r[5][0],r[5][1],r[5][2]-s*.05]]),c,m,47,s>0);
      for(const [w,bk] of[[G[0],s>0],[G[N],s<0]]) jaring(b,[w,w.map(q=>[q[0],q[1],s*.62])],c,m,47,bk);
      if(pin) for(let j=0;j<pin[0];j++){ const g=.35+(Math.PI-.7)*j/(pin[0]-1), q=ttk(g,.7); b.box(q[0],q[1],s*(q[2]+.012),.036,.036,.03,pin[1],0,49); } } }); }
const bawahB=(b,t)=>t.dw?{add:(g,c,m,p,f)=>b.add(g,m===1?t.dw:c,m===1?0:m,p,f),box:(x,y,z,w,h,d,c,m,p,f)=>b.box(x,y,z,w,h,d,m===1?t.dw:c,m===1?0:m,p,f),build:()=>b.build()}:b;
function kitKilas(b,t,opt,key){ b=bawahB(b,t); const A=alat(b,t,key), {S,a,d,L,mid,Zs,fz,rx,dpn,blk,sisi,papan,busur,baut,sirip}=A, bl='#15141b', gr='#45434f', ch='#dfe3ea', [mr,kn]=WKL[key], ax=t.ax, x0=fz(0), R=t.rear, cyl=(x,y,z,r,l,c,m,p,q='x',n=14)=>{ const g=new T.CylinderGeometry(r,r,l,n); if(q==='z') g.rotateX(Math.PI/2); if(q==='x') g.rotateZ(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,p); };
  const bibir=(o,c,y=.08,w=.9)=>{ dpn(-.2,o,y,y+.03,w,bl,0,45); dpn(o-.034,o+.004,y+.03,y+.044,w,c,0,46); }, sis=(e,c)=>{ sisi([[a-.02,.07],[d+.03,.07],[d,.1],[a-.02,.1]],e,bl,0,45); sisi([[a,.1],[d,.1],[d,.114],[a,.114]],e+.004,c,0,46,-1); }, isi=(e,y1=.24)=>sisi([[a-.02,.1],[d,.1],[d-.04,y1-.05],[a-.02,y1]],e,'#fff',1,47), blkR=(o,c,y=.12)=>{ const g=(X,Y,Z)=>[X+.16*Z*Z,Y,Z]; for(let i=0;i<8;i++){ const z=-.72+i*.2057; b.box(R-o/2+.09,y+.022,z,o+.2,.04,.206,bl,0,45,g); b.box(R-o-.01+.014,y+.048,z,.028,.014,.206,c,0,46,g); } }, ic=(w=.5)=>{ dpn(-.02,.055,.17,.37,w,bl,0,50); for(let i=0;i<5;i++) dpn(.05,.062,.195+i*.034,.207+i*.034,w-.05,'#8f98a8',0,51); }, bump=(o,y0=.13,y1=.42)=>{ dpn(-.2,o,.375,y1,.88,'#fff',1,45); dpn(-.2,o,y0,.375,.88,'#fff',1,45,0,.56); dpn(-.2,o-.02,y0,y0+.04,.6,'#fff',1,45); }, fin=(n,j,x,y,h,l)=>{ for(let i=0;i<n;i++) b.add(ext([[R+.08,y-h/2],[R-x-l*.6,y-h/2],[R-x-l*.4,y+h/2],[R+.08,y+h/2]],(i-(n-1)/2)*j-.011,(i-(n-1)/2)*j+.011),gr,0,50); }, P0=t._L, luas=(e,r1,c='#fff',m=1,pin)=>fenderL(b,t,A,e,r1,c,m,pin), gar=(e,c)=>ax.forEach((x,i)=>busur(x,.402,.42,e+(1-i)*.02+.004,c,0,46,.04,-1));
  if(opt===1){ bibir(.1,ch); sis(.05,ch); blkR(.05,ch); }
  if(opt===2){ luas(.1,.57,'#fff',1,[8,ch]); bump(.05); ic(.46); bibir(.13,ch); isi(.07); sis(.11,ch); blkR(.08,ch); }
  if(opt===3){ luas(.07,.53,bl,0); bump(.05); ic(.54); bibir(.26,mr,.075,.95); for(const z of[-.45,.45]) b.box(fz(z)+.14,.2,z,.025,.2,.025,ch,0,48); for(const s of S) for(let i=0;i<2;i++) b.box(fz(.84)-.1,.3+i*.14,s*.94,.28,.02,.2,i?bl:mr,0,49,(x,y,z)=>[x,y-(x-fz(.84)+.1)*.4,z]); isi(.06,.3); sis(.12,mr); blkR(.14,mr); fin(9,.17,-.07,.18,.22,.16); }
  if(opt===4){ // pasukan drift: muka dibuka, intercooler besar, palang paip
    luas(.11,.57,bl,0,[8,kn]); dpn(-.1,.03,.15,.42,.72,bl,0,50); b.box(x0+.07,.3,0,.07,.22,1.0,'#8f98a8',0,51); for(let i=0;i<6;i++) b.box(x0+.108,.215+i*.034,0,.01,.01,.98,gr,0,52); for(const s of S) cyl(x0+.05,.33,s*.56,.05,.16,ch,0,53,'z'); b.box(x0+.15,.44,0,.04,.04,1.24,kn,0,54); for(const s of S) b.box(x0+.03,.44,s*.6,.24,.04,.04,kn,0,54); b.box(x0+.15,.24,.4,.12,.05,.03,mr,0,55); bibir(.16,kn); isi(.07); sis(.12,kn); const x=R-.12; for(const y of[.28,.46]) b.box(x,y,0,.045,.045,1.36,kn,0,54); for(const s of S){ b.box(x,.37,s*.66,.045,.22,.045,kn,0,54); b.box(x+.09,.46,s*.66,.2,.045,.045,kn,0,54); } b.box(x+.05,.36,0,.03,.14,.8,'#8f98a8',0,51); }
  if(opt===5){ luas(.06,.52); bump(.06,.1,.42); dpn(0,.07,.17,.3,.5,bl,0,50); dpn(.05,.075,.115,.135,.87,ch,0,46); isi(.07,.28); sisi([[a,.1],[d,.1],[d,.118],[a,.118]],.078,ch,0,46,-1); b.box(R+.02,.24,0,.2,.26,1.74,'#fff',1,45); b.box(R-.085,.14,0,.02,.02,1.72,ch,0,46); gar(.06,ch); }
  if(opt===6){ luas(.09,.56,bl,0); for(const x of ax) for(const s of S) b.box(x-.5,.24,s*(A.luar(x)-.06),.02,.32,.28,mr,0,50); bump(.05,.17); ic(.46); b.box(x0+.03,.15,0,.34,.03,1.1,ch,0,52,(X,Y,Z)=>[X,Y+(X-x0-.03)*.6,Z]); for(const z of[-.36,-.12,.12,.36]){ cyl(x0+.1,.52,z,.1,.09,bl,0,53); cyl(x0+.15,.52,z,.08,.02,'#ffeeb0',2,24); } b.box(x0+.04,.42,0,.06,.04,1.0,gr,0,49); isi(.05); sis(.08,mr); blkR(.05,mr,.16); }
  if(opt===7){ const cy='#38f0ff', pk='#ff4fa3'; luas(.08,.55); bump(.06); dpn(0,.07,.17,.36,.56,bl,0,50); for(let i=-3;i<4;i++) b.box(fz(i*.15)+.078,.265,i*.15,.012,.15,.02,i%2?pk:cy,2,75); dpn(-.2,.14,.075,.105,.92,bl,0,45); dpn(.12,.146,.082,.098,.92,cy,2,74); isi(.06); sisi([[a-.02,.07],[d+.03,.07],[d,.1],[a-.02,.1]],.1,bl,0,45); for(const s of S) b.box(mid,.086,s*(Zs+.102),L-.02,.014,.014,s>0?cy:pk,2,s>0?74:75); ax.forEach((x,i)=>{ for(const s of S){ const n=14,P=[],Q=[]; for(let k=0;k<=n;k++){ const g=.1+(Math.PI-.2)*k/n; P.push([x+Math.cos(g)*.43,WR+.02+Math.sin(g)*.43]); Q.push([x+Math.cos(g)*.418,WR+.02+Math.sin(g)*.418]); } const Z=A.luar(x)+.085+(1-i)*.02; b.add(ext([...P,...Q.reverse()],s>0?Z:-Z-.01,s>0?Z+.01:-Z),s>0?cy:pk,2,s>0?74:75); } }); b.box(R-.05,.15,0,.26,.05,1.7,bl,0,45); b.box(R-.185,.15,0,.014,.02,1.66,pk,2,75); }
  if(opt===8){ // Naga Kilas: sisik emas dan misai
    luas(.1,.57,bl,0); gar(.1,kn); bump(.05); ic(.5); bibir(.18,kn); for(const s of S) for(let i=0;i<12;i++){ const g=i/11, u=.62+.34*Math.sin(g*2.4), w=.05*(1-g)+.014; b.box(x0-.02+.3*Math.sin(g*2.2),.44-.2*g+.1*Math.sin(g*3.1),s*u,.07,w,w,kn,0,49); } for(let i=-4;i<5;i++) if(i) b.add(ext([[-.035,0],[.035,0],[0,-.1]],-.02,.02).rotateY(Math.PI/2).translate(fz(i*.11)+.075,.38,i*.11),kn,0,53); for(let r=0;r<2;r++) for(let i=0;i<9;i++) sisi([[a+.04+i*.17+r*.085,.14+r*.09],[a+.2+i*.17+r*.085,.14+r*.09],[a+.12+i*.17+r*.085,.25+r*.09]],.05-r*.012,(i+r)%2?bl:kn,0,54+r); sis(.12,kn); blkR(.12,kn); fin(7,.2,-.07,.18,.2,.16); }
  if(opt===9){ // Kit Raja Touge
    luas(.13,.6,'#fff',1,[9,ch]); gar(.13,mr); bump(.08); ic(.56); for(const s of S){ dpn; b.add(ext([[fz(.74)-.1,.17],[fz(.74)+.1,.17],[fz(.74)+.06,.38],[fz(.74)-.1,.38]],s*.74-.09,s*.74+.09),bl,0,50); cyl(fz(.74)+.1,.275,s*.74,.07,.03,'#ffd23a',2,24); } bibir(.24,mr,.07,.97); for(const z of[-.5,.5]) b.box(fz(z)+.15,.2,z,.025,.22,.025,ch,0,48); for(const s of S) b.box(fz(.88)-.12,.44,s*.97,.3,.02,.2,bl,0,49,(x,y,z)=>[x,y-(x-fz(.88)+.12)*.42,z]); isi(.09,.3); sisi([[a+.02,.17],[a+.42,.16],[a+.3,.34],[a+.06,.44],[a+.02,.44]],.1,bl,0,48); sisi([[a+.06,.2],[a+.33,.19],[a+.25,.31],[a+.07,.38]],.106,'#fff',1,49); sis(.15,mr); b.box(R+.02,.34,0,.24,.16,1.76,'#fff',1,45); blkR(.16,mr,.13); fin(9,.17,-.05,.19,.24,.18); b.box(R-.105,.34,0,.02,.07,.2,'#ff2f3d',2,25); }
  return b.build(); }
function skirtKilas(b,t,opt,kit,key){ b=bawahB(b,t); const A=alat(b,t,key), k=A.L/1.96, f=(x,y,z)=>[A.a+(x+.96)*k,y,z-Math.sign(z)*(1.0-A.Zs-(kit?.05:0))]; return skirtMatahari({add:(g,c,m,p)=>b.add(g,c,m,p,f),box:(x,y,z,w,h,d,c,m,p)=>b.box(x,y,z,w,h,d,c,m,p,f),build:()=>b.build()},t,opt,'matahari'); }
const SPKL=[3,4,6,13,14,15];
function sayapKilas(b,t,opt,key){ const R=t.rear, S=[-1,1], bl='#15141b', gr='#45434f', mr=WKL[key][0], ch='#dfe3ea', bilah=(x,y,w,h,c,m=0,p=43)=>b.add(ext([[x+h,y-.01],[x+h*.3,y+.035],[x-h,y+.09],[x-h,y+.066],[x+h*.3,y-.004]],-w,w),c,m,p);
  if(opt===3){ for(const s of S){ b.box(R+.3,1.14,s*.5,.12,.48,.035,bl,0,41,(x,y,z)=>[x-(y-.92)*.35,y,z]); b.add(ext([[R+.36,1.3],[R-.22,1.34],[R-.26,1.62],[R+.3,1.5]],s*.93-.015,s*.93+.015),bl,0,42); } bilah(R+.06,1.38,.92,.24,'#fff',1); bilah(R-.16,1.5,.92,.08,mr); }
  if(opt===4){ b.add(ext([[R+.42,.9],[R+.02,1.08],[R-.1,1.1],[R-.07,1.05],[R+.02,.87]],-.8,.8),'#fff',1,43); b.box(R-.09,1.085,0,.03,.02,1.56,mr,0,44); }
  if(opt===6){ for(const s of S) b.add(ext([[R+.6,.91],[R+.1,1.24],[R-.08,1.25],[R+.02,.9]],s*.72-.018,s*.72+.018),'#fff',1,43); b.box(R-.03,1.2,0,.12,.03,1.42,bl,0,44); }
  if(opt===13){ for(const s of S) b.box(R+.24,1.02,s*.62,.16,.22,.05,'#fff',1,41); b.add(ext([[R+.42,1.12],[R+.05,1.19],[R-.08,1.18],[R-.06,1.13],[R+.2,1.09]],-.76,.76),'#fff',1,43); b.box(R-.09,1.155,0,.02,.03,.5,'#ff2a36',2,72); }
  if(opt===14){ for(const s of S) b.add(ext([[R+.62,.9],[R+.5,.9],[R+.16,1.52],[R-.06,1.58],[R-.06,1.54],[R+.2,1.44]],s*.48-.018,s*.48+.018),bl,0,41); bilah(R-.02,1.46,.95,.24,'#fff',1); for(const s of S) b.add(ext([[R+.28,1.34],[R-.3,1.36],[R-.34,1.62],[R+.24,1.52]],s*.96-.014,s*.96+.014),mr,0,42); }
  if(opt===15){ for(const s of S){ b.box(R+.28,1.06,s*.56,.12,.3,.035,bl,0,41); b.add(ext([[R+.4,1.12],[R-.2,1.14],[R-.28,1.68],[R+.24,1.6]],s*.9-.015,s*.9+.015),'#fff',1,42); } bilah(R+.1,1.18,.89,.22,bl); bilah(R+.0,1.46,.89,.2,bl); b.box(R-.2,1.552,0,.02,.02,1.76,mr,0,44); }
  return b.build(); }
const EKZ={};
function bonetKilas(b,t,opt,key){ const L=t._L||(carBody(key),t._L), c0=t.nose[0][0]+.08, c1=t.front-.3, mx=x=>c0+(x-.92)*(c1-c0)/.94, S=[-1,1], at=x=>L.ya(mx(x),0), bl='#15141b', gr='#45434f', ch='#dfe3ea', [mr,kn]=WKL[key];
  // panel ikut lengkung bonet: tak terkeluar di bucu dan badan tak tembus
  const kep=(x0,x1,h,z0,z1,c,m,p,tir=.12)=>{ const n=10, k=Math.max(1,Math.ceil((z1-z0)/.12)), T2=(u,z,d)=>{ const x=mx(x0+(x1-x0)*u), lm=L.zm(x)-.03, w=Math.max(-lm,Math.min(lm,z*(1-tir*u))); return L.geser(x,L.ya(x,w)+d,w); }, H=u=>h(u)+.012; const G=Array.from({length:n+1},(_,i)=>Array.from({length:k+1},(_,q)=>T2(i/n,z0+(z1-z0)*q/k,H(i/n)))); jaring(b,G,c,m,p,true);
    const tepi=[...G.map((r,i)=>[r[0],T2(i/n,z0,-.02)]),...G[n].map((q,i)=>[q,T2(1,z0+(z1-z0)*i/k,-.02)]),...G.map((r,i)=>[r[k],T2(i/n,z1,-.02)]).reverse(),...G[0].map((q,i)=>[q,T2(0,z0+(z1-z0)*i/k,-.02)]).reverse()]; jaring(b,tepi,c,m,p,false); };
  const bil=(x,z,w,c,p,l=.07)=>{ const X0=mx(x), n=Math.max(1,Math.ceil(w/.16)); for(let i=0;i<n;i++) b.box(X0,.022,z-w/2+w*(i+.5)/n,l,.03,w/n,c,0,p,(X,Y,Z)=>{ const lm=L.zm(X0)-.03, q=Math.max(-lm,Math.min(lm,Z)); return L.geser(X,L.ya(X0,q)+Y+.008-(X-X0)*.4,q); }); }, cyl=(x,y,z,r,l,c,m,p,q='y',n=14)=>{ const g=new T.CylinderGeometry(r,r,l,n); if(q==='z') g.rotateX(Math.PI/2); if(q==='x') g.rotateZ(Math.PI/2); g.translate(mx(x),y+(L.ya(mx(x),Math.min(Math.abs(z),L.zm(mx(x))-.05))-at(x)),z); b.add(g,c,m,p); };
  if(opt===1){ kep(.98,1.5,u=>.1-.075*u,-.3,.3,'#fff',1,60,.3); b.box(.975,at(.98)+.05,0,.02,.075,.52,'#07070a',0,61); kep(1.0,1.48,u=>.104-.074*u,-.012,.012,mr,0,46); }
  if(opt===2){ kep(.92,1.86,()=>.014,-.7,.7,'#1d1c23',0,60,.08); for(let i=0;i<7;i++) kep(.94,1.84,()=>.017,-.62+i*.2,-.6+i*.2,'#2c2a34',0,61,.08); for(const x of[.98,1.8]) for(const s of S) cyl(x,at(x)+.02,s*.54,.03,.02,ch,0,62); }
  if(opt===3){ kep(1.04,1.6,()=>.012,-.34,.34,bl,0,60,.2); for(let i=0;i<5;i++) bil(1.1+i*.11,0,.58-i*.03,i%2?gr:bl,61+i); }
  if(opt===4){ // bonet dibuka: enjin empat silinder dan turbo besar
    kep(.95,1.78,()=>.01,-.56,.56,'#0c0c10',0,60,.1); const y=at(1.35); b.box(1.32,y+.07,.06,.66,.16,.26,gr,0,61); b.box(1.32,y+.17,.06,.62,.06,.22,mr,0,62); for(let i=0;i<4;i++) cyl(1.1+i*.15,y+.21,.06,.03,.03,ch,0,63); for(let i=0;i<4;i++) b.box(1.1+i*.15,y+.09,-.16,.05,.05,.22,ch,0,64); cyl(1.34,y+.13,-.36,.15,.1,'#8f98a8',0,65,'x',18); cyl(1.42,y+.13,-.36,.1,.08,ch,0,66,'x',18); cyl(1.465,y+.13,-.36,.075,.012,'#07070a',0,67,'x',16); cyl(1.24,y+.13,-.36,.12,.08,'#7a4a2a',0,68,'x',16); b.box(1.56,y+.12,.34,.36,.07,.07,ch,0,69); }
  if(opt===5) for(const s of S){ kep(1.06,1.6,u=>.055-.04*u,s>0?.2:-.46,s>0?.46:-.2,'#fff',1,60,.15); for(let i=0;i<3;i++) bil(1.13+i*.12,s*.31,.18,bl,61+i,.06); }
  if(opt===6) for(let i=0;i<8;i++) bil(.98+i*.11,0,1.16-i*.05,i%2?gr:bl,60+i,.06);
  if(opt===7){ kep(.95,1.84,()=>.014,-.66,.66,'#1b0d10',0,60,.1); for(let i=-3;i<4;i++) kep(1.0,1.78-Math.abs(i)*.1,u=>.02+.03*Math.sin(u*3.1),i*.17-.03,i*.17+.03,i%2?'#ffb52e':'#ff4a1c',2,70+(i&1),.25); cyl(1.2,at(1.2)+.12,.0,.1,.2,ch,0,62); cyl(1.2,at(1.2)+.225,0,.08,.02,'#ff7a1c',2,72); }
  return b.build(); }
function bumbungKilas(b,t,opt){ const S=[-1,1], bl='#15141b', y=1.285;
  if(opt===2){ b.add(ext([[-.1,y-.02],[-.16,y+.13],[-.3,y+.14],[-.78,y+.0],[-.78,y-.05]],-.2,.2),'#fff',1,70); b.box(-.115,y+.055,0,.03,.09,.32,'#07070a',0,71,(X,Y,Z)=>[X-(Y-y-.055)*.4,Y,Z]); }
  if(opt===5) for(let i=-4;i<5;i++) b.add(ext([[-.76,y-.02],[-.94,y-.05],[-.93,y+.07]],i*.13-.01,i*.13+.01),bl,0,70);
  return b.build(); }
// ---- Part berasingan: setiap satu boleh dicampur bebas pada semua kereta. w = warna part pilihan pemain
export const PARTS=['bd','kd','fd','ss','bb','mk','ak'];
function partGeo(key,slot,opt,ada,w){ const t=TYPES[key], b=new Builder(), A=alat(b,t,key), {S,a,d,L,mid,Zs,fz,dpn,at,busur,baut,kotak}=A, X0=Math.min(...[0,.15,.3,.45,.6].map(A.rx)), rx=z=>X0+Math.min(.16,Math.max(0,A.rx(.74)-X0))*Math.pow(Math.min(1,Math.abs(z)/.74),2.4), blk=(o1,o2,y0,y1,wd,c,m,p)=>{ const n=14; for(let i=0;i<n;i++){ const z0=-wd+2*wd*i/n; b.add(ext([[0,y0],[1,y0],[1,y1],[0,y1]],z0,z0+2*wd/n),c,m,p,(x,y,z)=>[rx(z)-(x>.5?o1:o2),y,z]); } }, R=t.rear, F=t.front, ax=t.ax, bl='#15141b', gr='#4a4856', ch='#dfe3ea', M=w||'#e2333d', K=w||'#ffc02e', o0=ada?.12:0, e0=ada?.07:0, P0=t._L;
  const cyl=(x,y,z,r,l,c,m,p,q='x',n=12)=>{ const g=new T.CylinderGeometry(r,r,l,n); if(q==='z') g.rotateX(Math.PI/2); if(q==='x') g.rotateZ(Math.PI/2); g.translate(x,y,z); b.add(g,c,m,p); }, kon=(x,y,z,r,l,dir,c,m,p,n=6)=>{ const g=new T.ConeGeometry(r,l,n); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...dir).normalize())); g.translate(x,y,z); b.add(g,c,m,p); }, paip=(L,r,c,m,p,n=8)=>{ const v=L.map(q=>new T.Vector3(...q)); b.add(new T.TubeGeometry(new T.CatmullRomCurve3(v),Math.max(6,v.length*4),r,n,false),c,m,p); };
  const zs=(x,y)=>P0?P0.zs(x,y):Zs, tepi=(pts,e,c,m,p,tb=.03)=>{ for(const s of S) b.add(ext(pts,s>0?0:-1,s>0?1:0),c,m,p,(x,y,q)=>[x,y,s*(zs(x,y)-tb+Math.abs(q)*(tb+e))]); }, neo=c=>w||c;
  const fender=(e,r1,c,m,pin)=>{ if(P0) return fenderL(b,t,A,e,r1,c,m,pin); ax.forEach((x,i)=>{ busur(x,.405,r1,e+(1-i)*.015,c,m,47,.14); if(pin) baut(x,(r1+.415)/2+.01,e+(1-i)*.015+.006,pin[0],pin[1]); }); }, gar=(e,c,m=0,p=46,q=.004)=>ax.forEach((x,i)=>busur(x,.402,.422,e+(1-i)*(P0?.02:.015)+q,c,m,p,.04,-1));
  if(slot==='bd'){ const bibir=(o,y,wd,c,tir=0,naik=0)=>{ dpn(-.22,o0+o,y,y+.03,wd,bl,0,45,naik,0,tir); dpn(o0+o-.034,o0+o+.004,y+.03,y+.045,wd,c,0,46,naik,0,tir); }, rod=(z,o)=>b.box(fz(z)+o0+o,.2,z,.022,.2,.022,ch,0,48);
    if(opt===1) bibir(.07,.08,.84,M);
    if(opt===2) bibir(.2,.075,.9,M);
    if(opt===3){ bibir(.22,.075,.92,M); for(const z of[-.42,.42]) rod(z,.14); for(const s of S) b.add(ext([[-.22,.08],[.2,.08],[.12,.24],[-.22,.27]],s*.92-.012,s*.92+.012),bl,0,50,(x,y,z)=>[fz(.8)+o0+x,y,z]); }
    if(opt===4){ bibir(.08,.075,.88,M,.17); b.add(ext([[-.1,.1],[.16,.1],[-.02,.3]],-.014,.014),bl,0,50,(x,y,z)=>[fz(0)+o0+x+.05,y,z]); }
    if(opt===5){ bibir(.22,.06,.92,M); dpn(-.1,o0+.13,.145,.168,.84,bl,0,50); dpn(o0+.1,o0+.135,.168,.18,.84,M,0,51); for(const z of[-.6,-.2,.2,.6]) b.box(fz(z)+o0+.06,.115,z,.14,.07,.018,gr,0,52); }
    if(opt===6){ bibir(.16,.075,.94,M,0,.13); for(const s of S) b.add(ext([[-.2,.13],[.2,.13],[.16,.3],[-.16,.34]],s*.94-.014,s*.94+.014),M,0,50,(x,y,z)=>[fz(.8)+o0+x,y,z]); }
    if(opt===7){ bibir(.12,.08,.86,bl); for(let i=-3;i<4;i++) kon(fz(i*.22)+o0+.17,.115,i*.22,.035,.15,[1,.25,0],w||'#f4ecd6',0,50); }
    if(opt===8){ for(const y of[.13,.27]) dpn(o0+.1,o0+.14,y,y+.035,.72,w||ch,0,50); for(let i=-4;i<5;i++) b.box(fz(i*.17)+o0+.16,.2,i*.17,.03,.22,.035,w||ch,0,51,(x,y,z)=>[x-(y-.2)*.4,y,z]); }
    if(opt===9){ bibir(.32,.075,.98,M); for(const z of[-.9,-.45,.45,.9]) b.add(ext([[-.1,.1],[.28,.1],[.22,.2],[-.1,.25]],z-.012,z+.012),bl,0,50,(x,y,q)=>[fz(z*.85)+o0+x,y,q]); for(const z of[-.3,.3]) rod(z,.2); }
    if(opt===10){ dpn(-.22,o0+.15,.07,.1,.9,bl,0,45); dpn(o0+.13,o0+.162,.078,.094,.9,neo('#38f0ff'),2,74); }
    if(opt===11){ dpn(-.22,o0+.24,.07,.082,.95,'#8a5a2c',0,45); dpn(-.22,o0+.235,.082,.095,.95,w||'#d3a263',0,46); dpn(-.22,o0+.24,.095,.107,.95,'#a87338',0,47); for(const z of[-.35,.35]) b.box(fz(z)+o0+.12,.2,z,.02,.2,.02,ch,0,48); for(const z of[-.7,0,.7]) b.box(fz(z)+o0+.12,.112,z,.03,.01,.03,ch,0,48); }
    if(opt===12){ dpn(-.22,o0+.13,.075,.105,.88,bl,0,45); for(let i=-6;i<7;i++) b.add(ext([[0,-.055],[.09,0],[0,.055]],0,.02).rotateX(-Math.PI/2),w||ch,0,50,(x,y,z)=>[fz(i*.13)+o0+.12+x,.09+y,i*.13+z]); } }
  if(slot==='kd'){ const bil=(n,y0,jr,l,wd,c,sr=.42)=>{ for(const s of S) for(let i=0;i<n;i++){ const X=fz(.74)+o0-.13-i*.03; b.box(X,y0+i*jr,s*.83,l,.02,wd,typeof c==='function'?c(i):c,0,49+i,(x,y,z)=>[x,y-(x-X)*sr,z]); b.add(ext([[-l/2,-.02],[l/2,-.02],[l/2-.03,.05],[-l/2,.06]],s*(.83+wd/2)-.008,s*(.83+wd/2)+.008),bl,0,53+i,(x,y,z)=>[X+x,y0+i*jr+y-x*sr,z]); } };
    if(opt===1) bil(1,.34,0,.3,.2,bl);
    if(opt===2) bil(2,.27,.14,.28,.2,bl);
    if(opt===3) bil(3,.22,.105,.26,.18,i=>i===1?M:bl);
    if(opt===4) bil(1,.33,0,.42,.3,M,.5);
    if(opt===5) for(const s of S) for(let j=0;j<2;j++) paip(Array.from({length:7},(_,i)=>{ const u=i/6; return [fz(.7)+o0+.02-u*.42,.24+j*.13+u*u*.18,s*(.76+Math.sin(u*2.4)*.13)]; }),.022,j?M:bl,0,49+j,6);
    if(opt===6) for(const s of S) for(let i=0;i<8;i++){ const u=i/7; b.box(fz(.62)+o0+.02+.1*Math.sin(u*2.6),.24+u*.3,s*(.74+.13*Math.sin(u*2.6)),.07*(1-u*.8),.05,.07*(1-u*.8),w||'#f4ecd6',0,49); }
    if(opt===7) bil(5,.2,.075,.18,.16,i=>i%2?M:bl,.3);
    if(opt===8){ bil(2,.27,.14,.3,.2,i=>i?neo('#ff4fa3'):bl); for(const s of S) b.box(fz(.74)+o0-.02,.225,s*.83,.012,.016,.2,neo('#ff4fa3'),2,75); } }
  if(slot==='fd'){ const e=e0;
    if(opt===1) fender(.035+e,.47,bl,0);
    if(opt===2) fender(.09+e,.55,bl,0,[8,w||ch]);
    if(opt===3) fender(.09+e,.55,'#fff',1,[8,w||ch]);
    if(opt===4){ fender(.085+e,.57,'#fff',1); }
    if(opt===5){ fender(.15+e,.62,'#fff',1,[10,w||ch]); gar(.15+e,M); }
    if(opt===6){ ax.forEach((x,i)=>{ kotak(x,.08+e,'#fff',1,47); for(const s of S) for(const [u,v] of[[-.36,.77],[0,.79],[.36,.77],[-.54,.55],[.54,.55]]) b.box(x+u,v,s*(A.luar(x)+.085+e),.035,.035,.02,w||ch,0,49); }); }
    if(opt===7){ fender(.08+e,.55,bl,0); gar(.08+e,M); fender(.05+e,.61,'#fff',1); }
    if(opt===8){ fender(.1+e,.55,'#fff',1); for(const s of S) for(let i=0;i<4;i++) b.add(ext([[-.03,-.05],[.05,-.05],[.09,.05],[.01,.05]],s*(A.luar(ax[1])+.1+e)-.012,s*(A.luar(ax[1])+.1+e)+.012),i%2?M:bl,0,50,(x,y,z)=>[ax[1]-.2+i*.13+x,.835+y*.6-Math.abs(i-1.5)*.012,z-s*.015]); gar(.1+e,bl); }
    if(opt===9){ fender(.06+e,.52,bl,0); ax.forEach((x,i)=>{ for(const s of S){ b.box(x-.47,.2,s*(A.luar(x)-.06+e),.018,.3,.28,M,0,50); b.box(x-.482,.12,s*(A.luar(x)-.06+e),.01,.04,.2,ch,0,51); } }); }
    if(opt===10){ fender(.08+e,.54,bl,0); gar(.08+e,neo('#38f0ff'),2,74,.008); }
    if(opt===11) fender(.1+e,.57,M,0,[8,ch]);
    if(opt===12){ fender(.08+e,.55,bl,0); ax.forEach((x,i)=>{ for(const s of S) for(let k=0;k<7;k++){ const g=.35+(Math.PI-.7)*k/6; kon(x+Math.cos(g)*.48,WR+.02+Math.sin(g)*.48,s*(A.luar(x)+.12+e),.03,.13,[Math.cos(g)*.3,Math.sin(g)*.3,s],w||ch,0,49); } }); } }
  if(slot==='ss'){ const xb=ax[0]+.5, xf=ax[1]-.5, y=.44;
    if(opt===1){ tepi([[xb+.02,.36],[xb+.34,.4],[xb+.3,.6],[xb+.02,.64]],.09,'#fff',1,50); tepi([[xb+.27,.42],[xb+.335,.43],[xb+.3,.585],[xb+.25,.59]],.094,'#07070a',0,51); }
    if(opt===2) for(let i=0;i<4;i++) tepi([[xf-.04-i*.075,.36],[xf-.0-i*.075,.36],[xf-.05-i*.075,.6],[xf-.09-i*.075,.6]],.03,i%2?M:bl,0,50+(i&1));
    if(opt===3){ tepi([[xb+.05,.42],[xf-.05,.36],[xf-.05,.385],[xb+.05,.45]],.1,bl,0,50); tepi([[xb+.05,.45],[xf-.05,.385],[xf-.05,.395],[xb+.05,.462]],.104,M,0,51); }
    if(opt===4) for(let i=0;i<3;i++) tepi([[xb+.1+i*.12,.34+i*.09],[xf-.08,.31+i*.09],[xf-.08,.33+i*.09],[xb+.1+i*.12,.365+i*.09]],.045,i===1?M:bl,0,50+i);
    if(opt===5) for(const s of S){ const x=xf-.12, z=zs(x,.5); b.box(x,.5,s*(z+.1),.2,.02,.24,M,0,50,(X,Y,Z)=>[X,Y-(X-x)*.3,Z]); b.box(x,.53,s*(z+.22),.22,.12,.014,bl,0,51); }
    if(opt===6){ for(const s of S) for(const x of[mid-.42,mid+.42]) b.box(x,.25,s*(zs(x,.3)+.05),.02,.22,.02,w||ch,0,50,(X,Y,Z)=>[X,Y,Z+s*(.25-Y)*.35]); tepi([[a,.1],[d,.1],[d,.125],[a,.125]],.14+e0,bl,0,51); }
    if(opt===7){ tepi([[xb+.02,.3],[xf-.02,.3],[xf-.02,.316],[xb+.02,.316]],.02,neo('#38f0ff'),2,74); tepi([[xb+.02,.56],[xb+.5,.36],[xb+.5,.376],[xb+.02,.58]],.02,neo('#38f0ff'),2,74); }
    if(opt===8){ tepi([[xb+.0,.24],[xb+.62,.3],[xb+.42,.56],[xb+.0,.7]],.12,'#fff',1,50); tepi([[xb+.34,.31],[xb+.6,.325],[xb+.43,.51],[xb+.26,.56]],.124,'#07070a',0,51); for(let i=0;i<2;i++) tepi([[xb+.36,.37+i*.07],[xb+.53-i*.05,.375+i*.07],[xb+.52-i*.05,.39+i*.07],[xb+.35,.385+i*.07]],.13,M,0,52); } }
  if(slot==='bb'){ const o=o0, fin=(n,j,h,l,c=gr)=>{ for(let i=0;i<n;i++){ const z=(i-(n-1)/2)*j, X=rx(z)-o; b.add(ext([[.1,.08],[-l,.08],[-l*.6,.08+h],[.1,.08+h]],z-.012,z+.012),typeof c==='function'?c(i):c,0,50,(x,y,q)=>[X+x,y,q]); } }, plat=(l,c,wd=.8)=>{ blk(-.15,o+l,.08,.11,wd,bl,0,45); blk(o+l-.02,o+l+.012,.11,.124,wd,c,0,46); };
    if(opt===1){ plat(.06,M,.78); fin(5,.22,.16,.14); }
    if(opt===2){ plat(.12,M,.82); fin(9,.17,.24,.22,i=>i%2?bl:gr); }
    if(opt===3){ plat(.16,M,.84); blk(-.1,o+.09,.2,.225,.74,bl,0,48); blk(o+.07,o+.1,.225,.238,.74,M,0,49); fin(5,.3,.26,.12); }
    if(opt===4){ const X=rx(.4)-o-.13; for(const q of[.24,.42]) cyl(X,q,0,.026,1.3,w||K,0,54,'z'); for(const s of S){ cyl(X,.33,s*.62,.026,.2,w||K,0,54,'y'); for(const q of[.24,.42]) b.box(X+.1,q,s*.45,.22,.035,.035,w||K,0,55); } cyl(X,.33,.0,.02,.18,w||K,0,54,'y'); }
    if(opt===5){ plat(.09,M,.8); fin(6,.22,.16,.15); const X=rx(0)-o-.06; b.box(X,.24,0,.06,.17,.15,bl,0,56); b.box(X-.032,.24,0,.012,.13,.11,'#ff2f3d',2,25); }
    if(opt===6){ for(const s of S){ const X=rx(.4)-o; b.box(X-.02,.2,s*.42,.2,.22,.44,bl,0,50); b.box(X-.125,.2,s*.42,.012,.16,.37,'#07070a',0,51); for(let i=-1;i<2;i++) b.box(X-.13,.2,s*.42+i*.11,.05,.16,.014,M,0,52); } plat(.05,M,.8); }
    if(opt===7){ blk(-.15,o+.3,.09,.115,.9,bl,0,45); blk(o+.28,o+.312,.115,.13,.9,M,0,46); for(const z of[-.4,.4]) b.box(rx(z)-o-.16,.22,z,.02,.22,.02,ch,0,48,(x,y,q)=>[x+(y-.22)*.6,y,q]); }
    if(opt===8){ blk(-.05,o+.012,.12,.36,.66,'#0b0b10',0,50); for(let i=0;i<4;i++) blk(o+.01,o+.02,.15+i*.055,.158+i*.055,.64,gr,0,51); const X=rx(.3)-o-.05; cyl(X,.25,0,.035,1.2,w||ch,0,54,'z'); for(const s of S){ b.box(X+.05,.25,s*.4,.12,.06,.05,w||ch,0,55); b.box(rx(.7)-o-.02,.25,s*.72,.05,.2,.05,M,0,56); } }
    if(opt===9){ blk(-.15,o+.1,.08,.11,.82,bl,0,45); blk(o+.09,o+.112,.088,.104,.82,neo('#ff4fa3'),2,75); fin(5,.24,.15,.14,bl); }
    if(opt===10){ const X=rx(0)-o-.14, tb=(r,l,c,m,p,x=0)=>cyl(X+x,.5,0,r,l,c,m,p,'x',18); tb(.27,.17,'#1b1a20',0,50); tb(.17,.18,w||ch,0,51,-.005); tb(.06,.2,bl,0,52,-.01); for(let i=0;i<5;i++){ const g=i*1.257; b.box(X-.096,.5+Math.sin(g)*.11,Math.cos(g)*.11,.01,.04,.04,bl,0,53); } b.box(X+.12,.5,0,.12,.1,.3,bl,0,54); } }
  if(slot==='mk'){ const o=o0;
    if(opt===1){ dpn(-.05,o+.03,.17,.4,.6,bl,0,50); dpn(o+.02,o+.05,.2,.37,.5,'#8f98a8',0,51); for(let i=0;i<5;i++) dpn(o+.045,o+.058,.215+i*.031,.222+i*.031,.49,gr,0,52); for(const s of S) cyl(fz(.55)+o+.03,.34,s*.57,.045,.12,w||ch,0,53,'z'); }
    if(opt===2){ for(const y of[.2,.42]) dpn(o+.13,o+.175,y,y+.045,.66,w||K,0,54); for(const s of S){ b.box(fz(.6)+o+.15,.33,s*.64,.045,.24,.045,w||K,0,54); for(const y of[.22,.44]) b.box(fz(.4)+o+.04,y,s*.42,.24,.04,.04,w||K,0,55); } }
    if(opt===3) for(const z of[-.42,-.14,.14,.42]){ const X=fz(z)+o+.1; b.box(X-.05,.42,z,.1,.04,.04,bl,0,49); cyl(X,.47,z,.105,.1,bl,0,53,'x',16); cyl(X+.052,.47,z,.085,.012,'#ffeeb0',2,24,'x',16); cyl(X+.056,.47,z,.115,.02,w||ch,0,54,'x',16); cyl(X+.066,.47,z,.088,.006,'#ffeeb0',2,24,'x',16); }
    if(opt===4){ dpn(o+.04,o+.12,.4,.5,.5,bl,0,53); for(let i=-4;i<5;i++) b.box(fz(i*.105)+o+.125,.45,i*.105,.012,.06,.085,'#f3f8ff',2,24); for(const s of S) b.box(fz(.4)+o+.04,.42,s*.4,.14,.05,.03,w||bl,0,54); }
    if(opt===5) for(const s of S){ const X=fz(.56)+o+.02; cyl(X,.27,s*.56,.095,.06,w||bl,0,53,'x',16); cyl(X+.032,.27,s*.56,.075,.01,'#ffd23a',2,24,'x',16); b.box(X+.04,.27,s*.56,.008,.02,.14,bl,0,54); b.box(X+.04,.27,s*.56,.008,.14,.02,bl,0,54); }
    if(opt===6){ dpn(-.04,o+.02,.17,.4,.58,'#0b0b10',0,50); for(let i=-5;i<6;i++) for(const k of[-1,1]) b.box(fz(i*.1)+o+.026,.285,i*.1,.01,.3,.012,w||gr,0,51,(x,y,z)=>[x,Math.max(.18,Math.min(.39,y)),z+k*(y-.285)*.5]); }
    if(opt===7) for(const s of S) paip([[fz(0)+o+.06,.42,0],[fz(.15)+o+.08,.36,s*.16],[fz(.35)+o+.08,.33,s*.36],[fz(.55)+o+.06,.39,s*.55],[fz(.66)+o+.03,.5,s*.64],[fz(.66)+o+.05,.56,s*.58]],.034,w||'#3a2416',0,50,8);
    if(opt===8){ for(const s of S){ const g=Array.from({length:10},(_,i)=>i/9); g.forEach(u=>b.box(fz(.1)+o+.1+u*u*.1,.55+.2*u*u,s*(.06+u*.66),.075*(1-u*.8)+.01,.075*(1-u*.8)+.01,.085,u>.8?bl:w||'#f4ecd6',0,50)); } b.box(fz(0)+o+.07,.55,0,.12,.12,.16,'#6b432a',0,51); }
    if(opt===9){ for(let i=-6;i<7;i++){ const z=i*.1, y=.34+.1*(z/.6)**2, X=fz(z)+o+.05; i%2?b.box(X,y,z,.03,.06,.1,w||ch,0,50):b.box(X,y,z,.06,.03,.1,w||ch,0,51); } b.box(fz(0)+o+.07,.22,0,.03,.17,.15,w||K,0,52); b.box(fz(0)+o+.087,.22,0,.008,.08,.07,bl,0,53); }
    if(opt===10) for(const s of S){ b.box(fz(.3)+o+.05,.3,s*.29,.09,.2,.5,'#8f98a8',0,51,(x,y,z)=>[x+(.5-Math.abs(z))*.16,y,z]); for(let i=0;i<4;i++) b.box(fz(.3)+o+.1,.225+i*.05,s*.29,.012,.012,.5,gr,0,52,(x,y,z)=>[x+(.5-Math.abs(z))*.16,y,z]); cyl(fz(.55)+o+.04,.4,s*.52,.035,.14,w||M,0,53,'y'); } }
  if(slot==='ak'){ const kait=(X,z,s)=>{ const g=new T.TorusGeometry(.055,.018,6,12); g.translate(X+s*.05,.24,z); b.add(g,M,0,50); b.box(X-s*.02,.24,z,.08,.03,.03,M,0,50); }, top=t.top||[[R,.9],[F,.9]], ym=Math.max(...top.map(q=>q[1])), xr=(top.find(q=>q[1]>ym-.06)||top[1])[0], h=x=>{ for(let i=0;i<top.length-1;i++){ const [p,q]=top[i],[u,v]=top[i+1]; if(x>=p&&x<=u&&u>p) return Math.max(at(x),q+(v-q)*(x-p)/(u-p)); } return at(x); };
    if(opt===1) kait(fz(.4)+o0+.03,.4,1);
    if(opt===2){ kait(fz(.4)+o0+.03,.4,1); kait(rx(.4)-o0-.03,-.4,-1); }
    if(opt===3) for(const [X,s] of[[fz(.45)+o0,1],[rx(.45)-o0,-1]]){ b.box(X+s*.02,.16,.44,.02,.2,.055,M,0,50,(x,y,z)=>[x+s*(.26-y)*.35,y,z]); b.box(X+s*.055,.09,.44,.022,.05,.056,ch,0,51); }
    if(opt===4){ paip([[xr+.1,ym-.01,.3],[xr-.15,ym+.3,.32],[xr-.5,ym+.62,.36],[xr-.95,ym+.82,.4]],.009,w||bl,0,50,5); b.box(xr+.1,ym+.005,.3,.08,.03,.06,bl,0,51); b.box(xr-.95,ym+.82,.4,.05,.05,.05,M,0,52); }
    if(opt===5) b.add(ext([[xr+.34,ym-.03],[xr+.02,ym-.05],[xr-.02,ym+.12],[xr+.06,ym+.11]],-.022,.022),w||'#fff',w?0:1,50);
    if(opt===6){ const X=(ax[1]+.0), y=h(X); const g=new T.SphereGeometry(.12,12,8); g.scale(1.15,.8,1); g.translate(X,y+.09,0); b.add(g,w||'#ffcf33',0,50); const k=new T.SphereGeometry(.08,10,8); k.translate(X+.09,y+.23,0); b.add(k,w||'#ffcf33',0,51); b.box(X+.18,y+.22,0,.07,.025,.07,'#ff8a1f',0,52); for(const s of S) b.box(X+.145,y+.26,s*.045,.02,.025,.02,'#15141b',0,53); b.add(ext([[X-.12,y+.08],[X-.21,y+.18],[X-.1,y+.15]],-.03,.03),w||'#ffcf33',0,50); }
    if(opt===7) for(let i=0;i<4;i++){ const z=-.45+i*.3, X=rx(z)-o0-.12-(i%2)*.14; paip([[rx(z)-o0+.03,.24,z*.6],[X+.06,.14,z*.8],[X,.12,z]],.007,bl,0,50,4); cyl(X-.03,.09,z,.05,.13,[M,ch,K,'#38a0ff'][i],0,51+(i&1),'x',10); }
    if(opt===8) for(const s of S){ const X=ax[1]+.35, y=h(X); b.box(X,y+.28,s*.6,.014,.6,.014,ch,0,50); for(let i=0;i<5;i++) for(let j=0;j<4;j++) b.box(X-.045-i*.06,y+.56-j*.055+Math.sin(i*1.1)*.018,s*.6,.06,.055,.012,(i+j)%2?(w||'#f4f1e8'):bl,0,51); }
    if(opt===9) for(const s of S){ const X=ax[1]+.32, y=h(X); cyl(X,y+.02,s*.5,.04,.03,w||ch,0,50,'y'); cyl(X,y+.045,s*.5,.014,.04,ch,0,51,'y'); paip([[X,y+.045,s*.5],[X-.1,y+.05,s*.58],[X-.2,y+.02,s*.68]],.007,M,0,52,4); }
    if(opt===10){ const X=ax[1]-.05, y=h(X); cyl(X,y+.07,0,.1,.13,w||'#c96a3a',0,50,'y',12); cyl(X,y+.13,0,.112,.03,w||'#c96a3a',0,51,'y',12); cyl(X,y+.3,0,.06,.34,'#3f9a55',0,52,'y',10); for(const s of S){ b.box(X,y+.3+s*.04,s*.1,.05,.05,.12,'#3f9a55',0,53); b.box(X,y+.37+s*.04,s*.15,.05,.14,.05,'#3f9a55',0,53); } b.box(X,y+.49,0,.06,.04,.06,'#ff6db0',0,54); } }
  return b.build(); }
let CKS=0;
export function modGeo(key,slot,opt,noHood,noRoof,wp){ if(slot==='ek'){ if(!EKZ[key]) carBody(key); return EKZ[key]; } if(!CKS&&key==='cengkerik'&&slot==='sp'&&[1,2,5,7,8,9,10,12,16,17,18].includes(opt)){ CKS=1; try{ const g=modGeo(key,slot,opt,noHood,noRoof,wp); if(opt===8) g.scale(1,1,.88); g.translate(...({1:[.36,.2],2:[.36,.2],7:[.3,.17],8:[.3,.26],9:[.24,.26],10:[.3,.17],12:[.3,.22],16:[.3,.17],17:[.3,.17],5:[.14,.07],18:[.3,.15]})[opt],0); return g; }finally{ CKS=0; } } if(PARTS.includes(slot)) return partGeo(key,slot,opt,noHood,wp);
  const t=TYPES[key], b=new Builder(), R=t.rear, F=t.front, blk='#1b1a20', roof=t.spoil==='roof'||t.roof;
  if(SK[key]&&(slot==='kit'||slot==='bn'||slot==='rf')){ opt=superNo(slot,opt); if(KLG[key]){ if(slot==='kit') return kitMatahari(b,t,key,opt); if(slot==='bn') return (key==='gerhana'?bonetGerhana:bonetMatahari)(b,t,opt); if(opt===3) return siripMatahari(b,t,key); } return (slot==='kit'?superBadan:slot==='bn'?superBonet:superBumbung)(b,t,key,opt); }
  if(WKL[key]){ if(slot==='bn'&&opt<8) return bonetKilas(b,t,opt,key); if(slot==='kit') return kitKilas(b,t,opt,key); if(slot==='sk') return skirtKilas(b,t,opt,noHood,key); if(slot==='sp'&&SPKL.includes(opt)) return key==='cengkerik'?sayapCk(b,t,opt):sayapKilas(b,t,opt,key); if(key==='kilas'&&slot==='rf'&&(opt===2||opt===5)) return bumbungKilas(b,t,opt); }
  if(key==='semut'){ if(slot==='bn') return muatanSemut(b,t,opt); if(slot==='kit') return kitSemut(b,t,opt); if(slot==='sk') return skirtSemut(b,t,opt,noHood); if(slot==='sp'&&SPSM.includes(opt)) return sayapSemut(b,t,opt); if(slot==='rf'&&[2,5,6].includes(opt)) return bumbungSemut(b,t,opt); }
  if(slot==='bn'&&opt>7){ if(key==='gagak') return bonetGagak(b,t,opt); opt=opt-7>6?opt-13:opt-7; }
  if(key==='gagak'&&slot==='kit') return kitGagak(b,t,opt,noHood);
  if(key==='gagak'&&slot==='sk'&&opt<11) return skirtGagak(b,t,opt,noHood);
  if(key==='gagak'&&slot==='sp'&&SPG.includes(opt)) return sayapGagak(b,t,opt);
  if(key==='matahari'&&slot==='sp'&&opt===14) return sayapMatahari(b,t);
  if(slot==='kit'&&opt===9) return kitKhas(b,t,key);
  if(slot==='sk'&&KLG[key]) return skirtMatahari(b,t,opt,key);
  if(slot==='sk') return key==='jentayu'&&opt<11?skirtJ(b,t,opt,noHood):skirt(b,t,opt,noHood,key);
  if(RARE_G[slot+opt]) return RARE_G[slot+opt](b,t);
  if(slot==='bn'||slot==='rf'||slot==='ex'||slot==='ac') return extra(b,t,slot,opt);
  if(slot==='kit'&&opt!==3&&opt<8) return kitIkut(b,t,key,opt).build();
  if(opt>3) return more(b,t,slot,opt);
  if(opt===3) return trek(b,t,key,slot,noHood,noRoof);
  if(slot==='sp'){
    const x=roof?t.top[2][0]+.12:R+.24, y=roof?t.top[2][1]-.04:.84, h=roof?.24:.36, c=opt===1?'#fff':blk, m=opt===1?1:0;
    for(const s of[-1,1]){ b.box(x+.03,y+h/2,s*.42,.1,h,.05,blk,0,41); b.box(x-.03,y+h+.02,s*.79,.36,.2,.035,opt===1?blk:'#d8302f',0,42); }
    b.box(x-.03,y+h+.02,0,.3,.05,1.56,c,m,43); if(opt===2) b.box(x-.11,y+h+.12,0,.16,.04,1.56,c,m,44);
  } else {
    const mid=(t.ax[0]+t.ax[1])/2, len=t.ax[1]-t.ax[0]-.84;
    b.box(F-.06,.14,0,.4,.045,1.74,blk,0,45); b.box(F+.12,.165,0,.05,.02,1.7,'#d8302f',0,46);
    for(const s of[-1,1]){ b.box(mid,.15,s*.86,len,.08,.12,blk,0,45); b.box(mid,.2,s*.915,len,.022,.02,'#d8302f',0,46); }
    for(let i=-2;i<3;i++) b.box(R-.02,.2,i*.24,.2,.14,.035,blk,0,45);
    if(opt===2) for(const ax of t.ax) for(const s of[-1,1]){ const g=new T.TorusGeometry(.425,.055,6,12,Math.PI); g.scale(1,1,1.9); g.translate(ax,WR-.02,s*.84); b.add(g,'#fff',1,47); for(const a of[.5,1.57,2.64]) b.box(ax+Math.cos(a)*.425,WR-.02+Math.sin(a)*.425,s*.945,.04,.04,.02,'#c8ccd6',0,48); }
  }
  return b.build();
}
