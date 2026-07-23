import { Router } from 'express';
import { getAll, getById, create, update, deleteKegiatan, uploadPoster } from '../controllers/kegiatanController';
import { authMiddleware, roleMiddleware } from '../middlewares/auth';
import { upload } from '../middlewares/upload';

const router = Router();

// Semua user yang login bisa melihat kegiatan (+ search, filter, pagination)
router.get('/', authMiddleware, getAll);
router.get('/:id', authMiddleware, getById);

// Admin dan Operator bisa tambah & edit kegiatan
router.post('/', authMiddleware, roleMiddleware(['admin', 'operator']), create);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'operator']), update);

// Hanya Admin yang bisa menghapus kegiatan
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deleteKegiatan);

// Upload poster kegiatan (Admin & Operator)
router.post('/:id/upload', authMiddleware, roleMiddleware(['admin', 'operator']), upload.single('poster'), uploadPoster);

export default router;