"use client";
import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';

import {
    Users, Bike, Wrench, Package, ClipboardCheck, CreditCard, TrendingUp,
    AlertCircle, Star, MapPin, Disc, Droplets, Lightbulb, Battery,
    Home, Layers, Brush, LayoutGrid, Percent, Map, Zap, Bell, X, Volume2, CheckCircle2
} from 'lucide-react';



export default function DashboardOverview() {
    const router = useRouter();
    const [admin, setAdmin] = useState(null);
    const [bengkels, setBengkels] = useState([]);
    const [myProfile, setMyProfile] = useState(null);
    const [stats, setStats] = useState({ motorCount: 0, activeServis: 0, totalServis: 0 });
    const [loading, setLoading] = useState(true);
    const [showOthers, setShowOthers] = useState(false);


    useEffect(() => {
        const savedAdmin = localStorage.getItem('admin');
        if (savedAdmin) {
            const user = JSON.parse(savedAdmin);
            setAdmin(user);
            fetchInitialData(user);
        }
    }, []);

    const fetchInitialData = async (user) => {
        try {
            const [resBengkel, resPelanggan, resServis, resMotor, resSparepart] = await Promise.all([
                fetch('/api/bengkel'),
                fetch('/api/pelanggan'),
                fetch('/api/servis'),
                fetch('/api/motor'),
                fetch('/api/sparepart')
            ]);

            const b = await resBengkel.json();
            const p = await resPelanggan.json();
            const s = await resServis.json();
            const m = await resMotor.json();
            const sp = await resSparepart.json();

            setBengkels(b);

            if (user.role.toLowerCase() === 'admin') {
                const totalPendapatan = s
                    .filter(item => item.status_servis === 'Selesai')
                    .reduce((acc, curr) => acc + (curr.total_biaya || 0), 0);

                setStats({
                    pelangganCount: p.length,
                    motorCount: m.length,
                    servisSelesai: s.filter(item => item.status_servis === 'Selesai').length,
                    pendapatan: totalPendapatan,
                    recentActivity: s.sort((a, b) => new Date(b.tanggal_servis) - new Date(a.tanggal_servis)).slice(0, 5),
                    lowStock: sp.filter(item => item.stok <= 5).slice(0, 3)
                });
            }

            if (user.role.toLowerCase() === 'pelanggan') {
                const profile = p.find(item => item.nama_pelanggan === user.nama);
                setMyProfile(profile);

                const myServis = s.filter(item => item.nama_pelanggan === user.nama);
                const active = myServis.filter(item => item.status_servis === 'Proses').length;
                const myMotors = m.filter(item => item.nama_pelanggan === user.nama).length;

                setStats({
                    motorCount: myMotors,
                    activeServis: active,
                    totalServis: myServis.length
                });
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectBengkel = async (id_bengkel) => {
        if (!myProfile) return;
        try {
            const res = await fetch('/api/pelanggan', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...myProfile, id_bengkel })
            });
            if (res.ok) {
                setMyProfile({ ...myProfile, id_bengkel });
                alert('Bengkel favorit berhasil diperbarui!');
            }
        } catch (err) { console.error(err); }
    };

    const role = (admin?.role || 'Pelanggan').toLowerCase();

    const adminStats = [
        { title: 'Total Pelanggan', value: stats.pelangganCount || 0, icon: Users, color: '#3b82f6', trend: 'Orang' },
        { title: 'Motor Terdaftar', value: stats.motorCount || 0, icon: Bike, color: '#22c55e', trend: 'Unit' },
        { title: 'Servis Selesai', value: stats.servisSelesai || 0, icon: ClipboardCheck, color: '#8b5cf6', trend: 'Selesai' },
        { title: 'Pendapatan (Est)', value: `Rp ${(stats.pendapatan || 0).toLocaleString('id-ID', { notation: 'compact' })}`, icon: CreditCard, color: '#f97316', trend: 'Total' },
    ];

    const displayStats = role === 'pelanggan' ? [
        { title: 'Motor Saya', value: stats.motorCount, icon: Bike, color: '#22c55e', trend: 'Aktif' },
        { title: 'Servis Berjalan', value: stats.activeServis, icon: Wrench, color: '#f97316', trend: 'Proses' },
        { title: 'Total Kunjungan', value: stats.totalServis, icon: ClipboardCheck, color: '#8b5cf6', trend: 'Histori' },
        { title: 'Poin Loyalitas', value: '450', icon: Star, color: '#eab308', trend: 'Bronze' },
    ] : adminStats;

    if (!admin) return null;

    if (role === 'pelanggan') {
        return (
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
                <header style={{ marginBottom: '40px' }}>
                    <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                        <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Selamat Datang, {admin.nama}!</h1>
                        <p style={{ color: 'var(--text-muted)' }}>Cek status motor dan pilih bengkel favorit anda hari ini.</p>
                    </motion.div>
                </header>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                    {displayStats.map((stat, index) => (
                        <motion.div key={stat.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="glass-card" style={{ padding: '24px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                                <div style={{ background: `${stat.color}22`, color: stat.color, width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <stat.icon size={24} />
                                </div>
                                <div style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: 'bold' }}>{stat.trend}</div>
                            </div>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>{stat.title}</p>
                            <h2 style={{ background: 'none', WebkitTextFillColor: 'white', fontSize: '28px' }}>{stat.value}</h2>
                        </motion.div>
                    ))}
                </div>

                <div style={{ marginBottom: '40px' }}>
                    <div style={{ marginBottom: '20px' }}>
                        <h3 style={{ background: 'none', WebkitTextFillColor: 'white', fontSize: '24px', marginBottom: '4px' }}>Layanan Kami</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Temukan spesialis untuk kebutuhan motor anda.</p>
                    </div>

                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))',
                        gap: '16px'
                    }}>
                        {[
                            { name: 'Ban', icon: Disc },
                            { name: 'Cuci Motor', icon: Droplets },
                            { name: 'Service Mesin', icon: Wrench },
                            { name: 'Ganti Oli', icon: Package },
                            { name: 'Accessories', icon: Star },
                            { name: 'Uji Emisi', icon: ClipboardCheck },
                            { name: 'Spesialis Lampu', icon: Lightbulb },
                            { name: 'Ganti Aki', icon: Battery },
                            { name: 'Home Service', icon: Home },
                            { name: 'Wrapping', icon: Layers },
                            { name: 'Coating', icon: Brush },
                            { name: 'Lainnya', icon: LayoutGrid },
                        ].map((cat, idx) => {
                            const isLainnya = cat.name === 'Lainnya';
                            return (
                                <div key={idx} style={{ position: 'relative' }}>
                                    <motion.div
                                        whileHover={{ scale: 1.02, background: 'rgba(255,255,255,0.05)' }}
                                        onClick={() => isLainnya ? setShowOthers(!showOthers) : router.push(`/dashboard/layanan/${encodeURIComponent(cat.name)}`)}
                                        style={{
                                            background: 'var(--glass)',
                                            border: isLainnya && showOthers ? '1px solid var(--primary)' : '1px solid var(--card-border)',
                                            borderRadius: '16px',
                                            padding: '16px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '12px',
                                            cursor: 'pointer',
                                            height: '100%'
                                        }}
                                    >
                                        <div style={{
                                            width: '36px', height: '36px', borderRadius: '10px',
                                            background: 'rgba(242, 63, 63, 0.1)', color: '#f23f3f',
                                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                                        }}>
                                            <cat.icon size={18} />
                                        </div>
                                        <span style={{ fontSize: '13px', fontWeight: '600', color: 'white' }}>{cat.name}</span>
                                    </motion.div>

                                    {/* Dropdown for Layanan Lainnya */}
                                    {isLainnya && showOthers && (
                                        <motion.div
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            style={{
                                                position: 'absolute',
                                                top: 'calc(100% + 10px)',
                                                right: 0,
                                                width: '280px',
                                                background: '#1a2234',
                                                border: '1px solid var(--card-border)',
                                                borderRadius: '20px',
                                                boxShadow: '0 20px 40px rgba(0,0,0,0.4)',
                                                zIndex: 100,
                                                padding: '10px',
                                                overflow: 'hidden'
                                            }}
                                        >
                                            <div style={{ padding: '15px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                <span style={{ fontSize: '14px', fontWeight: '700', color: 'white' }}>Layanan lainnya</span>
                                                <X size={14} style={{ cursor: 'pointer', color: 'var(--text-muted)' }} onClick={() => setShowOthers(false)} />
                                            </div>
                                            <div style={{ maxHeight: '350px', overflowY: 'auto', scrollbarWidth: 'none' }}>
                                                {[
                                                    { name: 'Spooring & Balancing', icon: Disc },
                                                    { name: 'Service Kaki-Kaki', icon: Wrench },
                                                    { name: 'Audio System', icon: Volume2 },
                                                    { name: 'Ganti Oli', icon: Package },
                                                    { name: 'Spesialis Lampu', icon: Lightbulb },
                                                    { name: 'Jok Kulit & Interior', icon: LayoutGrid },
                                                    { name: 'Body Repair', icon: Brush },
                                                    { name: 'Kelistrikan', icon: Zap },
                                                ].map((other, oIdx) => (
                                                    <div
                                                        key={oIdx}
                                                        onClick={() => {
                                                            setShowOthers(false);
                                                            router.push(`/dashboard/layanan/${encodeURIComponent(other.name)}`);
                                                        }}
                                                        style={{
                                                            padding: '15px',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '12px',
                                                            cursor: 'pointer',
                                                            borderBottom: oIdx === 7 ? 'none' : '1px solid rgba(255,255,255,0.03)',
                                                            transition: 'all 0.2s'
                                                        }}
                                                        className="other-service-item"
                                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                                    >
                                                        <div style={{
                                                            width: '32px', height: '32px', borderRadius: '8px',
                                                            background: 'rgba(255,255,255,0.03)',
                                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                            color: '#f23f3f'
                                                        }}>
                                                            <other.icon size={16} />
                                                        </div>
                                                        <span style={{ fontSize: '13px', color: 'white', fontWeight: '500' }}>{other.name}</span>
                                                    </div>
                                                ))}
                                            </div>

                                        </motion.div>
                                    )}
                                </div>
                            );
                        })}

                    </div>
                </div>

                <div style={{ marginBottom: '40px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '20px' }}>
                        <div>
                            <h3 style={{ background: 'none', WebkitTextFillColor: 'white', fontSize: '24px', marginBottom: '4px' }}>Bengkel Spesialis</h3>
                            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Pilih dealer resmi sesuai merk motor anda.</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '20px', overflowX: 'auto', paddingBottom: '20px', scrollbarWidth: 'none' }}>
                        {bengkels.map((b) => {
                            const isFav = myProfile?.id_bengkel === b.id_bengkel;
                            return (
                                <motion.div
                                    key={b.id_bengkel}
                                    whileHover={{ y: -5 }}
                                    onClick={() => router.push(`/dashboard/bengkel/${b.id_bengkel}`)}
                                    style={{
                                        minWidth: '280px',
                                        background: isFav ? 'rgba(0, 242, 254, 0.1)' : 'var(--glass)',
                                        border: `2px solid ${isFav ? 'var(--primary)' : 'var(--card-border)'}`,
                                        borderRadius: '24px',
                                        overflow: 'hidden',
                                        cursor: 'pointer',
                                    }}
                                >

                                    <div style={{ height: '140px', background: 'rgba(255,255,255,0.02)', position: 'relative', overflow: 'hidden' }}>
                                        {b.gambar ? (
                                            <img
                                                src={b.gambar}
                                                alt={b.nama_bengkel}
                                                style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: '0.7' }}
                                            />
                                        ) : (
                                            <div style={{ padding: '20px', textAlign: 'center', fontSize: '12px', color: 'var(--text-muted)' }}>
                                                {b.merk.toUpperCase()} SERVICE
                                            </div>
                                        )}
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(15,23,42,0.8))' }} />
                                        {isFav && (
                                            <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'var(--primary)', color: '#0f172a', padding: '5px 12px', borderRadius: '10px', fontSize: '11px', fontWeight: '900' }}>FAVORIT</div>
                                        )}
                                        <div style={{ position: 'absolute', bottom: '15px', left: '20px', background: 'rgba(15,23,42,0.5)', padding: '4px 10px', borderRadius: '6px', fontSize: '10px', color: 'white', fontWeight: 'bold', backdropFilter: 'blur(4px)' }}>
                                            {b.merk}
                                        </div>
                                    </div>

                                    <div style={{ padding: '20px' }}>
                                        <h4 style={{ margin: '0 0 8px', fontSize: '16px', color: 'white' }}>{b.nama_bengkel}</h4>
                                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <MapPin size={14} /> {b.kota}
                                        </p>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                    <div style={{ marginBottom: '60px' }}>
                        <h3 style={{ background: 'none', WebkitTextFillColor: 'white', fontSize: '24px', marginBottom: '30px' }}>Mengapa Booking Lewat Servis Bagas?</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                            {[
                                {
                                    title: 'Beragam promo menarik dan layanan servis',
                                    desc: 'Nikmati beragam layanan servis mobil dan motor lebih hemat dengan beragam promo yang diberikan Servis Bagas.',
                                    icon: Percent,
                                    color: '#facc15'
                                },
                                {
                                    title: 'Cakupan area servis',
                                    desc: 'Bengkel rekanan yang tersebar di berbagai kota (Jabodetabek) memudahkan anda menemukan bengkel terdekat.',
                                    icon: Map,
                                    color: '#f87171'
                                },
                                {
                                    title: 'Booking mudah dan nyaman',
                                    desc: 'Booking servis mudah langsung dari HP atau gadgetmu dan bisa dilakukan dari mana saja.',
                                    icon: Zap,
                                    color: '#60a5fa'
                                },
                                {
                                    title: 'Fitur pengingat dan riwayat servis',
                                    desc: 'Fitur pengingat servis yang memudahkan konsumen untuk melakukan servis sesuai jadwal dan pencatatan riwayat servis.',
                                    icon: Bell,
                                    color: '#fb923c'
                                }
                            ].map((item, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: i * 0.1 }}
                                    className="glass-card"
                                    style={{ padding: '30px', textAlign: 'center', height: '100%' }}
                                >
                                    <div style={{
                                        width: '70px', height: '70px', borderRadius: '20px',
                                        background: `${item.color}20`, color: item.color,
                                        margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center'
                                    }}>
                                        <item.icon size={36} />
                                    </div>
                                    <h4 style={{ color: 'white', fontSize: '18px', marginBottom: '15px', lineHeight: '1.4' }}>{item.title}</h4>
                                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6' }}>{item.desc}</p>
                                </motion.div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        );
    }





    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <header style={{ marginBottom: '40px' }}>
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                    <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Dashboard Overview</h1>
                    <p style={{ color: 'var(--text-muted)' }}>Selamat datang kembali, <b>{admin.nama}</b>. Berikut ringkasan performa bengkel hari ini.</p>
                </motion.div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '24px', marginBottom: '40px' }}>
                {adminStats.map((stat, index) => (
                    <motion.div key={stat.title} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.1 }} className="glass-card" style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
                            <div style={{ background: `${stat.color}22`, color: stat.color, width: '48px', height: '48px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <stat.icon size={24} />
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontSize: '14px', fontWeight: 'bold' }}>
                                <TrendingUp size={16} /> {stat.trend}
                            </div>
                        </div>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '4px' }}>{stat.title}</p>
                        <h2 style={{ background: 'none', WebkitTextFillColor: 'white', fontSize: '28px' }}>{stat.value}</h2>
                    </motion.div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '24px' }}>
                <div className="glass-card" style={{ padding: '30px' }}>
                    <h3 style={{ background: 'none', WebkitTextFillColor: 'white', marginBottom: '24px' }}>Aktivitas Terbaru</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                        {stats.recentActivity && stats.recentActivity.length > 0 ? (
                            stats.recentActivity.map((act) => (
                                <div key={act.id_servis} style={{ display: 'flex', gap: '16px', alignItems: 'center', borderBottom: '1px solid var(--card-border)', paddingBottom: '16px' }}>
                                    <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Wrench size={18} color="var(--primary)" />
                                    </div>
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '15px' }}><b>{act.nama_pelanggan || 'Pelanggan'}</b> - {act.keluhan || 'Servis'}</p>
                                        <p style={{ fontSize: '13px', color: 'var(--text-muted)' }}>{new Date(act.tanggal_servis).toLocaleDateString()} &bull; {act.no_polisi}</p>
                                    </div>
                                    <span style={{
                                        fontSize: '12px',
                                        background: act.status_servis === 'Selesai' ? 'rgba(34,197,94,0.1)' : 'rgba(249,115,22,0.1)',
                                        color: act.status_servis === 'Selesai' ? 'var(--success)' : 'var(--accent)',
                                        padding: '4px 10px', borderRadius: '20px'
                                    }}>{act.status_servis}</span>
                                </div>
                            ))
                        ) : (
                            <p style={{ color: 'var(--text-muted)' }}>Belum ada aktivitas.</p>
                        )}
                    </div>
                </div>

                <div className="glass-card" style={{ padding: '30px' }}>
                    <h3 style={{ background: 'none', WebkitTextFillColor: 'white', marginBottom: '24px' }}>Peringatan Stok</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {stats.lowStock && stats.lowStock.length > 0 ? (
                            stats.lowStock.map((item) => (
                                <div key={item.id_sparepart} style={{ display: 'flex', gap: '12px', alignItems: 'center', background: 'rgba(239,68,68,0.05)', padding: '12px', borderRadius: '12px' }}>
                                    <AlertCircle size={20} color="var(--error)" />
                                    <div style={{ flex: 1 }}>
                                        <p style={{ fontSize: '14px', fontWeight: '600' }}>{item.nama_sparepart}</p>
                                        <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Stok menipis (Sisa {item.stok})</p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <div style={{ textAlign: 'center', color: 'var(--success)', fontSize: '14px' }}>
                                <CheckCircle2 size={24} style={{ marginBottom: '8px' }} />
                                <p>Semua stok aman</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

