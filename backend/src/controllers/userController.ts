import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import bcrypt from 'bcrypt';
import crypto from 'crypto';
import nodemailer from 'nodemailer';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/auth';

// Konfigurasi Nodemailer transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
};

/**
 * GET /api/users
 * List semua user (tanpa password) — admin only
 */
export const getAll = async (req: AuthRequest, res: Response) => {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT id, nama, email, role, created_at, updated_at FROM users ORDER BY id ASC'
        );
        res.json({ data: rows });
    } catch (error) {
        console.error('Get users error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * POST /api/users
 * Admin buat user baru dengan role tertentu
 */
export const create = async (req: AuthRequest, res: Response) => {
    try {
        const { nama, email, password, role } = req.body;

        if (!nama || !email || !password) {
            return res.status(400).json({ message: 'Nama, email, dan password wajib diisi.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Password minimal 6 karakter.' });
        }

        // Validasi role
        const validRoles = ['admin', 'operator', 'viewer'];
        if (role && !validRoles.includes(role)) {
            return res.status(400).json({ message: 'Role tidak valid. Gunakan: admin, operator, atau viewer.' });
        }

        // Cek email sudah ada
        const [existing] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM users WHERE email = ?',
            [email]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email sudah terdaftar.' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)',
            [nama, email, hashedPassword, role || 'viewer']
        );

        res.status(201).json({
            message: 'User berhasil ditambahkan.',
            data: { id: result.insertId, nama, email, role: role || 'viewer' },
        });
    } catch (error) {
        console.error('Create user error:', error);
        res.status(500).json({ message: 'Gagal menambahkan user.' });
    }
};

/**
 * PUT /api/users/:id
 * Admin edit user (nama, email, role)
 */
export const update = async (req: AuthRequest, res: Response) => {
    try {
        const { nama, email, role } = req.body;

        if (!nama || !email) {
            return res.status(400).json({ message: 'Nama dan email wajib diisi.' });
        }

        const validRoles = ['admin', 'operator', 'viewer'];
        if (role && !validRoles.includes(role)) {
            return res.status(400).json({ message: 'Role tidak valid.' });
        }

        // Cek email duplikat (kecuali user sendiri)
        const [existing] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM users WHERE email = ? AND id != ?',
            [email, req.params.id]
        );

        if (existing.length > 0) {
            return res.status(409).json({ message: 'Email sudah digunakan user lain.' });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'UPDATE users SET nama = ?, email = ?, role = ? WHERE id = ?',
            [nama, email, role || 'viewer', req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan.' });
        }

        res.json({
            message: 'User berhasil diupdate.',
            data: { id: Number(req.params.id), nama, email, role },
        });
    } catch (error) {
        console.error('Update user error:', error);
        res.status(500).json({ message: 'Gagal mengupdate user.' });
    }
};

/**
 * DELETE /api/users/:id
 * Admin hapus user
 */
export const deleteUser = async (req: AuthRequest, res: Response) => {
    try {
        // Jangan izinkan admin menghapus dirinya sendiri
        if (req.user && req.user.id === Number(req.params.id)) {
            return res.status(400).json({ message: 'Tidak dapat menghapus akun sendiri.' });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'DELETE FROM users WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan.' });
        }

        res.json({ message: 'User berhasil dihapus.' });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({ message: 'Gagal menghapus user.' });
    }
};

/**
 * POST /api/users/:id/reset-password
 * Reset password user — kirim email dengan token reset via SMTP
 */
export const resetPassword = async (req: AuthRequest, res: Response) => {
    try {
        const userId = req.params.id;

        // Cari user
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT id, nama, email FROM users WHERE id = ?',
            [userId]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'User tidak ditemukan.' });
        }

        const user = rows[0];

        // Generate token reset
        const resetToken = crypto.randomBytes(32).toString('hex');
        const resetExpiry = new Date(Date.now() + 3600000); // 1 jam dari sekarang

        // Simpan token ke database
        await pool.execute(
            'UPDATE users SET reset_token = ?, reset_token_expiry = ? WHERE id = ?',
            [resetToken, resetExpiry, userId]
        );

        // Kirim email reset password
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
        const resetLink = `${frontendUrl}/reset-password?token=${resetToken}`;

        try {
            const transporter = createTransporter();
            await transporter.sendMail({
                from: `"Sistem Kegiatan Kampus" <${process.env.SMTP_USER}>`,
                to: user.email,
                subject: 'Reset Password - Sistem Kegiatan Kampus',
                html: `
                    <h2>Reset Password</h2>
                    <p>Halo <strong>${user.nama}</strong>,</p>
                    <p>Admin telah mereset password akun Anda. Klik link berikut untuk membuat password baru:</p>
                    <p><a href="${resetLink}" style="background-color: #4F46E5; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">Reset Password</a></p>
                    <p>Link ini berlaku selama <strong>1 jam</strong>.</p>
                    <p>Jika Anda tidak meminta reset password, abaikan email ini.</p>
                    <hr>
                    <p style="color: #666; font-size: 12px;">Sistem Kegiatan Kampus</p>
                `,
            });

            res.json({
                message: `Email reset password berhasil dikirim ke ${user.email}.`,
                resetToken, // Untuk development/testing, hapus di production
            });
        } catch (emailError) {
            console.error('Email send error:', emailError);
            // Tetap berikan token meskipun email gagal (untuk development)
            res.json({
                message: 'Token reset berhasil dibuat, tetapi gagal mengirim email. Gunakan token berikut:',
                resetToken,
            });
        }
    } catch (error) {
        console.error('Reset password error:', error);
        res.status(500).json({ message: 'Gagal mereset password.' });
    }
};

/**
 * POST /api/auth/verify-reset-token
 * Verifikasi token reset dan set password baru
 */
export const verifyResetToken = async (req: Request, res: Response) => {
    try {
        const { token, new_password } = req.body;

        if (!token || !new_password) {
            return res.status(400).json({ message: 'Token dan password baru wajib diisi.' });
        }

        if (new_password.length < 6) {
            return res.status(400).json({ message: 'Password minimal 6 karakter.' });
        }

        // Cari user dengan token yang valid
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM users WHERE reset_token = ? AND reset_token_expiry > NOW()',
            [token]
        );

        if (rows.length === 0) {
            return res.status(400).json({ message: 'Token tidak valid atau sudah kadaluarsa.' });
        }

        const userId = rows[0].id;

        // Hash password baru
        const hashedPassword = await bcrypt.hash(new_password, 10);

        // Update password dan hapus token
        await pool.execute(
            'UPDATE users SET password = ?, reset_token = NULL, reset_token_expiry = NULL WHERE id = ?',
            [hashedPassword, userId]
        );

        res.json({ message: 'Password berhasil direset.' });
    } catch (error) {
        console.error('Verify reset token error:', error);
        res.status(500).json({ message: 'Gagal mereset password.' });
    }
};
