'use client';

import React, { useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import api from '@/lib/api';

function ResetPasswordForm() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Password dan konfirmasi password tidak sama.');
            return;
        }

        setLoading(true);
        try {
            await api.post('/auth/verify-reset-token', { token, new_password: password });
            setSuccess('Password berhasil direset! Silakan login dengan password baru.');
            setTimeout(() => router.push('/login'), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal mereset password.');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="auth-container">
                <div className="auth-card">
                    <div className="alert alert-error">
                        <span>⚠️</span> Token reset password tidak ditemukan. Silakan minta admin untuk mengirimkan ulang.
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="auth-container">
            <div className="auth-card">
                <span className="brand-emoji">🔑</span>
                <h1>Reset Password</h1>
                <p className="subtitle">Masukkan password baru Anda</p>

                {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}
                {success && <div className="alert alert-success"><span>✅</span> {success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="password">Password Baru</label>
                        <input id="password" type="password" className="form-input" placeholder="Minimal 6 karakter" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
                    </div>
                    <div className="form-group">
                        <label htmlFor="confirmPassword">Konfirmasi Password</label>
                        <input id="confirmPassword" type="password" className="form-input" placeholder="Ulangi password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} minLength={6} required />
                    </div>
                    <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                        {loading ? 'Memproses...' : 'Reset Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={<div className="loading-container"><div className="spinner"></div></div>}>
            <ResetPasswordForm />
        </Suspense>
    );
}
