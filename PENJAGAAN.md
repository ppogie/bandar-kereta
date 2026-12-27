# Penjagaan Bandar Kereta

Nota untuk pemilik game, atau sesiapa (termasuk AI lain) yang sambung kerja ini.

## Di mana semuanya
| Benda | Tempat |
|---|---|
| Game | https://ppogie.github.io/bandar-kereta/ (GitHub Pages, branch `main`) |
| Kod | Repositori ini. Fail di sini ialah kod sebenar, tiada langkah bina tambahan |
| Akaun, progress, event, notifikasi | Projek Supabase "bandar-kereta" |
| SQL pelayan | Folder `supabase/` |

## Fail penting
- `game.js`: permainan utama, panel, harga dan hadiah. Data harga ada di bahagian atas fail
- `cars.js`: bentuk kereta, kit, sayap. `race.js`: fizik, HP (`BASE`, `NAIK`), cengkaman (`GRIP`), gear
- `live.js`: bilik online. `account.js`: akaun. `trek.js` dan `world.js`: rupa dunia
- `sw.js`: simpanan luar talian dan nombor versi. **Setiap kali fail berubah, tukar nombor versi pada dua tempat supaya sama:** `V='bk-XXXX'` dalam `sw.js` dan `BKV` dalam `index.html`. Kalau tidak, telefon pemain kekal pada versi lama

## Tugas biasa
**Buka maintenance:** panel admin dalam game.

**Pemain lupa PIN:** panel admin, butang Reset PIN. PIN lama tak boleh dilihat oleh sesiapa.

**Pulihkan progress pemain:** Supabase > SQL Editor, tukar nama dan tarikh:
```sql
select public.salinan_pulih('username', '2026-12-28');
```
Sandaran dibuat setiap 4 pagi dan disimpan 14 hari. Senarai tarikh yang ada:
```sql
select hari, count(*) from public.salinan group by hari order by hari desc;
```

**Kemas kini rosakkan game:** GitHub > Commits, cari commit terakhir yang elok, kemudian Revert.

## Kerja automatik di pelayan (waktu Malaysia)
| Masa | Kerja |
|---|---|
| 4 pagi | Sandaran progress |
| 10 pagi | Notifikasi event harian |
| 8:45 malam | Notifikasi Drag Malam |
| Setiap 15 minit | Semak Car Meet |

## Jangan
- Jangan letak kunci `secret` atau `service_role` dalam mana-mana fail di sini. Hanya kunci publishable dalam `config.js`
- Jangan padam jadual `pemain`, `pemain_rahsia` atau `salinan`
- Jangan buang pilihan dari tengah senarai `MODS`, `PAINT` atau `RIMS`. Simpanan pemain guna nombor, jadi tambah di hujung sahaja
- Jangan guna nama, logo atau rupa kereta jenama sebenar

## Tarikh
- Tahap PRO, Fasa 2 dan Gerhana tutup sendiri selepas malam terakhir yang ditetapkan. Asal: Sabtu, 2 Januari 2027. Tukar dalam Tetapan > Panel admin > Drag Malam
