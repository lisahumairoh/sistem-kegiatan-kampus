'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import api from '@/lib/api';

export default function DashboardPage() {
    const { user } = useAuth();
    const [stats, setStats] = useState({
        totalKegiatan: 0,
        kegiatanAktif: 0,
        totalPeserta: 0,
        totalJenis: 0,
    });
    const [recentKegiatan, setRecentKegiatan] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            // Fetch kegiatan for stats
            const kegiatanRes = await api.get('/kegiatan?limit=5');
            const allKegiatanRes = await api.get('/kegiatan?limit=1000');
            const jenisRes = await api.get('/jenis-kegiatan');

            const allKegiatan = allKegiatanRes.data.data || [];
            const aktif = allKegiatan.filter((k: any) => k.status === 'aktif').length;

            setStats({
                totalKegiatan: allKegiatanRes.data.pagination?.total || allKegiatan.length,
                kegiatanAktif: aktif,
                totalPeserta: 0, // Will be updated
                totalJenis: jenisRes.data.data?.length || 0,
            });

            setRecentKegiatan(kegiatanRes.data.data || []);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="loading-container"><div className="spinner"></div></div>;
    }

    return (
        <div>
            <div className="page-header">
                <h1>Dashboard</h1>
                <p>Selamat datang kembali, <strong>{user?.nama}</strong>! 👋</p>
            </div>

            {/* Stats Cards */}
            <div className="stats-grid">
                <div className="stat-card indigo">
                    <div className="stat-icon">📋</div>
                    <div className="stat-value">{stats.totalKegiatan}</div>
                    <div className="stat-label">Total Kegiatan</div>
                </div>
                <div className="stat-card emerald">
                    <div className="stat-icon">✅</div>
                    <div className="stat-value">{stats.kegiatanAktif}</div>
                    <div className="stat-label">Kegiatan Aktif</div>
                </div>
                <div className="stat-card amber">
                    <div className="stat-icon">📂</div>
                    <div className="stat-value">{stats.totalJenis}</div>
                    <div className="stat-label">Jenis Kegiatan</div>
                </div>
                <div className="stat-card cyan">
                    <div className="stat-icon">🎓</div>
                    <div className="stat-value">{user?.role.toUpperCase()}</div>
                    <div className="stat-label">Role Anda</div>
                </div>
            </div>

            {/* Recent Activities */}
            <div className="table-container">
                <div className="table-toolbar">
                    <h3 style={{ fontSize: '16px', fontWeight: 700 }}>Kegiatan Terbaru</h3>
                </div>
                {recentKegiatan.length > 0 ? (
                    <table className="data-table">
                        <thead>
                            <tr>
                                <th>Poster</th>
                                <th>Judul</th>
                                <th>Jenis</th>
                                <th>Tanggal</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentKegiatan.map((k: any) => (
                                <tr key={k.id}>
                                    <td>
                                        {k.poster ? (
                                            <img src={`http://localhost:3000${k.poster}`} alt="Poster" className="poster-thumb" />
                                        ) : (
                                            <div className="no-poster"></div>
                                        )}
                                    </td>
                                    <td style={{ fontWeight: 600 }}>{k.judul}</td>
                                    <td>{k.nama_jenis}</td>
                                    <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                        {new Date(k.tanggal_mulai).toLocaleDateString('id-ID')}
                                    </td>
                                    <td>
                                        <span className={`status-badge status-${k.status}`}>{k.status}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="empty-state">
                        <div className="icon">📭</div>
                        <p>Belum ada kegiatan. Mulai tambahkan kegiatan baru!</p>
                    </div>
                )}
            </div>
        </div>
    );
}
