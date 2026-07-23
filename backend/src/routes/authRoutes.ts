import { Router } from 'express';
import { register, login, me, logout } from '../controllers/authController';
import { verifyResetToken } from '../controllers/userController';
import { authMiddleware } from '../middlewares/auth';

const router = Router();

// Public routes
router.post('/register', register);
router.post('/login', login);

// Protected routes
router.get('/me', authMiddleware, me);
router.post('/logout', authMiddleware, logout);

// Reset password verification (public - user klik link dari email)
router.post('/verify-reset-token', verifyResetToken);

export default router;
