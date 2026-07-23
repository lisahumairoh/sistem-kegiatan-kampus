import { Request, Response } from 'express';
import { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import pool from '../config/db';
import { AuthRequest } from '../middlewares/auth';

/**
 * GET /api/kegiatan?search=&jenis=&status=&page=&limit=
 * List kegiatan dengan search, filter, dan pagination
 */
export const getAll = async (req: AuthRequest, res: Response) => {
    try {
        const { search, jenis, status, page = '1', limit = '10' } = req.query;

        let baseSql = `FROM kegiatan k JOIN jenis_kegiatan jk ON k.jenis_kegiatan_id = jk.id`;
        const conditions: string[] = [];
        const params: any[] = [];

        // Search berdasarkan judul
        if (search && typeof search === 'string' && search.trim()) {
            conditions.push('k.judul LIKE ?');
            params.push(`%${search.trim()}%`);
        }

        // Filter berdasarkan jenis kegiatan
        if (jenis && typeof jenis === 'string') {
            conditions.push('k.jenis_kegiatan_id = ?');
            params.push(Number(jenis));
        }

        // Filter berdasarkan status
        if (status && typeof status === 'string') {
            conditions.push('k.status = ?');
            params.push(status);
        }

        // Gabungkan conditions
        if (conditions.length > 0) {
            baseSql += ' WHERE ' + conditions.join(' AND ');
        }

        // Hitung total data untuk pagination
        const countSql = `SELECT COUNT(*) as total ${baseSql}`;
        const [countRows] = await pool.execute<RowDataPacket[]>(countSql, params);
        const total = countRows[0].total;

        // Query data dengan pagination
        const pageNum = Math.max(1, parseInt(page as string) || 1);
        const limitNum = Math.max(1, Math.min(100, parseInt(limit as string) || 10));
        const offset = (pageNum - 1) * limitNum;
        const totalPages = Math.ceil(total / limitNum);

        const dataSql = `SELECT k.*, jk.nama_jenis ${baseSql} ORDER BY k.created_at DESC LIMIT ? OFFSET ?`;
        const dataParams = [...params, limitNum, offset];
        const [rows] = await pool.execute<RowDataPacket[]>(dataSql, dataParams);

        res.json({
            data: rows,
            pagination: {
                page: pageNum,
                limit: limitNum,
                total,
                totalPages,
            },
        });
    } catch (error) {
        console.error('Get kegiatan error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * GET /api/kegiatan/:id
 * Detail kegiatan berdasarkan ID
 */
export const getById = async (req: AuthRequest, res: Response) => {
    try {
        const [rows] = await pool.execute<RowDataPacket[]>(
            `SELECT k.*, jk.nama_jenis 
             FROM kegiatan k 
             JOIN jenis_kegiatan jk ON k.jenis_kegiatan_id = jk.id 
             WHERE k.id = ?`,
            [req.params.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
        }

        res.json({ data: rows[0] });
    } catch (error) {
        console.error('Get kegiatan by id error:', error);
        res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
    }
};

/**
 * POST /api/kegiatan
 * Tambah kegiatan baru (admin/operator)
 */
export const create = async (req: AuthRequest, res: Response) => {
    try {
        const { judul, deskripsi, jenis_kegiatan_id, tanggal_mulai, tanggal_selesai, lokasi, status } = req.body;

        // Validasi input
        if (!judul || !jenis_kegiatan_id || !tanggal_mulai || !tanggal_selesai) {
            return res.status(400).json({
                message: 'Judul, jenis kegiatan, tanggal mulai, dan tanggal selesai wajib diisi.',
            });
        }

        const createdBy = req.user?.id || null;

        const [result] = await pool.execute<ResultSetHeader>(
            `INSERT INTO kegiatan (judul, deskripsi, jenis_kegiatan_id, tanggal_mulai, tanggal_selesai, lokasi, status, created_by) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [judul, deskripsi || null, jenis_kegiatan_id, tanggal_mulai, tanggal_selesai, lokasi || null, status || 'draft', createdBy]
        );

        res.status(201).json({
            message: 'Kegiatan berhasil ditambahkan.',
            data: { id: result.insertId, judul, jenis_kegiatan_id, status: status || 'draft' },
        });
    } catch (error) {
        console.error('Create kegiatan error:', error);
        res.status(500).json({ message: 'Gagal menambahkan kegiatan.' });
    }
};

/**
 * PUT /api/kegiatan/:id
 * Update kegiatan (admin/operator)
 */
export const update = async (req: AuthRequest, res: Response) => {
    try {
        const { judul, deskripsi, jenis_kegiatan_id, tanggal_mulai, tanggal_selesai, lokasi, status } = req.body;

        if (!judul || !jenis_kegiatan_id || !tanggal_mulai || !tanggal_selesai) {
            return res.status(400).json({
                message: 'Judul, jenis kegiatan, tanggal mulai, dan tanggal selesai wajib diisi.',
            });
        }

        const [result] = await pool.execute<ResultSetHeader>(
            `UPDATE kegiatan SET judul = ?, deskripsi = ?, jenis_kegiatan_id = ?, tanggal_mulai = ?, tanggal_selesai = ?, lokasi = ?, status = ? WHERE id = ?`,
            [judul, deskripsi || null, jenis_kegiatan_id, tanggal_mulai, tanggal_selesai, lokasi || null, status || 'draft', req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
        }

        res.json({
            message: 'Kegiatan berhasil diupdate.',
            data: { id: Number(req.params.id), judul, status },
        });
    } catch (error) {
        console.error('Update kegiatan error:', error);
        res.status(500).json({ message: 'Gagal mengupdate kegiatan.' });
    }
};

/**
 * DELETE /api/kegiatan/:id
 * Hapus kegiatan (admin only)
 */
export const deleteKegiatan = async (req: AuthRequest, res: Response) => {
    try {
        const [result] = await pool.execute<ResultSetHeader>(
            'DELETE FROM kegiatan WHERE id = ?',
            [req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
        }

        res.json({ message: 'Kegiatan berhasil dihapus.' });
    } catch (error) {
        console.error('Delete kegiatan error:', error);
        res.status(500).json({ message: 'Gagal menghapus kegiatan.' });
    }
};

/**
 * POST /api/kegiatan/:id/upload
 * Upload poster kegiatan (admin/operator)
 */
export const uploadPoster = async (req: AuthRequest, res: Response) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: 'File poster wajib diupload.' });
        }

        const posterPath = `/uploads/${req.file.filename}`;

        const [result] = await pool.execute<ResultSetHeader>(
            'UPDATE kegiatan SET poster = ? WHERE id = ?',
            [posterPath, req.params.id]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Kegiatan tidak ditemukan.' });
        }

        res.json({
            message: 'Poster berhasil diupload.',
            poster: posterPath,
        });
    } catch (error) {
        console.error('Upload poster error:', error);
        res.status(500).json({ message: 'Gagal upload poster.' });
    }
};