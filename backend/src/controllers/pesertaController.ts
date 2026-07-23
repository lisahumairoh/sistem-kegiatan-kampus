import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/auth';

/**
 * GET /api/peserta/:kegiatanId
 * List semua peserta untuk kegiatan tertentu
 */
export const getByKegiatan = async (req: AuthRequest, res: Response) => {
    try {
        const kegiatanId = req.params.kegiatanId;

        // Cek apakah kegiatan ada
        const [kegiatan] = await pool.execute<RowDataPacket[]>(
            'SELECT id, judul FROM kegiatan WHERE id = ?',
            [kegiatanId]
        );

        if (kegiatan.length === 0) {
            return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
        }

        // Ambil daftar peserta
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM peserta_kegiatan WHERE kegiatan_id = ? ORDER BY created_at DESC',
            [kegiatanId]
        );

        res.json({
            kegiatan: kegiatan[0],
            data: rows,
            total: rows.length,
        });
    } catch (error) {
        console.error('Get peserta error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * POST /api/peserta
 * Tambah peserta ke kegiatan (admin/operator)
 */
export const create = async (req: AuthRequest, res: Response) => {
    try {
        const { kegiatan_id, nama_peserta, nim, email, no_telepon } = req.body;

        if (!kegiatan_id || !nama_peserta) {
            return res.status(400).json({ message: 'Kegiatan ID dan nama peserta wajib diisi.' });
        }

        // Cek apakah kegiatan ada
        const [kegiatan] = await pool.execute<RowDataPacket[]>(
            'SELECT id FROM kegiatan WHERE id = ?',
            [kegiatan_id]
        );

        if (kegiatan.length === 0) {
            return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO peserta_kegiatan (kegiatan_id, nama_peserta, nim, email, no_telepon) VALUES (?, ?, ?, ?, ?)',
            [kegiatan_id, nama_peserta, nim || null, email || null, no_telepon || null]
        );

        res.status(201).json({
            message: 'Peserta berhasil ditambahkan.',
            data: {
                id: result.insertId,
                kegiatan_id,
                nama_peserta,
                nim,
                email,
                no_telepon,
            },
        });
    } catch (error) {
        console.error('Create peserta error:', error);
        res.status(500).json({ message: 'Gagal menambahkan peserta.' });
    }
};

/**
 * PUT /api/peserta/:id
 * Update data peserta (admin/operator)
 */
export const update = async (req: AuthRequest, res: Response) => {
    try {
        const { nama_peserta, nim, email, no_telepon } = req.body;

        if (!nama_peserta) {
            return res.status(400).json({ message: 'Nama peserta wajib diisi.' });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'UPDATE peserta_kegiatan SET nama_peserta = ?, nim = ?, email = ?, no_telepon = ? WHERE id = ?',
            [nama_peserta, nim || null, email || null, no_telepon || null, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Peserta tidak ditemukan.' });
        }

        res.json({
            message: 'Data peserta berhasil diupdate.',
            data: { id: Number(req.params.id), nama_peserta, nim, email, no_telepon },
        });
    } catch (error) {
        console.error('Update peserta error:', error);
        res.status(500).json({ message: 'Gagal mengupdate data peserta.' });
    }
};

/**
 * DELETE /api/peserta/:id
 * Hapus peserta (admin only)
 */
export const deletePeserta = async (req: AuthRequest, res: Response) => {
    try {
        const [result] = await pool.execute<ResultSetHeader>(
            'DELETE FROM peserta_kegiatan WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Peserta tidak ditemukan.' });
        }

        res.json({ message: 'Peserta berhasil dihapus.' });
    } catch (error) {
        console.error('Delete peserta error:', error);
        res.status(500).json({ message: 'Gagal menghapus peserta.' });
    }
};
