import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/auth';

/**
 * POST /api/auth/register
 * Daftar user baru dengan password di-hash
 */
export const register = async (req: Request, res: Response) => {
    try {
        const { nama, email, password } = req.body;

        // Validasi input
        if (!nama || !email || !password) {
            return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password minimal 6 karakter.' });
        }

        // Cek apakah email sudah terdaftar
        const [existing] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email sudah terdaftar.' });
        }

        // Hash password menggunakan bcrypt
        const hashedPassword = await bcrypt.hash(password, 10);

        // Insert user baru (role default: viewer)
        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
            [nama, email, hashedPassword, 'viewer']
        );

        res.status(201).json({
            message: 'Registrasi berhasil.',
            data: {
                id: result.insertId,
                nama,
                email,
                role: 'viewer',
            },
        });
    } catch (error) {
        console.error('Register error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * POST /api/auth/login
 * Login user dan return JWT token
 */
export const login = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        // Validasi input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email dan password wajib diisi.' });
        }

        // Cari user berdasarkan email
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM users WHERE email = ?',
            [email]
        );

        if (rows.length === 0) {
            return res.status(401).json({ message: 'Email atau password salah.' });
        }

        const user = rows[0];

        // Bandingkan password dengan hash di database
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Email atau password salah.' });
        }

        // Buat JWT token
        const secret = process.env.JWT_SECRET as string;
        const expiresIn = process.env.JWT_EXPIRES_IN || '24h';

        const token = jwt.sign(
            { id: user.id, email: user.email, role: user.role },
            secret,
            { expiresIn }
        );

        res.json({
            message: 'Login berhasil.',
            token,
            user: {
                id: user.id,
                nama: user.nama,
                email: user.email,
                role: user.role,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * GET /api/auth/me
 * Ambil data user yang sedang login dari JWT token
 */
export const me = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.user) {
            return res.status(401).json({ message: 'Tidak terautentikasi.' });
        }

        // Query user dari database (tanpa password)
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT id, nama, email, role, created_at FROM users WHERE id = ?',
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan.' });
        }

        res.json({ data: rows[0] });
    } catch (error) {
        console.error('Me error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * POST /api/auth/logout
 * Logout (sisi server hanya mengembalikan pesan, token dihapus di client)
 */
export const logout = async (req: Request, res: Response) => {
    res.json({ message: 'Logout berhasil.' });
};
