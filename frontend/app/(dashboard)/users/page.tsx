'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { User } from '@/types';

export default function UsersPage() {
    const { user: currentUser } = useAuth();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [showModal, setShowModal] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [formLoading, setFormLoading] = useState(false);
    const [form, setForm] = useState({ nama: '', email: '', password: '', role: 'viewer' });

    const fetchUsers = async () => {
        try {
            const res = await api.get('/users');
            setUsers(res.data.data || []);
        } catch {
            setError('Gagal memuat data user.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, []);

    const resetForm = () => {
        setForm({ nama: '', email: '', password: '', role: 'viewer' });
        setEditId(null);
        setShowModal(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        setError('');

        try {
            if (editId) {
                await api.put(`/users/${editId}`, { nama: form.nama, email: form.email, role: form.role });
                setSuccess('User berhasil diupdate.');
            } else {
                await api.post('/users', form);
                setSuccess('User berhasil ditambahkan.');
            }
            resetForm();
            fetchUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menyimpan user.');
            setTimeout(() => setError(''), 3000);
        } finally {
            setFormLoading(false);
        }
    };

    const handleEdit = (u: User) => {
        setForm({ nama: u.nama, email: u.email, password: '', role: u.role });
        setEditId(u.id);
        setShowModal(true);
    };

    const handleDelete = async (id: number, nama: string) => {
        if (!confirm(`Yakin ingin menghapus user "${nama}"?`)) return;
        try {
            await api.delete(`/users/${id}`);
            setSuccess('User berhasil dihapus.');
            fetchUsers();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menghapus user.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleResetPassword = async (id: number, nama: string) => {
        if (!confirm(`Kirim email reset password untuk "${nama}"?`)) return;
        try {
            const res = await api.post(`/users/${id}/reset-password`);
            setSuccess(res.data.message || 'Reset password berhasil.');
            setTimeout(() => setSuccess(''), 5000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal mereset password.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const getRoleBadgeClass = (role: string) => {
        switch (role) {
            case 'admin': return 'bg-red-500/20 text-red-300 border-red-500/30';
            case 'operator': return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
            case 'viewer': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
            default: return '';
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

    // Hanya admin yang bisa akses
    if (currentUser?.role !== 'admin') {
        return (
            <div className="empty-state" style={{ minHeight: '60vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <div className="icon">🔒</div>
                <p>Akses ditolak. Halaman ini hanya untuk Admin.</p>
            </div>
        );
    }

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>User Management</h1>
                    <p>Kelola akun pengguna dan hak akses</p>
                </div>
                <button className="btn btn-primary" onClick={() => { resetForm(); setShowModal(true); }}>
                    Tambah User
                </button>
            </div>

            {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}
            {success && <div className="alert alert-success"><span>✅</span> {success}</div>}

            {/* Tabel User */}
            <div className="table-container">
                <table className="data-table">
                    <thead>
                        <tr>
                            <th>No</th>
                            <th>Nama</th>
                            <th>Email</th>
                            <th>Role</th>
                            <th>Dibuat</th>
                            <th>Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.map((u, index) => (
                            <tr key={u.id}>
                                <td>{index + 1}</td>
                                <td style={{ fontWeight: 600 }}>{u.nama}</td>
                                <td style={{ color: 'var(--text-secondary)' }}>{u.email}</td>
                                <td>
                                    <span className={`role-badge ${getRoleBadgeClass(u.role)}`}>
                                        {u.role.toUpperCase()}
                                    </span>
                                </td>
                                <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                    {u.created_at ? new Date(u.created_at).toLocaleDateString('id-ID') : '-'}
                                </td>
                                <td>
                                    <div className="action-buttons">
                                        <button className="btn btn-sm btn-warning" onClick={() => handleEdit(u)}>Edit</button>
                                        <button className="btn btn-sm btn-outline" onClick={() => handleResetPassword(u.id, u.nama)} title="Reset Password">Reset Password</button>
                                        {u.id !== currentUser?.id && (
                                            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(u.id, u.nama)}>Hapus</button>
                                        )}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal Tambah/Edit User */}
            {showModal && (
                <div className="modal-overlay" onClick={resetForm}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editId ? 'Edit User' : 'Tambah User Baru'}</h2>
                            <button className="modal-close" onClick={resetForm}>×</button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <label htmlFor="nama">Nama Lengkap *</label>
                                <input id="nama" name="nama" className="form-input" placeholder="Nama lengkap" value={form.nama} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="email">Email *</label>
                                <input id="email" name="email" type="email" className="form-input" placeholder="Email" value={form.email} onChange={handleChange} required />
                            </div>
                            {!editId && (
                                <div className="form-group">
                                    <label htmlFor="password">Password *</label>
                                    <input id="password" name="password" type="password" className="form-input" placeholder="Minimal 6 karakter" value={form.password} onChange={handleChange} minLength={6} required />
                                </div>
                            )}
                            <div className="form-group">
                                <label htmlFor="role">Role *</label>
                                <select id="role" name="role" className="form-select" value={form.role} onChange={handleChange}>
                                    <option value="viewer">Viewer</option>
                                    <option value="operator">Operator</option>
                                    <option value="admin">Admin</option>
                                </select>
                            </div>
                            <div className="modal-actions">
                                <button type="button" className="btn btn-outline" onClick={resetForm}>Batal</button>
                                <button type="submit" className="btn btn-primary" disabled={formLoading}>
                                    {formLoading ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
