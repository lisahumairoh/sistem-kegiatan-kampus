export interface User {
    id: number;
    nama: string;
    email: string;
    role: 'admin' | 'operator' | 'viewer';
    created_at?: string;
    updated_at?: string;
}

export interface JenisKegiatan {
    id: number;
    nama_jenis: string;
    created_at?: string;
}

export interface Kegiatan {
    id: number;
    judul: string;
    deskripsi: string;
    jenis_kegiatan_id: number;
    nama_jenis: string;
    tanggal_mulai: string;
    tanggal_selesai: string;
    lokasi: string;
    poster: string | null;
    status: 'draft' | 'aktif' | 'selesai' | 'dibatalkan';
    created_by: number;
    created_at?: string;
    updated_at?: string;
}

export interface Peserta {
    id: number;
    kegiatan_id: number;
    nama_peserta: string;
    nim: string;
    email: string;
    no_telepon: string;
    created_at?: string;
}

export interface PaginationInfo {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
}

export interface ApiResponse<T> {
    data: T;
    message?: string;
    pagination?: PaginationInfo;
}
