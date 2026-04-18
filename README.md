# Work4Village

Sistem Informasi Manajemen (SIM) berbasis web untuk program mikro-pekerjaan komunitas di desa Indonesia. Menghubungkan administrator dan pengawas lapangan dalam satu platform.

## Tech stack

- **Backend:** Node.js, Express.js, REST API, JWT, bcryptjs, Sequelize, MySQL, Multer, CORS, dotenv, express-validator
- **Frontend:** React (Vite), Tailwind CSS, React Router v6, Axios, Recharts, React Leaflet, React Big Calendar, react-hot-toast
- **Database:** MySQL

## Struktur folder

```
work4village/
├── backend/
├── frontend/
└── README.md
```

## Setup (lokal)

1. **Clone** repositori ini ke mesin Anda.

2. **Backend — dependensi & environment**

   ```bash
   cd backend
   npm install
   cp .env.example .env
   ```

   Isi `.env`: kredensial MySQL (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`), `JWT_SECRET` (string acak panjang), dan `PORT` (default `5000`).

3. **Database — buat, migrasi, seed**

   ```bash
   npm run db:create
   npm run db:migrate
   npm run seed
   ```

   Skrip seed menyiapkan data contoh (Bandung): pengguna admin & pengawas, keluarga, pekerja, program, area kerja, jadwal dua minggu, log harian, bukti, insentif, materi edukasi, produksi/distribusi.

4. **Jalankan API**

   ```bash
   npm run dev
   ```

   API: `http://localhost:5000` (prefiks `/api`).

5. **Frontend**

   ```bash
   cd ../frontend
   npm install
   npm run dev
   ```

6. Buka **`http://localhost:5173`** di peramban (disarankan lebar ≥ 1280px).

## Login contoh (setelah seed)

| Peran    | Email                    | Password  |
|----------|--------------------------|-----------|
| Admin    | `admin@work4village.id`  | `admin123` |
| Pengawas | `pengawas@work4village.id` | `admin123` |

Admin: **Asep Kumala**. Pengawas: **Dewi Lestari**.

## Endpoint API utama

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET|POST|PUT|DELETE /api/workers` (tulis: admin)
- `GET|POST|PUT /api/programs` (tulis: admin)
- `GET /api/schedules`, `GET /api/schedules/week?date=YYYY-MM-DD`, `POST /api/schedules` (admin)
- `GET|POST /api/daily-logs`
- `GET|POST /api/work-evidence`, `PUT /api/work-evidence/:id/validate` (validasi: admin)
- `GET|POST /api/incentives`, `GET /api/incentives/monthly-summary/:workerId`
- `GET|POST|PUT|DELETE /api/inventory` (hapus: admin)
- `GET /api/dashboard/stats`, `GET /api/dashboard/map-areas`
- `GET|POST /api/work-areas` (tulis: admin)
- `GET|POST /api/education` (tulis: admin)
- `GET|POST /api/field-issues`
- `GET /api/production-records`, `GET /api/distribution-records`

File statis unggahan: `/uploads/...` (disajikan oleh Express).

## Catatan

- Pesan kesalahan API menggunakan **Bahasa Indonesia**.
- Rahasia hanya di **`.env`** — jangan commit `.env`.
- Untuk basis data kosong ulang: `npm run db:migrate:undo` (hati-hati di produksi) lalu migrasi + seed lagi.
