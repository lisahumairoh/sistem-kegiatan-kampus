'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Peserta } from '@/types';

export default function PesertaPage() {
    const params = useParams();
    const router = useRouter();
    const kegiatanId = params.id;
    const { user } = useAuth();

    const [kegiatan, setKegiatan] = useState<any>(null);
    const [peserta, setPeserta] = useState<Peserta[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Form states
    const [showForm, setShowForm] = useState(false);
    const [editId, setEditId] = useState<number | null>(null);
    const [formLoading, setFormLoading] = useState(false);
    const [form, setForm] = useState({ nama_peserta: '', nim: '', email: '', no_telepon: '' });

    const canEdit = user?.role === 'admin' || user?.role === 'operator';
    const canDelete = user?.role === 'admin';

    const fetchPeserta = async () => {
        try {
            const res = await api.get(`/peserta/${kegiatanId}`);
            setKegiatan(res.data.kegiatan);
            setPeserta(res.data.data || []);
        } catch (err) {
            setError('Gagal memuat data peserta.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPeserta(); }, [kegiatanId]);

    const resetForm = () => {
        setForm({ nama_peserta: '', nim: '', email: '', no_telepon: '' });
        setEditId(null);
        setShowForm(false);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setFormLoading(true);
        setError('');

        try {
            if (editId) {
                await api.put(`/peserta/${editId}`, form);
                setSuccess('Data peserta berhasil diupdate.');
            } else {
                await api.post('/peserta', { ...form, kegiatan_id: Number(kegiatanId) });
                setSuccess('Peserta berhasil ditambahkan.');
            }
            resetForm();
            fetchPeserta();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menyimpan data peserta.');
            setTimeout(() => setError(''), 3000);
        } finally {
            setFormLoading(false);
        }
    };

    const handleEdit = (p: Peserta) => {
        setForm({ nama_peserta: p.nama_peserta, nim: p.nim || '', email: p.email || '', no_telepon: p.no_telepon || '' });
        setEditId(p.id);
        setShowForm(true);
    };

    const handleDelete = async (id: number, nama: string) => {
        if (!confirm(`Yakin ingin menghapus peserta "${nama}"?`)) return;
        try {
            await api.delete(`/peserta/${id}`);
            setSuccess('Peserta berhasil dihapus.');
            fetchPeserta();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menghapus peserta.');
            setTimeout(() => setError(''), 3000);
        }
    };

    if (loading) return <div className="loading-container"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Peserta Kegiatan</h1>
                    <p>{kegiatan?.judul || 'Loading...'}</p>
                </div>
                <div style={{ display: 'flex', gap: '12px' }}>
                    {canEdit && (
                        <button className="btn btn-primary" onClick={() => { resetForm(); setShowForm(true); }}>
                            Tambah Peserta
                        </button>
                    )}
                    <button className="btn btn-outline" onClick={() => router.push('/kegiatan')}>
                        ← Kembali
                    </button>
                </div>
            </div>

            {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}
            {success && <div className="alert alert-success"><span>✅</span> {success}</div>}

            {/* Form Tambah/Edit Peserta */}
            {showForm && (
                <div className="form-card" style={{ marginBottom: '24px' }}>
                    <h3 style={{ marginBottom: '16px', fontSize: '16px', fontWeight: 700 }}>
                        {editId ? 'Edit Peserta' : 'Tambah Peserta Baru'}
                    </h3>
                    <form onSubmit={handleSubmit}>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="nama_peserta">Nama Peserta *</label>
                                <input id="nama_peserta" name="nama_peserta" className="form-input" placeholder="Nama lengkap" value={form.nama_peserta} onChange={handleChange} required />
                            </div>
                            <div className="form-group">
                                <label htmlFor="nim">NIM</label>
                                <input id="nim" name="nim" className="form-input" placeholder="NIM mahasiswa" value={form.nim} onChange={handleChange} />
                            </div>
                        </div>
                        <div className="form-row">
                            <div className="form-group">
                                <label htmlFor="email">Email</label>
                                <input id="email" name="email" type="email" className="form-input" placeholder="Email peserta" value={form.email} onChange={handleChange} />
                            </div>
                            <div className="form-group">
                                <label htmlFor="no_telepon">No. Telepon</label>
                                <input id="no_telepon" name="no_telepon" className="form-input" placeholder="No. telepon" value={form.no_telepon} onChange={handleChange} />
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button type="submit" className="btn btn-primary" disabled={formLoading}>
                                {formLoading ? 'Menyimpan...' : editId ? 'Update' : 'Simpan'}
                            </button>
                            <button type="button" className="btn btn-outline" onClick={resetForm}>Batal</button>
                        </div>
                    </form>
                </div>
            )}

            {/* Tabel Peserta */}
            <div className="table-container">
                <div className="table-toolbar">
                    <h3 style={{ fontSize: '14px', fontWeight: 600 }}>Total Peserta: {peserta.length}</h3>
                </div>
                {peserta.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>No</th>
                                <th>Nama</th>
                                <th>NIM</th>
                                <th>Email</th>
                                <th>No. Telepon</th>
                                {(canEdit || canDelete) && <th>Aksi</th>}
                            </tr>
                        </thead>
                        <tbody>
                            {peserta.map((p, index) => (
                                <tr key={p.id}>
                                    <td>{index + 1}</td>
                                    <td style={{ fontWeight: 600 }}>{p.nama_peserta}</td>
                                    <td>{p.nim || '-'}</td>
                                    <td>{p.email || '-'}</td>
                                    <td>{p.no_telepon || '-'}</td>
                                    {(canEdit || canDelete) && (
                                        <td>
                                            <div className="action-buttons">
                                                {canEdit && <button className="btn btn-sm btn-warning" onClick={() => handleEdit(p)}>Edit</button>}
                                                {canDelete && <button className="btn btn-sm btn-danger" onClick={() => handleDelete(p.id, p.nama_peserta)}>Hapus</button>}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state">
                        <p>Belum ada peserta terdaftar.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
