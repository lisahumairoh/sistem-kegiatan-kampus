'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import api from '@/lib/api';
import { JenisKegiatan } from '@/types';

export default function EditKegiatanPage() {
    const router = useRouter();
    const params = useParams();
    const id = params.id;

    const [jenisOptions, setJenisOptions] = useState<JenisKegiatan[]>([]);
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(true);
    const [error, setError] = useState('');
    const [form, setForm] = useState({
        judul: '',
        deskripsi: '',
        jenis_kegiatan_id: '',
        tanggal_mulai: '',
        tanggal_selesai: '',
        lokasi: '',
        status: 'draft',
    });

    useEffect(() => {
        Promise.all([
            api.get(`/kegiatan/${id}`),
            api.get('/jenis-kegiatan'),
        ]).then(([kegiatanRes, jenisRes]) => {
            const data = kegiatanRes.data.data;
            setForm({
                judul: data.judul || '',
                deskripsi: data.deskripsi || '',
                jenis_kegiatan_id: String(data.jenis_kegiatan_id) || '',
                tanggal_mulai: data.tanggal_mulai?.split('T')[0] || '',
                tanggal_selesai: data.tanggal_selesai?.split('T')[0] || '',
                lokasi: data.lokasi || '',
                status: data.status || 'draft',
            });
            setJenisOptions(jenisRes.data.data || []);
        }).catch(() => {
            setError('Gagal memuat data kegiatan.');
        }).finally(() => {
            setFetchLoading(false);
        });
    }, [id]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        try {
            await api.put(`/kegiatan/${id}`, {
                ...form,
                jenis_kegiatan_id: Number(form.jenis_kegiatan_id),
            });
            router.push('/kegiatan');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal mengupdate kegiatan.');
        } finally {
            setLoading(false);
        }
    };

    if (fetchLoading) return <div className="loading-container"><div className="spinner"></div></div>;

    return (
        <div>
            <div className="page-header">
                <h1>Edit Kegiatan</h1>
                <p>Perbarui informasi kegiatan</p>
            </div>

            {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}

            <div className="form-card">
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="judul">Judul Kegiatan *</label>
                        <input id="judul" name="judul" type="text" className="form-input" value={form.judul} onChange={handleChange} required />
                    </div>

                    <div className="form-group">
                        <label htmlFor="deskripsi">Deskripsi</label>
                        <textarea id="deskripsi" name="deskripsi" className="form-input" value={form.deskripsi} onChange={handleChange} />
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="jenis_kegiatan_id">Jenis Kegiatan *</label>
                            <select id="jenis_kegiatan_id" name="jenis_kegiatan_id" className="form-select" value={form.jenis_kegiatan_id} onChange={handleChange} required>
                                <option value="">Pilih jenis</option>
                                {jenisOptions.map((j) => (
                                    <option key={j.id} value={j.id}>{j.nama_jenis}</option>
                                ))}
                            </select>
                        </div>
                        <div className="form-group">
                            <label htmlFor="status">Status</label>
                            <select id="status" name="status" className="form-select" value={form.status} onChange={handleChange}>
                                <option value="draft">Draft</option>
                                <option value="aktif">Aktif</option>
                                <option value="selesai">Selesai</option>
                                <option value="dibatalkan">Dibatalkan</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-row">
                        <div className="form-group">
                            <label htmlFor="tanggal_mulai">Tanggal Mulai *</label>
                            <input id="tanggal_mulai" name="tanggal_mulai" type="date" className="form-input" value={form.tanggal_mulai} onChange={handleChange} required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="tanggal_selesai">Tanggal Selesai *</label>
                            <input id="tanggal_selesai" name="tanggal_selesai" type="date" className="form-input" value={form.tanggal_selesai} onChange={handleChange} required />
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="lokasi">Lokasi</label>
                        <input id="lokasi" name="lokasi" type="text" className="form-input" value={form.lokasi} onChange={handleChange} />
                    </div>

                    <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
                        <button type="submit" className="btn btn-primary" disabled={loading}>
                            {loading ? 'Menyimpan...' : 'Update Kegiatan'}
                        </button>
                        <button type="button" className="btn btn-outline" onClick={() => router.back()}>Batal</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
