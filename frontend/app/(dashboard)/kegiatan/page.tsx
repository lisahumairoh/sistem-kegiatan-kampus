'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';
import { Kegiatan, JenisKegiatan, PaginationInfo } from '@/types';

export default function KegiatanPage() {
    const { user } = useAuth();
    const [kegiatan, setKegiatan] = useState<Kegiatan[]>([]);
    const [jenisOptions, setJenisOptions] = useState<JenisKegiatan[]>([]);
    const [pagination, setPagination] = useState<PaginationInfo>({ page: 1, limit: 10, total: 0, totalPages: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Filters
    const [search, setSearch] = useState('');
    const [filterJenis, setFilterJenis] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [currentPage, setCurrentPage] = useState(1);

    // Upload modal
    const [uploadModal, setUploadModal] = useState<number | null>(null);
    const [uploadFile, setUploadFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const canEdit = user?.role === 'admin' || user?.role === 'operator';
    const canDelete = user?.role === 'admin';

    const fetchKegiatan = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            if (search) params.set('search', search);
            if (filterJenis) params.set('jenis', filterJenis);
            if (filterStatus) params.set('status', filterStatus);
            params.set('page', currentPage.toString());
            params.set('limit', '10');

            const res = await api.get(`/kegiatan?${params.toString()}`);
            setKegiatan(res.data.data || []);
            setPagination(res.data.pagination || { page: 1, limit: 10, total: 0, totalPages: 0 });
        } catch (err) {
            console.error('Fetch kegiatan error:', err);
            setError('Gagal memuat data kegiatan.');
        } finally {
            setLoading(false);
        }
    }, [search, filterJenis, filterStatus, currentPage]);

    useEffect(() => {
        fetchKegiatan();
    }, [fetchKegiatan]);

    useEffect(() => {
        api.get('/jenis-kegiatan').then((res) => setJenisOptions(res.data.data || [])).catch(() => { });
    }, []);

    // Debounce search
    const [searchDebounce, setSearchDebounce] = useState('');
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchDebounce);
            setCurrentPage(1);
        }, 400);
        return () => clearTimeout(timer);
    }, [searchDebounce]);

    const handleDelete = async (id: number, judul: string) => {
        if (!confirm(`Yakin ingin menghapus kegiatan "${judul}"?`)) return;
        try {
            await api.delete(`/kegiatan/${id}`);
            setSuccess('Kegiatan berhasil dihapus.');
            fetchKegiatan();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal menghapus kegiatan.');
            setTimeout(() => setError(''), 3000);
        }
    };

    const handleUpload = async () => {
        if (!uploadFile || !uploadModal) return;
        setUploading(true);
        try {
            const formData = new FormData();
            formData.append('poster', uploadFile);
            await api.post(`/kegiatan/${uploadModal}/upload`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            setSuccess('Poster berhasil diupload.');
            setUploadModal(null);
            setUploadFile(null);
            fetchKegiatan();
            setTimeout(() => setSuccess(''), 3000);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Gagal upload poster.');
            setTimeout(() => setError(''), 3000);
        } finally {
            setUploading(false);
        }
    };

    const renderPagination = () => {
        const pages = [];
        const maxVisible = 5;
        let start = Math.max(1, currentPage - Math.floor(maxVisible / 2));
        let end = Math.min(pagination.totalPages, start + maxVisible - 1);
        if (end - start < maxVisible - 1) start = Math.max(1, end - maxVisible + 1);

        for (let i = start; i <= end; i++) {
            pages.push(
                <button key={i} className={`page-btn ${i === currentPage ? 'active' : ''}`} onClick={() => setCurrentPage(i)}>
                    {i}
                </button>
            );
        }
        return pages;
    };

    return (
        <div>
            <div className="page-header page-header-actions">
                <div>
                    <h1>Kegiatan Kampus</h1>
                    <p>Kelola semua kegiatan kampus</p>
                </div>
                {canEdit && (
                    <Link href="/kegiatan/tambah" className="btn btn-primary">
                        Tambah Kegiatan
                    </Link>
                )}
            </div>

            {error && <div className="alert alert-error"><span>⚠️</span> {error}</div>}
            {success && <div className="alert alert-success"><span>✅</span> {success}</div>}

            <div className="table-container">
                {/* Toolbar: Search + Filters */}
                <div className="table-toolbar">
                    <input
                        type="text"
                        className="search-input"
                        placeholder="Cari kegiatan berdasarkan judul..."
                        value={searchDebounce}
                        onChange={(e) => setSearchDebounce(e.target.value)}
                    />
                    <select className="filter-select" value={filterJenis} onChange={(e) => { setFilterJenis(e.target.value); setCurrentPage(1); }}>
                        <option value="">Semua Jenis</option>
                        {jenisOptions.map((j) => (
                            <option key={j.id} value={j.id}>{j.nama_jenis}</option>
                        ))}
                    </select>
                    <select className="filter-select" value={filterStatus} onChange={(e) => { setFilterStatus(e.target.value); setCurrentPage(1); }}>
                        <option value="">Semua Status</option>
                        <option value="draft">Draft</option>
                        <option value="aktif">Aktif</option>
                        <option value="selesai">Selesai</option>
                        <option value="dibatalkan">Dibatalkan</option>
                    </select>
                </div>

                {/* Table */}
                {loading ? (
                    <div className="loading-container" style={{ minHeight: '300px' }}>
                        <div className="spinner"></div>
                    </div>
                ) : kegiatan.length > 0 ? (
                    <>
                        <table className="data-table">
                            <thead>
                                <tr>
                                    <th>No</th>
                                    <th>Poster</th>
                                    <th>Judul</th>
                                    <th>Jenis</th>
                                    <th>Tanggal</th>
                                    <th>Lokasi</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {kegiatan.map((k, index) => (
                                    <tr key={k.id}>
                                        <td>{(currentPage - 1) * 10 + index + 1}</td>
                                        <td>
                                            {k.poster ? (
                                                <img src={`http://localhost:3000${k.poster}`} alt="Poster" className="poster-thumb" />
                                            ) : (
                                                <div className="no-poster"><img src="" alt="" /></div>
                                            )}
                                        </td>
                                        <td style={{ fontWeight: 600, maxWidth: '200px' }}>{k.judul}</td>
                                        <td>{k.nama_jenis}</td>
                                        <td style={{ fontSize: '13px', color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                                            {new Date(k.tanggal_mulai).toLocaleDateString('id-ID')} — {new Date(k.tanggal_selesai).toLocaleDateString('id-ID')}
                                        </td>
                                        <td style={{ fontSize: '13px' }}>{k.lokasi || '-'}</td>
                                        <td>
                                            <span className={`status-badge status-${k.status}`}>{k.status}</span>
                                        </td>
                                        <td>
                                            <div className="action-buttons">
                                                <Link href={`/kegiatan/${k.id}/peserta`} className="btn btn-sm btn-outline">Peserta</Link>
                                                {canEdit && (
                                                    <>
                                                        <Link href={`/kegiatan/${k.id}/edit`} className="btn btn-sm btn-warning">Edit</Link>
                                                        <button className="btn btn-sm btn-outline" onClick={() => setUploadModal(k.id)}>Poster</button>
                                                    </>
                                                )}
                                                {canDelete && (
                                                    <button className="btn btn-sm btn-danger" onClick={() => handleDelete(k.id, k.judul)}>Hapus</button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {/* Pagination */}
                        <div className="pagination">
                            <div className="pagination-info">
                                Menampilkan {(currentPage - 1) * pagination.limit + 1}–{Math.min(currentPage * pagination.limit, pagination.total)} dari {pagination.total} data
                            </div>
                            <div className="pagination-buttons">
                                <button className="page-btn" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
                                    ← Prev
                                </button>
                                {renderPagination()}
                                <button className="page-btn" disabled={currentPage === pagination.totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
                                    Next →
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    <div className="empty-state">
                        <div className="icon">📭</div>
                        <p>Tidak ada kegiatan ditemukan.</p>
                    </div>
                )}
            </div>

            {/* Upload Modal */}
            {uploadModal && (
                <div className="modal-overlay" onClick={() => { setUploadModal(null); setUploadFile(null); }}>
                    <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Upload Poster</h2>
                            <button className="modal-close" onClick={() => { setUploadModal(null); setUploadFile(null); }}>×</button>
                        </div>
                        <div className="upload-area" onClick={() => document.getElementById('posterInput')?.click()}>
                            {uploadFile ? (
                                <>
                                    <img src={URL.createObjectURL(uploadFile)} alt="Preview" className="upload-preview" />
                                    <p>{uploadFile.name}</p>
                                </>
                            ) : (
                                <>
                                    <div style={{ fontSize: '48px' }}>📁</div>
                                    <p>Klik untuk memilih file poster</p>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>JPG, PNG, WebP — Maks 5MB</p>
                                </>
                            )}
                            <input id="posterInput" type="file" accept="image/jpeg,image/png,image/webp" style={{ display: 'none' }} onChange={(e) => setUploadFile(e.target.files?.[0] || null)} />
                        </div>
                        <div className="modal-actions">
                            <button className="btn btn-outline" onClick={() => { setUploadModal(null); setUploadFile(null); }}>Batal</button>
                            <button className="btn btn-primary" disabled={!uploadFile || uploading} onClick={handleUpload}>
                                {uploading ? 'Mengupload...' : 'Upload'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
