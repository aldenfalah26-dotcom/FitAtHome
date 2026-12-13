# FitAtHome Frontend (versi final)

React + Vite + React Router. Data masih contoh (mock) dan tersimpan di browser (localStorage); belum ada backend.

## Menjalankan
    npm install
    npm run dev          # pengembangan
    npm run build        # produksi (hasil di dist/)

## Halaman
| Alamat | Isi | Akses |
|---|---|---|
| / | Landing page | umum |
| /daftar, /masuk | Registrasi dan login | umum |
| /privasi, /syarat, /bantuan | Halaman informasi | umum |
| /onboarding | Pengisian data diri (sekali, setelah registrasi) | login |
| /katalog | Katalog program, filter, rekomendasi | login |
| /program/:slug | Detail program | login |
| /program/:slug/kalibrasi | Kalibrasi data tubuh dan kesiapan | login |
| /latihan | Workout Player (timer, beep, kalori) | login |
| /dasbor | Kemajuan, grafik kalori, lencana, riwayat | login |
| /profil | Profil dan target | login |
| /admin | Kelola program | admin |

## Akun
Daftar lewat /daftar lalu masukkan kode OTP. Akun admin diatur lewat `ADMIN_EMAIL` dan `ADMIN_PASSWORD` di `backend/.env`. Jalankan backend (`cd backend && npm run dev`) bersamaan dengan frontend.

## Foto dan video
Lihat `public/images/README.txt` untuk nama berkas foto yang dibaca otomatis. Jika berkas belum ada, tampil placeholder.

## Menghubungkan ke backend nanti
- `src/lib/auth.js`: ganti dengan login/registrasi dan token JWT dari API.
- `src/data/programs.js` (`getPrograms`, `savePrograms`): ganti dengan GET/POST/PUT/DELETE /api/programs.
- `src/lib/history.js`: ganti dengan GET/POST /api/sessions.
- `src/lib/profile.js`: ganti dengan GET/PUT /api/me.
- `src/lib/calories.js`: rumus MET, nanti dihitung di server.

## Penyesuaian latihan
Data diri (berat, tinggi, usia, pengalaman, target, durasi sesi, keluhan) disimpan di profil dan dibaca setiap halaman dibuka, jadi perubahan di /profil langsung berlaku.
- Urutan dan label katalog: `src/lib/personalize.js` (`personalize`)
- Pola interval menurut level, jumlah putaran menurut durasi sesi, penggantian gerakan menurut keluhan: `adaptPhases`
- Gerakan pengganti dan sendi yang terbebani ada di `src/data/programs.js` (`joints`, `alt`). Isinya usulan awal dan perlu ditinjau pelatih/ahli.
- Usia dan jenis kelamin saat ini hanya disimpan dan dipakai untuk catatan keselamatan, belum memengaruhi perhitungan.

## Foto, video, dan gerakan program
- Foto: simpan di `public/images/` (lihat `public/images/README.txt`), atau isi kolom "URL foto program" di Admin.
- Video panduan: simpan di `public/videos/` lalu isi "URL video panduan" di Admin. Video tampil di Workout Player.
- Gerakan per program: Admin, tombol daftar-centang pada baris program. Fase 2 (sirkuit) dipakai untuk penyesuaian level dan durasi sesi.
- Program tanpa gerakan sendiri memakai urutan contoh bawaan.

## Simpan dan jadwal
- "Simpan sesi" menyimpan program ke daftar tersimpan (filter di Katalog).
- "Jadwalkan" menyimpan tanggal dan jam, tampil di Dasbor. Belum ada notifikasi pengingat.
