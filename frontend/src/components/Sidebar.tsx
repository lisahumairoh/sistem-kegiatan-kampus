'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

const Sidebar = () => {
    const { user, logout } = useAuth();
    const pathname = usePathname();

    if (!user) return null;

    const menuItems = [
        { href: '/dashboard', label: 'Dashboard', roles: ['admin', 'operator', 'viewer'] },
        { href: '/kegiatan', label: 'Kegiatan', roles: ['admin', 'operator', 'viewer'] },
        { href: '/jenis-kegiatan', label: 'Jenis Kegiatan', roles: ['admin', 'operator'] },
        { href: '/users', label: 'User Management', roles: ['admin'] },
    ];

    const filteredMenu = menuItems.filter((item) => item.roles.includes(user.role));

    const getRoleBadgeColor = (role: string) => {
        switch (role) {
            case 'admin': return 'bg-red-500/10 text-red-700 border-red-500/20';
            case 'operator': return 'bg-amber-500/10 text-amber-700 border-amber-500/20';
            case 'viewer': return 'bg-emerald-500/10 text-emerald-700 border-emerald-500/20';
            default: return 'bg-gray-500/10 text-gray-700';
        }
    };

    return (
        <aside className="sidebar">
            <div className="sidebar-brand">
                <h1 className="brand-text">Kegiatan Kampus</h1>
            </div>

            {/* User Info */}
            <div className="sidebar-user">
                <div className="user-avatar">
                    {user.nama.charAt(0).toUpperCase()}
                </div>
                <div className="user-info">
                    <p className="user-name">{user.nama}</p>
                    <span className={`role-badge ${getRoleBadgeColor(user.role)}`}>
                        {user.role.toUpperCase()}
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="sidebar-nav">
                <p className="nav-label">MENU</p>
                {filteredMenu.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={`nav-item ${pathname === item.href || pathname.startsWith(item.href + '/') ? 'active' : ''}`}
                    >
                        <span className="nav-icon">{item.icon}</span>
                        <span className="nav-text">{item.label}</span>
                    </Link>
                ))}
            </nav>

            {/* Logout */}
            <div className="sidebar-footer">
                <button onClick={logout} className="logout-btn">
                    <span>🚪</span>
                    <span>Logout</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
