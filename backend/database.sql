-- ============================================
-- Sistem Pendaftaran Kegiatan Kampus
-- Database Schema
-- ============================================

CREATE DATABASE IF NOT EXISTS db_kegiatan_kampus;
USE db_kegiatan_kampus;

-- 1. Tabel Users
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'operator', 'viewer') DEFAULT 'viewer',
    reset_token VARCHAR(255) NULL,
    reset_token_expiry DATETIME NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. Tabel Jenis Kegiatan
CREATE TABLE IF NOT EXISTS jenis_kegiatan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nama_jenis VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Tabel Kegiatan
CREATE TABLE IF NOT EXISTS kegiatan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(200) NOT NULL,
    deskripsi TEXT,
    jenis_kegiatan_id INT NOT NULL,
    tanggal_mulai DATE NOT NULL,
    tanggal_selesai DATE NOT NULL,
    lokasi VARCHAR(200),
    poster VARCHAR(255) NULL,
    status ENUM('draft', 'aktif', 'selesai', 'dibatalkan') DEFAULT 'draft',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (jenis_kegiatan_id) REFERENCES jenis_kegiatan(id) ON DELETE RESTRICT,
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- 4. Tabel Peserta Kegiatan
CREATE TABLE IF NOT EXISTS peserta_kegiatan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    kegiatan_id INT NOT NULL,
    nama_peserta VARCHAR(100) NOT NULL,
    nim VARCHAR(20),
    email VARCHAR(100),
    no_telepon VARCHAR(20),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (kegiatan_id) REFERENCES kegiatan(id) ON DELETE CASCADE
);

-- 5. Seed Data: Jenis Kegiatan
INSERT INTO jenis_kegiatan (nama_jenis) VALUES
('Seminar'),
('Workshop'),
('Lomba'),
('Pelatihan'),
('Pengabdian Masyarakat');

-- 6. Seed Admin User
-- Password: admin123 (hash akan di-generate oleh aplikasi saat pertama kali)
-- Gunakan endpoint POST /api/auth/register dan ubah role manual,
-- ATAU jalankan seed script di bawah setelah backend berjalan.
