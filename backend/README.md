# Backend (rencana)

Usulan stack: Node.js + Express, PostgreSQL (atau MySQL), Prisma ORM, JWT untuk autentikasi, Swagger untuk dokumentasi API.

## Struktur folder
    backend/
    ├─ prisma/
    │  ├─ schema.prisma        # skema database (hasil ERD Alden)
    │  └─ seed.js              # data awal: program, gerakan, akun admin
    ├─ src/
    │  ├─ config/              # env, koneksi database
    │  ├─ routes/              # auth, programs, sessions, progress, admin
    │  ├─ controllers/         # menerima request, mengirim response
    │  ├─ services/            # logika bisnis (kalori, rekomendasi, streak)
    │  ├─ middleware/          # verifikasi JWT, cek role admin, validasi, error handler
    │  ├─ validators/          # skema validasi input
    │  ├─ utils/               # fungsi bantu
    │  ├─ app.js               # setup Express
    │  └─ server.js            # menjalankan server
    ├─ tests/                  # tes API
    ├─ .env.example
    └─ package.json

## Endpoint awal (REST)
| Metode | Path | Fungsi |
|---|---|---|
| POST | /api/auth/register, /api/auth/login | Daftar dan masuk |
| GET | /api/me, PUT /api/me | Profil dan data tubuh |
| GET | /api/programs, /api/programs/:slug | Katalog (filter level, durasi, fokus) dan detail |
| POST | /api/sessions | Simpan sesi selesai (menghitung kalori di server) |
| GET | /api/progress | Ringkasan kalori, streak, riwayat |
| POST/PUT/DELETE | /api/admin/programs | Kelola konten (khusus admin) |

## Tabel utama
users, profiles (berat, tinggi, target), programs, phases, exercises, workout_sessions, saved_programs.
