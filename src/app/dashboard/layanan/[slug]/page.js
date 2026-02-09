"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    MapPin, ChevronRight, Home, Wrench, Search,
    MessageSquare, Phone, Star, ShieldCheck, Map
} from 'lucide-react';
import Link from 'next/link';

export default function LayananFilterPage() {
    const { slug } = useParams();
    const serviceName = decodeURIComponent(slug);
    const router = useRouter();
    const [bengkels, setBengkels] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchFilteredBengkels();
    }, [slug]);

    const fetchFilteredBengkels = async () => {
        try {
            const res = await fetch('/api/bengkel');
            const data = await res.json();

            // Filter by:
            // 1. City: Surabaya (as requested)
            // 2. Service: contains the clicked service name
            const filtered = data.filter(b => {
                const isSurabaya = b.kota && b.kota.toLowerCase() === 'surabaya';
                const hasService = b.layanan && b.layanan.toLowerCase().includes(serviceName.toLowerCase());
                const matchesName = b.nama_bengkel && b.nama_bengkel.toLowerCase().includes(serviceName.toLowerCase());
                return isSurabaya && (hasService || matchesName);
            }).sort((a, b) => {
                // Prioritize "Non-Brand" or specialized shops over Official Dealers for these service categories
                const isASpecialist = a.merk.toLowerCase() === 'non-brand' || a.merk.toLowerCase() === 'government';
                const isBSpecialist = b.merk.toLowerCase() === 'non-brand' || b.merk.toLowerCase() === 'government';
                if (isASpecialist && !isBSpecialist) return -1;
                if (!isASpecialist && isBSpecialist) return 1;
                return 0;
            });

            setBengkels(filtered);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '100px' }}>
            {/* Breadcrumbs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '30px' }}>
                <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'inherit', textDecoration: 'none' }}>
                    <Home size={14} /> Dashboard
                </Link>
                <ChevronRight size={14} />
                <span style={{ color: 'var(--primary)' }}>Layanan {serviceName}</span>
            </div>

            <header style={{ marginBottom: '40px' }}>
                <h1 style={{ fontSize: '32px', marginBottom: '8px', color: 'white' }}>
                    Bengkel Spesialis <span style={{ color: 'var(--primary)' }}>{serviceName}</span>
                </h1>
                <p style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Map size={16} /> Menampilkan bengkel terbaik di area <b>Surabaya</b>
                </p>
            </header>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Mencari bengkel terbaik...</div>
            ) : bengkels.length > 0 ? (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '30px' }}>
                    {bengkels.map((b, idx) => (
                        <motion.div
                            key={b.id_bengkel}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: idx * 0.1 }}
                            className="glass-card"
                            style={{ padding: '0', overflow: 'hidden', cursor: 'pointer' }}
                            onClick={() => router.push(`/dashboard/bengkel/${b.id_bengkel}`)}
                        >
                            <div style={{ height: '200px', position: 'relative' }}>
                                <img
                                    src={b.gambar || 'https://via.placeholder.com/400x200'}
                                    alt={b.nama_bengkel}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(15,23,42,0.9))' }} />
                                <div style={{ position: 'absolute', top: '15px', right: '15px', background: 'var(--primary)', color: '#0f172a', padding: '4px 12px', borderRadius: '8px', fontSize: '10px', fontWeight: 'bold' }}>
                                    {b.merk.toUpperCase()}
                                </div>
                            </div>

                            <div style={{ padding: '25px' }}>
                                <h3 style={{ fontSize: '20px', color: 'white', marginBottom: '10px' }}>{b.nama_bengkel}</h3>
                                <p style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>
                                    <MapPin size={16} color="var(--primary)" /> {b.alamat}, {b.kota}
                                </p>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '25px' }}>
                                    {b.layanan && b.layanan.split(', ').slice(0, 3).map(serv => (
                                        <span key={serv} style={{ padding: '4px 10px', background: 'rgba(255,255,255,0.05)', borderRadius: '6px', fontSize: '11px', color: 'var(--text-muted)', border: '1px solid var(--card-border)' }}>
                                            {serv}
                                        </span>
                                    ))}
                                    {b.layanan && b.layanan.split(', ').length > 3 && (
                                        <span style={{ padding: '4px 10px', fontSize: '11px', color: 'var(--primary)' }}>+{b.layanan.split(', ').length - 3} lainnya</span>
                                    )}
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--card-border)', paddingTop: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#facc15' }}>
                                        <Star size={16} fill="#facc15" />
                                        <span style={{ fontSize: '14px', fontWeight: 'bold' }}>4.8</span>
                                        <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>(120+ Review)</span>
                                    </div>
                                    <button className="btn-primary" style={{ padding: '8px 20px', fontSize: '12px' }}>Lihat Detail</button>
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </div>
            ) : (
                <div className="glass-card" style={{ padding: '60px', textAlign: 'center' }}>
                    <Search size={48} color="var(--text-muted)" style={{ marginBottom: '20px' }} />
                    <h3 style={{ color: 'white', marginBottom: '10px' }}>Ups! Bengkel Tidak Ditemukan</h3>
                    <p style={{ color: 'var(--text-muted)' }}>
                        Saat ini belum ada bengkel spesialis <b>{serviceName}</b> di area <b>Surabaya</b>.
                    </p>
                    <button onClick={() => router.back()} className="btn-primary" style={{ marginTop: '30px' }}>Kembali</button>
                </div>
            )}
        </div>
    );
}
