import express, { Request, Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';

// Load .env sebelum import yang lain
dotenv.config();

// Import routes
import authRoutes from './routes/authRoutes';
import jenisKegiatanRoutes from './routes/jenisKegiatanRoutes';
import kegiatanRoutes from './routes/kegiatanRoutes';
import pesertaRoutes from './routes/pesertaRoutes';
import userRoutes from './routes/userRoutes';

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware global
app.use(cors());
app.use(express.json());

// Serve folder uploads sebagai static files (untuk akses poster)
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Daftarkan semua routes
app.use('/api/auth', authRoutes);
app.use('/api/jenis-kegiatan', jenisKegiatanRoutes);
app.use('/api/kegiatan', kegiatanRoutes);
app.use('/api/peserta', pesertaRoutes);
app.use('/api/users', userRoutes);

// Root endpoint
app.get('/', (req: Request, res: Response) => {
    res.json({
        message: 'API Sistem Pendaftaran Kegiatan Kampus',
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            jenisKegiatan: '/api/jenis-kegiatan',
            kegiatan: '/api/kegiatan',
            peserta: '/api/peserta',
            users: '/api/users',
        },
    });
});

// Start server
app.listen(PORT, () => {
    console.log(`Server berjalan di http://localhost:${PORT}`);
});
