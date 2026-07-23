import { Router } from 'express';
import { getByKegiatan, create, update, deletePeserta } from '../controllers/pesertaController';
import { authMiddleware, roleMiddleware } from '../middlewares/auth';

const router = Router();

// Semua user yang login bisa melihat peserta kegiatan
router.get('/:kegiatanId', authMiddleware, getByKegiatan);

// Admin dan Operator bisa tambah & edit peserta
router.post('/', authMiddleware, roleMiddleware(['admin', 'operator']), create);
router.put('/:id', authMiddleware, roleMiddleware(['admin', 'operator']), update);

// Hanya Admin yang bisa menghapus peserta
router.delete('/:id', authMiddleware, roleMiddleware(['admin']), deletePeserta);

export default router;
