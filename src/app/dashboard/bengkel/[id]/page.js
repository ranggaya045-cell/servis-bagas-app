"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import {
    MapPin, Phone, MessageSquare, ChevronRight,
    CheckCircle2, CreditCard, Coffee, ShieldCheck,
    Wrench, ArrowLeft, Home, User, X
} from 'lucide-react';
import Link from 'next/link';

export default function BengkelDetailPage() {
    const { id } = useParams();
    const router = useRouter();
    const [bengkel, setBengkel] = useState(null);
    const [loading, setLoading] = useState(true);
    const [showServiceModal, setShowServiceModal] = useState(false);

    useEffect(() => {
        fetchBengkel();
    }, [id]);

    const fetchBengkel = async () => {
        try {
            const res = await fetch('/api/bengkel');
            const data = await res.json();
            const found = data.find(b => b.id_bengkel === parseInt(id));
            setBengkel(found);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return (
        <div style={{ padding: '100px', textAlign: 'center', color: 'var(--text-muted)' }}>
            Memuat detail bengkel...
        </div>
    );

    if (!bengkel) return (
        <div style={{ padding: '100px', textAlign: 'center' }}>
            <h2 style={{ color: 'white' }}>Bengkel tidak ditemukan</h2>
            <Link href="/dashboard" style={{ color: 'var(--primary)', marginTop: '20px', display: 'block' }}>Kembali ke Dashboard</Link>
        </div>
    );

    const layananList = bengkel.layanan ? bengkel.layanan.split(', ') : [];
    const fasilitasList = bengkel.fasilitas ? bengkel.fasilitas.split(', ') : [];
    const pembayaranList = bengkel.pembayaran ? bengkel.pembayaran.split(', ') : [];

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '100px' }}>
            {/* Breadcrumbs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '30px' }}>
                <Link href="/dashboard" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'inherit', textDecoration: 'none' }}>
                    <Home size={14} /> Dashboard
                </Link>
                <ChevronRight size={14} />
                <span style={{ color: 'var(--primary)' }}>{bengkel.nama_bengkel}</span>
            </div>

            {/* Main Content Card */}
            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '40px' }}>
                    {/* Left: Image */}
                    <div style={{ height: '500px', position: 'relative' }}>
                        <img
                            src={bengkel.gambar || 'https://via.placeholder.com/800x500'}
                            alt={bengkel.nama_bengkel}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, transparent, rgba(15,23,42,0.8))' }} />
                        <div style={{ position: 'absolute', top: '20px', left: '20px', background: 'var(--primary)', color: '#0f172a', padding: '6px 15px', borderRadius: '30px', fontSize: '12px', fontWeight: '900', letterSpacing: '1px' }}>
                            {bengkel.merk.toUpperCase()} OFFICIAL
                        </div>
                    </div>

                    {/* Right: Info */}
                    <div style={{ padding: '40px 40px 40px 0' }}>
                        <h1 style={{ fontSize: '36px', marginBottom: '10px', background: 'none', WebkitTextFillColor: 'white' }}>
                            {bengkel.nama_bengkel}
                        </h1>
                        <p style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '16px', marginBottom: '30px' }}>
                            <MapPin size={18} color="var(--primary)" /> {bengkel.kota}, Jabodetabek
                        </p>

                        <div style={{ marginBottom: '40px' }}>
                            <h3 style={{ fontSize: '18px', color: 'white', marginBottom: '15px', background: 'none', WebkitTextFillColor: 'white' }}>Deskripsi</h3>
                            <p style={{ color: 'var(--text-muted)', lineHeight: '1.8', fontSize: '15px' }}>
                                {bengkel.deskripsi}
                            </p>
                        </div>


                        <div style={{ display: 'flex', gap: '15px' }}>
                            <div style={{ padding: '8px 15px', background: 'var(--glass)', borderRadius: '10px', fontSize: '13px', border: '1px solid var(--card-border)' }}>
                                {bengkel.merk}
                            </div>
                            <div style={{ padding: '8px 15px', background: 'var(--glass)', borderRadius: '10px', fontSize: '13px', border: '1px solid var(--card-border)' }}>
                                {bengkel.kota}
                            </div>
                        </div>

                        <div style={{ marginTop: '40px', display: 'flex', gap: '20px' }}>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <motion.div whileHover={{ scale: 1.1 }} style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#3b5998', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}>f</motion.div>
                                <motion.div whileHover={{ scale: 1.1 }} style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#1da1f2', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}>t</motion.div>
                                <motion.div whileHover={{ scale: 1.1 }} style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#25d366', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', cursor: 'pointer' }}>w</motion.div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Details Section */}
                <div style={{ padding: '60px 40px', borderTop: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr 1fr', gap: '40px' }}>
                        {/* Services */}
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '25px', fontSize: '18px' }}>Layanan Service:</h4>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                {layananList.map(item => (
                                    <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '14px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'gray' }} />
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Facilities */}
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '25px', fontSize: '18px' }}>Fasilitas Tersedia:</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {fasilitasList.map(item => (
                                    <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '14px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'gray' }} />
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Payment */}
                        <div>
                            <h4 style={{ color: 'white', marginBottom: '25px', fontSize: '18px' }}>Metode Pembayaran:</h4>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {pembayaranList.map(item => (
                                    <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '10px', color: 'var(--text-muted)', fontSize: '14px' }}>
                                        <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: 'gray' }} />
                                        {item}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div style={{ padding: '30px 40px', background: 'rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'flex-end', gap: '20px', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginRight: 'auto' }}>
                        <div style={{ width: '50px', height: '50px', borderRadius: '50%', background: '#ff0000', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 'bold' }}>
                            {bengkel.nama_bengkel.charAt(0)}
                        </div>
                        <div>
                            <p style={{ margin: 0, fontSize: '16px', fontWeight: '700', color: 'white' }}>{bengkel.nama_bengkel}</p>
                            <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{bengkel.alamat}</p>
                        </div>
                    </div>

                    <button style={{
                        padding: '12px 30px', background: 'transparent', border: '1px solid #ef4444',
                        color: '#ef4444', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer'
                    }}>
                        Hubungi Bengkel
                    </button>
                    <button
                        onClick={() => setShowServiceModal(true)}
                        className="btn-primary"
                        style={{ padding: '12px 40px', background: '#ef4444', borderRadius: '8px' }}
                    >
                        Saya ingin Service
                    </button>
                </div>
            </div>

            {/* Service Modal */}
            {showServiceModal && (
                <div style={{
                    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    padding: '20px'
                }}>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        style={{
                            background: 'white', borderRadius: '24px', width: '100%', maxWidth: '450px',
                            padding: '40px', position: 'relative', textAlign: 'center'
                        }}
                    >
                        <button
                            onClick={() => setShowServiceModal(false)}
                            style={{
                                position: 'absolute', top: '20px', right: '20px',
                                background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444'
                            }}
                        >
                            <X size={24} strokeWidth={3} />
                        </button>

                        <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'center' }}>
                            <img
                                src="/service_booking_illustration.png"
                                alt="Service Illustration"
                                style={{ width: '280px', height: 'auto' }}
                            />
                        </div>

                        <h2 style={{ color: '#0f172a', fontSize: '22px', fontWeight: '700', marginBottom: '30px', background: 'none', WebkitTextFillColor: '#0f172a' }}>
                            Mau Servis untuk kapan?
                        </h2>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            <button
                                onClick={() => router.push(`/dashboard/booking/${id}?type=future`)}
                                style={{
                                    padding: '16px', background: '#ef4444', color: 'white',
                                    border: 'none', borderRadius: '12px', fontSize: '16px',
                                    fontWeight: '700', cursor: 'pointer'
                                }}
                            >
                                Dua hari kedepan
                            </button>
                            <button
                                onClick={() => router.push(`/dashboard/booking/${id}?type=now`)}
                                style={{
                                    padding: '16px', background: 'white', color: '#ef4444',
                                    border: '1px solid #ef4444', borderRadius: '12px', fontSize: '16px',
                                    fontWeight: '700', cursor: 'pointer'
                                }}
                            >
                                Sekarang / Hari ini
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </div>
    );
}

