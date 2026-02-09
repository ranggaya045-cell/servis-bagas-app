"use client";
import React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    LayoutDashboard, Users, Bike, Wrench, Settings,
    Package, ClipboardCheck, ListTodo, Box,
    CreditCard, LogOut, ChevronLeft, ChevronRight
} from 'lucide-react';

const menuItems = [
    { title: 'Overview', icon: LayoutDashboard, link: '/dashboard' },
    { title: 'Pelanggan', icon: Users, link: '/dashboard/pelanggan' },
    { title: 'Motor', icon: Bike, link: '/dashboard/motor' },
    { title: 'Jasa Servis', icon: Settings, link: '/dashboard/jasa-servis' },
    { title: 'Sparepart', icon: Package, link: '/dashboard/sparepart' },
    { title: 'Detail & Kasir', icon: ClipboardCheck, link: '/dashboard/servis' },
    { title: 'Detail Jasa', icon: ListTodo, link: '/dashboard/detail-jasa' },
    { title: 'Detail Sparepart', icon: Box, link: '/dashboard/detail-sparepart' },
    { title: 'Riwayat Servis', icon: ClipboardCheck, link: '/dashboard/riwayat' },
    { title: 'Pembayaran', icon: CreditCard, link: '/dashboard/pembayaran' },
];

export default function Sidebar({ isOpen, toggleSidebar }) {
    const pathname = usePathname();
    const router = useRouter();
    const [admin, setAdmin] = React.useState(null);

    React.useEffect(() => {
        const savedAdmin = localStorage.getItem('admin');
        if (savedAdmin) setAdmin(JSON.parse(savedAdmin));
    }, []);

    const role = (admin?.role || 'Pelanggan').toLowerCase();
    const filteredMenu = menuItems.filter(item => {
        if (role === 'admin') {
            // Admin can see everything EXCEPT 'Riwayat Servis' (per user request)
            return item.title !== 'Riwayat Servis';
        }

        if (role === 'pelanggan') {
            const allowed = ['Overview', 'Detail & Kasir', 'Riwayat Servis', 'Pembayaran'];
            return allowed.includes(item.title);
        }
        return false;
    }).map(item => {
        // Customize titles based on role
        if (role === 'pelanggan') {
            if (item.title === 'Detail & Kasir') return { ...item, title: 'Booking Servis' };
        }
        return item;
    });


    const handleLogout = () => {
        localStorage.removeItem('admin');
        router.push('/login');
    };

    return (
        <motion.div
            initial={false}
            animate={{ width: isOpen ? '280px' : '80px' }}
            transition={{ type: 'spring', damping: 20, stiffness: 100 }}
            className="glass-card"
            style={{
                height: 'calc(100vh - 40px)',
                position: 'fixed',
                top: '20px',
                zIndex: 40,
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '24px',
                border: '1px solid var(--card-border)',
                overflow: 'hidden',
                padding: '24px 0'
            }}
        >
            {/* Brand / Toggle */}
            <div style={{ padding: '0 24px', marginBottom: '40px', display: 'flex', alignItems: 'center', justifyContent: isOpen ? 'space-between' : 'center' }}>
                {isOpen && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                        <h2 style={{ fontSize: '20px', whiteSpace: 'nowrap' }}>Servis <span style={{ color: 'var(--primary)' }}>Bagas</span></h2>
                    </motion.div>
                )}
                <button
                    onClick={toggleSidebar}
                    style={{
                        background: 'var(--glass)', border: 'none', color: 'white',
                        width: '32px', height: '32px', borderRadius: '8px',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }}
                >
                    {isOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
                </button>
            </div>

            {/* Menu Items */}
            <nav style={{ flex: 1, padding: '0 12px', overflowY: 'auto', overflowX: 'hidden' }}>
                {filteredMenu.map((item) => {
                    const isActive = pathname === item.link;
                    return (
                        <button
                            key={item.link}
                            onClick={() => router.push(item.link)}
                            style={{
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                                padding: '12px',
                                marginBottom: '8px',
                                borderRadius: '12px',
                                background: isActive ? 'linear-gradient(90deg, var(--primary), var(--secondary))' : 'transparent',
                                color: isActive ? '#0f172a' : 'var(--text-muted)',
                                border: 'none',
                                cursor: 'pointer',
                                transition: 'all 0.2s ease',
                                justifyContent: isOpen ? 'flex-start' : 'center',
                                gap: isOpen ? '12px' : '0'
                            }}
                        >
                            <item.icon size={22} />
                            {isOpen && <span style={{ fontWeight: isActive ? '700' : '500', fontSize: '15px' }}>{item.title}</span>}
                        </button>
                    );
                })}
            </nav>

            {/* Footer / Logout */}
            <div style={{ padding: '0 12px', borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
                {isOpen && admin && (
                    <div style={{ padding: '0 12px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)', marginBottom: '16px' }}>
                        <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>Logged in as:</p>
                        <p style={{ fontSize: '15px', fontWeight: '700' }}>{admin.nama}</p>
                        <span style={{
                            fontSize: '11px', fontWeight: 'bold', background: 'rgba(34,197,94,0.1)',
                            color: role === 'Admin' ? 'var(--success)' : '#3b82f6',
                            padding: '2px 8px', borderRadius: '4px', marginTop: '4px', display: 'inline-block'
                        }}>
                            {role.toUpperCase()}
                        </span>
                    </div>
                )}
                <button
                    onClick={handleLogout}
                    style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        padding: '12px',
                        borderRadius: '12px',
                        background: 'rgba(239, 68, 68, 0.1)',
                        color: 'var(--error)',
                        border: 'none',
                        cursor: 'pointer',
                        justifyContent: isOpen ? 'flex-start' : 'center',
                        gap: isOpen ? '12px' : '0'
                    }}
                >
                    <LogOut size={22} />
                    {isOpen && <span style={{ fontWeight: '600' }}>Keluar</span>}
                </button>
            </div>
        </motion.div>
    );
}
