import { Router } from 'express';
import { getAll, getById, create, update, deleteJenisKegiatan } from '../controllers/jenisKegiatanController';
import { authMiddleware, roleMiddleware } from '../middlewares/auth';

const router = Router();

// Semua user yang login bisa melihat jenis kegiatan
router.get('/', authMiddleware, getAll);
router.get('/:id', authMiddleware, getById);

// Admin dan Operator bisa tambah & edit
router.post('/', authMiddleware, roleMiddleware(['admin', 'operator']), create);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'operator']), update);

// Hanya Admin yang bisa menghapus
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deleteJenisKegiatan);

export default router;
