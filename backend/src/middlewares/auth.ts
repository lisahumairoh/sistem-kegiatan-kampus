import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

// 1. Definisikan tipe data untuk Payload JWT
interface JwtPayload {
    id: number;
    email: string;
    role: 'admin' | 'operator' | 'viewer';
}

// 2. Extend interface Request bawaan Express agar mengenali properti 'user'
export interface AuthRequest extends Request {
    user?: JwtPayload;
}

/**
 * Middleware untuk memverifikasi JWT Token
 */
export const authMiddleware = (req: AuthRequest, res: Response, next: NextFunction) => {
    // Ambil token dari header 'Authorization'
    const authHeader = req.headers.authorization;

    // Cek apakah header ada dan berawalan 'Bearer '
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan atau format salah.' });
    }

    // Pisahkan string 'Bearer ' dan ambil token aslinya
    const token = authHeader.split(' ')[1];

    try {
        // Verifikasi token menggunakan secret key dari .env
        const secret = process.env.JWT_SECRET as string;
        const decoded = jwt.verify(token, secret) as JwtPayload;

        // Sisipkan data hasil decode (id, email, role) ke dalam object Request
        req.user = decoded;

        // Lanjut ke proses berikutnya (controller / middleware selanjutnya)
        next();
    } catch (error) {
        return res.status(403).json({ message: 'Akses ditolak. Token tidak valid atau sudah kadaluarsa.' });
    }
};

/**
 * Middleware untuk mengecek Role user (Harus dipanggil SETELAH authMiddleware)
 * Menerima parameter array berisi role yang diizinkan
 */
export const roleMiddleware = (allowedRoles: string[]) => {
    return (req: AuthRequest, res: Response, next: NextFunction) => {
        // Pastikan req.user sudah diisi oleh authMiddleware
        if (!req.user) {
            return res.status(401).json({ message: 'Autentikasi diperlukan.' });
        }

        // Cek apakah role user saat ini ada di dalam daftar role yang diizinkan
        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                message: `Akses ditolak. Fitur ini tidak tersedia untuk role: ${req.user.role}.`
            });
        }

        // Jika lolos, lanjut ke controller
        next();
    };
};