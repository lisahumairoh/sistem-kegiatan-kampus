# Sistem Pendaftaran Kegiatan Kampus

Aplikasi web untuk mengelola kegiatan kampus, termasuk jenis kegiatan, jadwal, peserta, serta manajemen pengguna dengan hak akses yang berbeda (Admin, Operator, Viewer). Dibangun menggunakan **Next.js (Frontend)** dan **Node.js + Express (Backend)** dengan database **MySQL**.

---

## Prasyarat
Pastikan Anda telah menginstal:
- [Node.js](https://nodejs.org/) (versi 18.x atau lebih baru disarankan)
- [MySQL Server](https://dev.mysql.com/downloads/) (atau XAMPP/WAMP)

---

## Cara Instalasi & Menjalankan Aplikasi

### 1. Database (MySQL)
1. Buka MySQL client Anda (misal: phpMyAdmin, MySQL Workbench, atau terminal).
2. Buat database baru atau langsung jalankan script SQL yang tersedia.
3. Import atau jalankan isi dari file `backend/database.sql` untuk membuat tabel-tabel yang dibutuhkan beserta data awal (seed) Jenis Kegiatan.

### 2. Backend (Node.js + Express)
1. Buka terminal dan arahkan ke folder backend:
   ```bash
   cd backend
   ```
2. Instal dependencies:
   ```bash
   npm install
   ```
3. Konfigurasi Environment Variables (`.env`). *Lihat bagian Konfigurasi .env di bawah*.
4. Jalankan server backend (development mode):
   ```bash
   npm run dev
   ```
   *Backend akan berjalan di `http://localhost:3000`*

### 3. Frontend (Next.js)
1. Buka terminal baru dan arahkan ke folder frontend:
   ```bash
   cd frontend
   ```
2. Instal dependencies:
   ```bash
   npm install
   ```
3. (Opsional) Sesuaikan `.env.local` jika backend berjalan di port yang berbeda.
4. Jalankan aplikasi frontend (development mode):
   ```bash
   npm run dev
   ```
   *Frontend akan berjalan di `http://localhost:3001`*

---

## Konfigurasi `.env` (Backend)

Buat file `.env` di dalam folder `backend/` dan isi dengan konfigurasi berikut:

```env
# Database
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=db_kegiatan_kampus
DB_PORT=3306

# JWT
JWT_SECRET=rahasia_jwt_anda
JWT_EXPIRES_IN=24h

# SMTP Email (Untuk fitur Reset Password)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=email_anda@gmail.com
SMTP_PASS=app_password_gmail_16_digit

# Server
PORT=3000

# Frontend URL (Untuk link email reset password)
FRONTEND_URL=http://localhost:3001
```
*Catatan: Jika Anda tidak memiliki App Password Gmail, fitur pengiriman email reset password akan gagal (fallback menampilkan token langsung di layar).*

---

## Daftar Akun Uji Coba

Jika Anda baru pertama kali menginstal aplikasi, Anda dapat mendaftarkan akun baru melalui halaman **Register** di web frontend. Namun, secara default semua pendaftar baru akan mendapat role `viewer`. 

Untuk mendapatkan akun **Admin**, lakukan hal berikut setelah mendaftar:
1. Buka database Anda (phpMyAdmin / MySQL GUI).
2. Buka tabel `users`.
3. Ubah kolom `role` pada akun Anda dari `viewer` menjadi `admin`.

Contoh akun jika Anda mendaftar:
- **Email:** admin@example.com
- **Password:** admin123
- **Role:** Admin (ubah manual di DB)

---

## Daftar Endpoint API (Backend)

Base URL: `http://localhost:3000/api`

### Auth & Users
| Method | Endpoint | Keterangan | Akses |
|--------|----------|------------|-------|
| `POST` | `/auth/login` | Login user | Publik |
| `POST` | `/auth/register` | Register user baru (role default: viewer) | Publik |
| `GET` | `/users` | List semua user | Admin |
| `POST` | `/users` | Tambah user dengan role spesifik | Admin |
| `PUT` | `/users/:id` | Edit user | Admin |
| `DELETE`| `/users/:id` | Hapus user | Admin |
| `POST` | `/users/:id/reset-password` | Generate & kirim link reset password | Admin |
| `POST` | `/auth/verify-reset-token`| Set password baru menggunakan token | Publik |

### Kegiatan
| Method | Endpoint | Keterangan | Akses |
|--------|----------|------------|-------|
| `GET` | `/kegiatan` | List semua kegiatan (pagination & search) | Terotentikasi |
| `GET` | `/kegiatan/dashboard` | Statistik dashboard & kegiatan terbaru | Terotentikasi |
| `GET` | `/kegiatan/:id` | Detail kegiatan | Terotentikasi |
| `POST` | `/kegiatan` | Tambah kegiatan baru | Admin, Operator |
| `PUT` | `/kegiatan/:id` | Update data kegiatan | Admin, Operator |
| `DELETE`| `/kegiatan/:id` | Hapus kegiatan | Admin |
| `POST` | `/kegiatan/:id/poster`| Upload file poster kegiatan | Admin, Operator |

### Jenis Kegiatan
| Method | Endpoint | Keterangan | Akses |
|--------|----------|------------|-------|
| `GET` | `/jenis-kegiatan` | List jenis kegiatan | Terotentikasi |
| `POST` | `/jenis-kegiatan` | Tambah jenis kegiatan | Admin, Operator |
| `PUT` | `/jenis-kegiatan/:id` | Update jenis kegiatan | Admin, Operator |
| `DELETE`| `/jenis-kegiatan/:id` | Hapus jenis kegiatan | Admin, Operator |

### Peserta Kegiatan
| Method | Endpoint | Keterangan | Akses |
|--------|----------|------------|-------|
| `GET` | `/kegiatan/:id/peserta`| List peserta dari suatu kegiatan | Terotentikasi |
| `POST` | `/kegiatan/:id/peserta`| Tambah peserta baru ke kegiatan | Admin, Operator |
| `PUT` | `/peserta/:id` | Edit data peserta | Admin, Operator |
| `DELETE`| `/peserta/:id` | Hapus peserta dari kegiatan | Admin, Operator |
