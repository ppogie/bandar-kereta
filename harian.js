// Event harian: data 10 event. Jadual sebenar ditentukan oleh pelayan (supabase/harian.sql); di sini sama kiraannya untuk paparan.
export const EVH=[null,
 {n:'Kelas Kereta Kecil',d:'Kereta kecil sahaja, tanpa had kuasa! Naik taraf, tuning dan NOS semua dibenarkan.',u:'Masa drag terbaik',h:1},
 {n:'Drift Hujan',d:'Litar Kota basah dan licin. Semua markah drift x2.',u:'Markah drift terbaik',h:1},
 {n:'Serbuan Bengkel',d:'5 minit pelanggan datang laju dan bayaran x3. Boleh mula sekali sahaja, jadi sediakan garaj dulu.',u:'Pelanggan dilayan',h:1},
 {n:'Kejar Hantu',d:'Lawan bayang pemain drag terpantas. Satu cubaan sahaja. Lagi dekat masa awak, lagi besar duit.',u:'Masa drag',h:0},
 {n:'Kelas Kei Truck',d:'Semut 660 sahaja, di Turun Gunung! Naik taraf, tuning dan NOS semua dibenarkan. Belum ada lori? Boleh pinjam.',u:'Masa Turun Gunung terbaik',h:1},
 {n:'Boss KrazyMen',d:'Satu bilik, 4 orang lawan KrazyMen di Turun Gunung! Kalau seorang kalahkan dia, seluruh pasukan dapat serangan penuh. 10 serangan seorang.',u:'Nyawa boss dikurangkan',h:0},
 {n:'Buru Harta',d:'Kotak emas tersembunyi dalam 5 garaj bandar, dan dalam garaj setiap kawan awak. Masuk, cari dan tekan kotak.',u:'Kotak dijumpai',h:0},
 {n:'Garaj Tercantik',d:'Tema: comel dan ceria. Hias garaj, sertai, kemudian lawat garaj pemain lain dan beri 3 undi.',u:'Undi',h:1},
 {n:'2 Lawan 2',d:'Main Drag race Online dengan 4 orang dalam satu bilik. Pasukan dipilih sendiri dan masa dua orang dicampur.',u:'Masa pasukan',h:1},
 {n:'Raja Mingguan',d:'7 hari. Kumpul mata daripada rekod minggu ini dalam drag, drift dan 4x4. Main mana-mana lumba seperti biasa.',u:'Mata',h:1}];
export const HMULA=Date.UTC(2026,11,26);
export const hrJadual=t=>{ const c0=Math.round((t-HMULA)/864e5); if(c0<0) return {no:0}; const c=c0%16; return c<9?{no:c+1,mula:t,tamat:t}:{no:10,mula:t-(c-9)*864e5,tamat:t+(15-c)*864e5}; };
const HR=['Ahd','Isn','Sel','Rab','Kha','Jum','Sab'], BL=['Jan','Feb','Mac','Apr','Mei','Jun','Jul','Ogo','Sep','Okt','Nov','Dis'];
export const hrTarikh=t=>{ const d=new Date(t); return `${HR[d.getUTCDay()]} ${d.getUTCDate()} ${BL[d.getUTCMonth()]}`; };
// garaj bandar untuk Buru Harta
export const HGARAJ=[['Tok Penghulu',2,0,['sedan','wagon'],[4,4]],['Puan Laju',4,1,['helang','coupe','hatch','mawar'],[14,11]],['Datuk Enjin',5,1,['daulat','otai','sedan','bara'],[13,7]],['Cik Turbo',3,1,['belalang','cili','coupe'],[21,16]],['Kapten Drift',6,1,['coupe','taufan','senja','helang','kubik'],[11,5]]];
export const hrRng=s=>()=>(s=(s*16807+11)%2147483647)/2147483647;
