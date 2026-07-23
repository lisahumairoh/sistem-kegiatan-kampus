import multer from 'multer';
import path from 'path';
import { Request } from 'express';

// Konfigurasi penyimpanan file
const storage = multer.diskStorage({
    destination: (req: Request, file: Express.Multer.File, cb) => {
        cb(null, path.join(__dirname, '../../uploads'));
    },
    filename: (req: Request, file: Express.Multer.File, cb) => {
        // Buat nama file unik: timestamp + random number + extension
        const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1e9);
        cb(null, uniqueName + path.extname(file.originalname));
    },
});

// Filter tipe file yang diizinkan
const fileFilter = (req: Request, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Tipe file tidak diizinkan. Gunakan JPG, PNG, atau WebP.'));
    }
};

// Export multer instance dengan konfigurasi
export const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024, // Maksimal 5MB
    },
});
