// Event harian: data 10 event. Jadual sebenar ditentukan oleh pelayan (supabase/harian.sql); di sini sama kiraannya untuk paparan.
export const EVH=[null,
 {n:'Kelas Kereta Kecil',d:'Semua guna kereta kecil yang sama kuat, tanpa naik taraf. Yang paling kemas tukar gear akan menang.',u:'Masa drag terbaik',h:1},
 {n:'Drift Hujan',d:'Litar Kota basah dan licin. Semua markah drift x2.',u:'Markah drift terbaik',h:1},
 {n:'Serbuan Bengkel',d:'5 minit pelanggan datang laju dan bayaran x3. Boleh mula sekali sahaja, jadi sediakan garaj dulu.',u:'Pelanggan dilayan',h:1},
 {n:'Kejar Hantu',d:'Lawan bayang pemain drag terpantas. Satu cubaan sahaja. Lagi dekat masa awak, lagi besar duit.',u:'Masa drag',h:0},
 {n:'Ekspedisi Ribut',d:'Daki gunung waktu malam dalam ribut. Jalan licin, angin kuat dan batu bergolek lebih laju.',u:'Masa sampai puncak',h:1},
 {n:'Boss Bandar',d:'Semua pemain lawan satu boss. Menang kurangkan 10 nyawa boss, kalah tetap kurangkan 3. 10 serangan seorang.',u:'Nyawa boss dikurangkan',h:0},
 {n:'Buru Harta',d:'Kotak emas tersembunyi dalam 5 garaj bandar, dan dalam garaj setiap kawan awak. Masuk, cari dan tekan kotak.',u:'Kotak dijumpai',h:0},
 {n:'Garaj Tercantik',d:'Tema: comel dan ceria. Hias garaj, sertai, kemudian lawat garaj pemain lain dan beri 3 undi.',u:'Undi',h:1},
 {n:'2 Lawan 2',d:'Main Drag race Online dengan 4 orang dalam satu bilik. Pasukan dipilih sendiri dan masa dua orang dicampur.',u:'Masa pasukan',h:1},
 {n:'Raja Mingguan',d:'7 hari. Kumpul mata daripada rekod minggu ini dalam drag, drift dan 4x4. Main mana-mana lumba seperti biasa.',u:'Mata',h:1}];
export const HMULA=Date.UTC(2026,11,26);
export const hrJadual=t=>{ const c0=Math.round((t-HMULA)/864e5); if(c0<0) return {no:0}; const c=c0%16; return c<9?{no:c+1,mula:t,tamat:t}:{no:10,mula:t-(c-9)*864e5,tamat:t+(15-c)*864e5}; };
const HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
export const hrTarikh=t=>{ const d=new Date(t); return `${HR[d.getUTCDay()]} ${d.getUTCDate()} ${BL[d.getUTCMonth()]}`; };
export const KELAS=[{type:'hatch',paint:2,rim:3},{type:'cili',paint:4,rim:1},{type:'sedan',paint:3,rim:0}];
// garaj bandar untuk Buru Harta
export const HGARAJ=[['Tok Penghulu',2,0,['sedan','wagon'],[4,4]],['Puan Laju',4,1,['helang','coupe','hatch','mawar'],[14,11]],['Datuk Enjin',5,1,['daulat','otai','sedan','bara'],[13,7]],['Cik Turbo',3,1,['belalang','cili','coupe'],[21,16]],['Kapten Drift',6,1,['coupe','taufan','senja','helang','kubik'],[11,5]]];
export const hrRng=s=>()=>(s=(s*16807+11)%2147483647)/2147483647;
