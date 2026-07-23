import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/auth';

/**
 * GET /api/jenis-kegiatan
 * List semua jenis kegiatan
 */
export const getAll = async (req: AuthRequest, res: Response) => {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM jenis_kegiatan ORDER BY id ASC'
        );
        res.json({ data: rows });
    } catch (error) {
        console.error('Get jenis kegiatan error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * GET /api/jenis-kegiatan/:id
 * Detail jenis kegiatan
 */
export const getById = async (req: AuthRequest, res: Response) => {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            'SELECT * FROM jenis_kegiatan WHERE id = ?',
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Jenis kegiatan tidak ditemukan.' });
        }

        res.json({ data: rows[0] });
    } catch (error) {
        console.error('Get jenis kegiatan by id error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * POST /api/jenis-kegiatan
 * Tambah jenis kegiatan baru (admin/operator)
 */
export const create = async (req: AuthRequest, res: Response) => {
    try {
        const { nama_jenis } = req.body;

        if (!nama_jenis) {
            return res.status(400).json({ message: 'Nama jenis kegiatan wajib diisi.' });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'INSERT INTO jenis_kegiatan (nama_jenis) VALUES (?)',
            [nama_jenis]
        );

        res.status(201).json({
            message: 'Jenis kegiatan berhasil ditambahkan.',
            data: { id: result.insertId, nama_jenis },
        });
    } catch (error: any) {
        console.error('Create jenis kegiatan error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Jenis kegiatan sudah ada.' });
        }
        res.status(500).json({ message: 'Gagal menambahkan jenis kegiatan.' });
    }
};

/**
 * PUT /api/jenis-kegiatan/:id
 * Update jenis kegiatan (admin/operator)
 */
export const update = async (req: AuthRequest, res: Response) => {
    try {
        const { nama_jenis } = req.body;

        if (!nama_jenis) {
            return res.status(400).json({ message: 'Nama jenis kegiatan wajib diisi.' });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            'UPDATE jenis_kegiatan SET nama_jenis = ? WHERE id = ?',
            [nama_jenis, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Jenis kegiatan tidak ditemukan.' });
        }

        res.json({
            message: 'Jenis kegiatan berhasil diupdate.',
            data: { id: Number(req.params.id), nama_jenis },
        });
    } catch (error: any) {
        console.error('Update jenis kegiatan error:', error);
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: 'Jenis kegiatan sudah ada.' });
        }
        res.status(500).json({ message: 'Gagal mengupdate jenis kegiatan.' });
    }
};

/**
 * DELETE /api/jenis-kegiatan/:id
 * Hapus jenis kegiatan (admin only)
 */
export const deleteJenisKegiatan = async (req: AuthRequest, res: Response) => {
    try {
        const [result] = await pool.execute<ResultSetHeader>(
            'DELETE FROM jenis_kegiatan WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Jenis kegiatan tidak ditemukan.' });
        }

        res.json({ message: 'Jenis kegiatan berhasil dihapus.' });
    } catch (error: any) {
        console.error('Delete jenis kegiatan error:', error);
        // Jika ada kegiatan yang masih menggunakan jenis ini
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(400).json({ 
                message: 'Tidak dapat menghapus. Masih ada kegiatan yang menggunakan jenis ini.' 
            });
        }
        res.status(500).json({ message: 'Gagal menghapus jenis kegiatan.' });
    }
};
