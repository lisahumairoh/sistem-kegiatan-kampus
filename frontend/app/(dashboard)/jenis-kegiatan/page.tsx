'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { JenisKegiatan } from '@/types';

export default function JenisKegiatanPage() {
    const { user } = useAuth();
    const [data, setData] = useState<JenisKegiatan[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form state
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [namaJenis, setNamaJenis] = useState('');
    const [formLoading, setFormLoading] = useState(false);

    const canEdit = user?.role === 'admin' || user?.role === 'operator';
    const canDelete = user?.role === 'admin';

    const fetchData = async () => {
        try {
            const res = await api.get('/jenis-kegiatan');
            setData(res.data.data || []);
        } catch {
            setError('Gagal memuat data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchData(); }, []);

    const resetForm = () => {
        setNamaJenis('');
        setEditId(null);
        setShowForm(false);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        setError('');

        try {
            if (editId) {
                await api.put(`/jenis-kegiatan/${editId}`, { nama_jenis: namaJenis });
                setSuccess('Jenis kegiatan berhasil diupdate.');
            } else {
                await api.post('/jenis-kegiatan', { nama_jenis: namaJenis });
                setSuccess('Jenis kegiatan berhasil ditambahkan.');
            }
            resetForm();
            fetchData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menyimpan data.');
            setTimeout(() => setError(''), 3000);
        } finally {
            setFormLoading(false);
        }
    };

    const handleEdit = (item: JenisKegiatan) => {
        setNamaJenis(item.nama_jenis);
        setEditId(item.id);
        setShowForm(true);
    };

    const handleDelete = async (id: number, nama: string) => {
        if (!confirm(`Yakin ingin menghapus jenis "${nama}"?`)) return;
        try {
            await api.delete(`/jenis-kegiatan/${id}`);
            setSuccess('Jenis kegiatan berhasil dihapus.');
            fetchData();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menghapus.');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Jenis Kegiatan</h1>
                    <p>Kelola kategori jenis kegiatan kampus</p>
                </div>
                {canEdit && (
                    <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
                        Tambah Data
                    </button>
                )}
            </div>

            {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}
            {success && <div className="alert alert-success"><span>✅</span> {success}</div>}

            {/* Form Inline */}
            {showForm && (
                <div className="form-card" style={{ marginBottom: '24px', maxWidth: '500px' }}>
                    <h3 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: 700 }}>
                        {editId ? 'Edit Jenis Kegiatan' : 'Tambah Jenis Baru'}
                    </h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label htmlFor="nama_jenis">Nama Jenis Kegiatan *</label>
                            <input id="nama_jenis" className="form-input" placeholder="Contoh: Seminar, Workshop..." value={namaJenis} onChange={(e) => setNamaJenis(e.target.value)} required />
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button type="submit" className="btn btn-primary" disabled={formLoading}>
                                {formLoading ? 'Menyimpan...' : 'Simpan'}
                            </button>
                            <button type="button" className="btn btn-outline" onClick={resetForm}>Batal</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tabel */}
            <div className="table-container">
                {data.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Nama Jenis</th>
                                <th>Dibuat</th>
                                {(canEdit || canDelete) && <th>Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {data.map((item, index) => (
                                <tr key={item.id}>
                                    <td>{index + 1}</td>
                                    <td style={{ fontWeight: 600 }}>{item.nama_jenis}</td>
                                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        {item.created_at ? new Date(item.created_at).toLocaleDateString('id-ID') : '-'}
                                    </td>
                                    {(canEdit || canDelete) && (
                                        <td>
                                            <div className="action-buttons">
                                                {canEdit && <button className="btn btn-sm btn-warning" onClick={() => handleEdit(item)}>Edit</button>}
                                                {canDelete && <button className="btn btn-sm btn-danger" onClick={() => handleDelete(item.id, item.nama_jenis)}>Hapus</button>}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state">
                        <div className="icon">📂</div>
                        <p>Belum ada jenis kegiatan. Tambahkan yang pertama!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
