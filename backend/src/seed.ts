import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

async function seed() {
    const pool = mysql.createPool({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: Number(process.env.DB_PORT) || 3306,
    });

    try {
        console.log('🌱 Seeding database...\n');

        // 1. Seed Admin User
        const adminPassword = await bcrypt.hash('admin123', 10);
        const operatorPassword = await bcrypt.hash('operator123', 10);
        const viewerPassword = await bcrypt.hash('viewer123', 10);

        const users = [
            { nama: 'Administrator', email: 'admin@kampus.ac.id', password: adminPassword, role: 'admin' },
            { nama: 'Operator Kegiatan', email: 'operator@kampus.ac.id', password: operatorPassword, role: 'operator' },
            { nama: 'Mahasiswa Viewer', email: 'viewer@kampus.ac.id', password: viewerPassword, role: 'viewer' },
        ];

        for (const u of users) {
            try {
                await pool.execute(
                    'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
                    [u.nama, u.email, u.password, u.role]
                );
                console.log(`✅ User "${u.nama}" (${u.role}) berhasil dibuat`);
            } catch (err: any) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log(`⏩ User "${u.email}" sudah ada, dilewati`);
                } else {
                    throw err;
                }
            }
        }

        // 2. Seed contoh kegiatan
        const kegiatanData = [
            { judul: 'Seminar Nasional Teknologi 2026', deskripsi: 'Seminar nasional membahas perkembangan teknologi terkini.', jenis_kegiatan_id: 1, tanggal_mulai: '2026-08-15', tanggal_selesai: '2026-08-15', lokasi: 'Aula Utama Kampus', status: 'aktif' },
            { judul: 'Workshop Web Development', deskripsi: 'Workshop hands-on membangun aplikasi web modern.', jenis_kegiatan_id: 2, tanggal_mulai: '2026-08-20', tanggal_selesai: '2026-08-21', lokasi: 'Lab Komputer Lt. 3', status: 'aktif' },
            { judul: 'Lomba Hackathon Kampus', deskripsi: 'Kompetisi programming selama 24 jam.', jenis_kegiatan_id: 3, tanggal_mulai: '2026-09-01', tanggal_selesai: '2026-09-02', lokasi: 'Gedung Serbaguna', status: 'draft' },
            { judul: 'Pelatihan Public Speaking', deskripsi: 'Pelatihan kemampuan berbicara di depan umum.', jenis_kegiatan_id: 4, tanggal_mulai: '2026-09-10', tanggal_selesai: '2026-09-10', lokasi: 'Ruang Seminar B', status: 'aktif' },
            { judul: 'Pengabdian Masyarakat Desa Sukamaju', deskripsi: 'Kegiatan pengabdian masyarakat ke desa binaan.', jenis_kegiatan_id: 5, tanggal_mulai: '2026-10-05', tanggal_selesai: '2026-10-07', lokasi: 'Desa Sukamaju, Bandung', status: 'draft' },
        ];

        for (const k of kegiatanData) {
            try {
                await pool.execute(
                    'INSERT INTO kegiatan (judul, deskripsi, jenis_kegiatan_id, tanggal_mulai, tanggal_selesai, lokasi, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [k.judul, k.deskripsi, k.jenis_kegiatan_id, k.tanggal_mulai, k.tanggal_selesai, k.lokasi, k.status, 1]
                );
                console.log(`✅ Kegiatan "${k.judul}" berhasil dibuat`);
            } catch (err: any) {
                if (err.code === 'ER_DUP_ENTRY') {
                    console.log(`⏩ Kegiatan "${k.judul}" sudah ada, dilewati`);
                } else {
                    console.error(`❌ Gagal membuat kegiatan "${k.judul}":`, err.message);
                }
            }
        }

        console.log('\n🎉 Seeding selesai!');
        console.log('\n📋 Akun yang dibuat:');
        console.log('  Admin    → admin@kampus.ac.id    / admin123');
        console.log('  Operator → operator@kampus.ac.id / operator123');
        console.log('  Viewer   → viewer@kampus.ac.id   / viewer123');

    } catch (error) {
        console.error('❌ Seeding gagal:', error);
    } finally {
        await pool.end();
        process.exit(0);
    }
}

seed();
