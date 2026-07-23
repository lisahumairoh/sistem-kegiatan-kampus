import { Router } from 'express';
import { getAll, create, update, deleteUser, resetPassword } from '../controllers/userController';
import { authMiddleware, roleMiddleware } from '../middlewares/auth';

const router = Router();

// Semua endpoint user management hanya untuk Admin
router.use(authMiddleware, roleMiddleware(['admin']));

router.get('/', getAll);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', deleteUser);
router.post('/:id/reset-password', resetPassword);

export default router;
