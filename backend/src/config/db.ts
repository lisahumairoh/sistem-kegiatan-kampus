import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

// Load konfigurasi dari file .env
dotenv.config();

// Membuat connection pool
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: Number(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10, // Maksimal koneksi simultan
    queueLimit: 0
});

// Test koneksi saat aplikasi berjalan (opsional tapi disarankan)
pool.getConnection()
    .then((connection) => {
        console.log('Database terhubung!');
        connection.release(); // Kembalikan koneksi ke pool
    })
    .catch((err) => {
        console.error('Gagal terhubung ke database:', err.message);
    });

export default pool;