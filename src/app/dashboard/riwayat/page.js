"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Bike, ClipboardCheck, Clock, Search, ArrowRight, History } from 'lucide-react';
import Link from 'next/link';

export default function RiwayatServisPage() {
    const [user, setUser] = useState(null);
    const [servis, setServis] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const savedUser = localStorage.getItem('admin');
        if (savedUser) setUser(JSON.parse(savedUser));
        fetchServis();
    }, []);

    const fetchServis = async () => {
        try {
            const res = await fetch('/api/servis');
            const data = await res.json();
            setServis(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const role = (user?.role || 'Pelanggan').toLowerCase();

    // Filter logic: Only show Completed/Cancelled services for the logged-in user
    const filtered = servis.filter(s => {
        const matchesSearch = s.no_polisi?.toLowerCase().includes(search.toLowerCase()) ||
            s.nama_pelanggan?.toLowerCase().includes(search.toLowerCase());

        // For Pelanggan: match ID/Name AND Status must be 'Selesai' or 'Batal'
        if (role === 'pelanggan') {
            const isMine = user?.id_pelanggan ? (s.id_pelanggan == user.id_pelanggan) : (s.nama_pelanggan === user?.nama);
            const isHistory = ['Selesai', 'Batal'].includes(s.status_servis);
            return matchesSearch && isMine && isHistory;
        }

        // For Admin: Show all history (Selesai/Batal)
        return matchesSearch && ['Selesai', 'Batal'].includes(s.status_servis);
    });

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '100px' }}>
            <div style={{ marginBottom: '40px' }}>
                <h1 style={{ fontSize: '36px', fontWeight: '800', color: 'white', marginBottom: '8px' }}>
                    Riwayat Servis Selesai
                </h1>
                <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                    Daftar servis yang telah selesai atau dibatalkan.
                </p>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '25px', borderBottom: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ position: 'relative', maxWidth: '400px' }}>
                        <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            className="input-field"
                            placeholder="Cari histori..."
                            style={{ paddingLeft: '50px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Tanggal</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Kendaraan</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase' }}>Status</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', textAlign: 'right' }}>Detail</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="4" style={{ textAlign: 'center', padding: '50px' }}>
                                        <div style={{ color: 'var(--text-muted)' }}>Belum ada histori servis selesai.</div>
                                    </td>
                                </tr>
                            ) : filtered.map((s, index) => (
                                <motion.tr
                                    key={s.id_servis}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    style={{ borderTop: '1px solid var(--card-border)' }}
                                >
                                    <td style={{ padding: '25px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <History size={20} color="var(--text-muted)" />
                                            </div>
                                            <div>
                                                <div style={{ color: 'white', fontWeight: '700', fontSize: '15px' }}>
                                                    {new Date(s.tanggal_servis).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '25px' }}>
                                        <div style={{ fontWeight: '700', fontSize: '15px' }}>{s.no_polisi}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{s.merk_motor} {s.tipe_motor}</div>
                                    </td>
                                    <td style={{ padding: '25px' }}>
                                        <span style={{
                                            padding: '6px 14px', borderRadius: '100px', fontSize: '12px', fontWeight: '800',
                                            background: s.status_servis === 'Selesai' ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
                                            color: s.status_servis === 'Selesai' ? '#22c55e' : '#ef4444'
                                        }}>
                                            {s.status_servis.toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={{ padding: '25px', textAlign: 'right' }}>
                                        <Link href={`/dashboard/servis/${s.id_servis}`} className="action-btn" style={{ display: 'inline-flex', padding: '10px', borderRadius: '10px', background: 'rgba(255,255,255,0.05)', color: 'white' }}>
                                            <ArrowRight size={18} />
                                        </Link>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
