'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import api from '@/lib/api';

export default function RegisterPage() {
    const router = useRouter();
    const [nama, setNama] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            await api.post('/auth/register', { nama, email, password });
            setSuccess('Registrasi berhasil! Silakan login.');
            setTimeout(() => router.push('/login'), 2000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Registrasi gagal.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-card">
                <span className="brand-emoji">📝</span>
                <h1>Daftar Akun</h1>
                <p className="subtitle">Buat akun untuk mengakses sistem</p>

                {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}
                {success && <div className="alert alert-success"><span>✅</span> {success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="nama">Nama Lengkap</label>
                        <input id="nama" type="text" className="form-input" placeholder="Masukkan nama lengkap" value={nama} onChange={(e) => setNama(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input id="email" type="email" className="form-input" placeholder="Masukkan email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="password">Password</label>
                        <input id="password" type="password" className="form-input" placeholder="Minimal 6 karakter" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? 'Memproses...' : 'Daftar'}
                    </button>
                </form>

                <div className="auth-link">
                    Sudah punya akun? <Link href="/login">Login di sini</Link>
                </div>
            </div>
        </div>
    );
}
