# Bandar Kereta

Game bengkel kereta 3D bergaya pixel art dalam Bahasa Melayu. Ada drag race, drift dan panjat gunung 4x4.

## Letak di GitHub Pages
1. Muat naik semua fail dan folder `vendor` ke repositori.
2. Buka **Settings > Pages**, pilih branch `main` dan folder `/ (root)`, kemudian **Save**.
3. Tunggu beberapa minit, kemudian buka alamat yang dipaparkan.

## Pasang pada telefon
- **Android (Chrome):** buka laman, tekan menu tiga titik, kemudian **Pasang aplikasi**.
- **iPhone (Safari):** tekan **Kongsi**, kemudian **Tambah ke Skrin Utama**.

## Akaun pemain (Supabase)
1. Dalam projek Supabase, buka **SQL Editor**, tampal `supabase/bandar-kereta-supabase.sql` dan tekan **Run**.
2. Isi alamat projek dan kunci **publishable/anon** dalam `config.js`. Jangan guna kunci secret atau service_role.
3. Rekod pemain ada dalam **Table Editor**, jadual `pemain` dan `pemain_log`.
