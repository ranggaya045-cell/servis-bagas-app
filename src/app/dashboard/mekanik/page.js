"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Wrench, Phone, Star, User, ShieldCheck, Heart } from 'lucide-react';

// Hardcoded expert mechanics list as requested
const EXPERT_TEAM = [
    { nama_mekanik: 'Bagas Pratama', no_hp: '0812-3456-7890', keahlian: 'Spesialis Honda, Yamaha, Kawasaki' },
    { nama_mekanik: 'Andi Wijaya', no_hp: '0822-1122-3344', keahlian: 'Spesialis Matic, Injeksi, Honda' },
    { nama_mekanik: 'Doni Vespa', no_hp: '0857-8899-0011', keahlian: 'Spesialis Vespa, Piaggio, Retro' },
    { nama_mekanik: 'Rudi Turbo', no_hp: '0813-5566-7788', keahlian: 'Spesialis Sport 250cc+, Suzuki, Kawasaki' }
];

export default function MekanikPage() {
    const [mekanik, setMekanik] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        syncAndFetch();
    }, []);

    const syncAndFetch = async () => {
        try {
            // First fetch existing
            const res = await fetch('/api/mekanik');
            const data = await res.json();

            // If DB is empty, sync from EXPERT_TEAM
            if (data.length === 0) {
                console.log("Syncing expert team to database...");
                for (const m of EXPERT_TEAM) {
                    await fetch('/api/mekanik', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(m)
                    });
                }
                const resRefresh = await fetch('/api/mekanik');
                setMekanik(await resRefresh.json());
            } else {
                setMekanik(data);
            }
        } catch (err) { console.error(err); }
        finally { setLoading(false); }
    };

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center', marginBottom: '40px' }}>
                <div style={{ flex: 1 }}>
                    <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Tim Mekanik Ahli</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                        Daftar mekanik bersertifikat yang siap menangani motor Anda sesuai keahliannya.
                    </p>
                </div>
                <div className="glass-card" style={{ padding: '12px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <ShieldCheck color="var(--primary)" size={20} />
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>Terverifikasi Professional</span>
                </div>
            </div>

            {loading ? (
                <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat tim mekanik...</div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '24px' }}>
                    {mekanik.map((m, index) => (
                        <motion.div
                            key={m.id_mekanik}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            className="glass-card"
                            style={{ padding: '30px', position: 'relative', overflow: 'hidden' }}
                        >
                            {/* Decorative Background */}
                            <div style={{ position: 'absolute', top: -10, right: -10, width: 100, height: 100, borderRadius: '50%', background: 'var(--primary)', opacity: 0.05, filter: 'blur(30px)' }}></div>

                            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginBottom: '24px' }}>
                                <div style={{
                                    width: 70, height: 70, borderRadius: '20px',
                                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                    boxShadow: '0 8px 15px rgba(0, 242, 254, 0.2)'
                                }}>
                                    <User size={35} color="#0f172a" strokeWidth={2.5} />
                                </div>
                                <div>
                                    <h3 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '4px' }}>{m.nama_mekanik}</h3>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: 'var(--primary)', fontWeight: 'bold', background: 'rgba(0, 242, 254, 0.1)', padding: '4px 10px', borderRadius: '20px' }}>
                                        <Star size={12} fill="var(--primary)" /> CERTIFIED EXPERT
                                    </div>
                                </div>
                            </div>

                            <div style={{ background: 'rgba(255,255,255,0.02)', borderRadius: '15px', padding: '16px', border: '1px solid rgba(255,255,255,0.05)' }}>
                                <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', marginBottom: '12px' }}>
                                    <Wrench size={18} style={{ marginTop: '3px', color: 'var(--text-muted)' }} />
                                    <div>
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '4px' }}>KEAHLIAN KHUSUS</p>
                                        <p style={{ fontSize: '14px', lineHeight: '1.5' }}>{m.keahlian}</p>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                    <Phone size={18} style={{ color: 'var(--text-muted)' }} />
                                    <div>
                                        <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginBottom: '2px' }}>KONTAK</p>
                                        <p style={{ fontSize: '14px' }}>{m.no_hp}</p>
                                    </div>
                                </div>
                            </div>

                            <div style={{ marginTop: '20px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontSize: '13px' }}>
                                <Heart size={14} fill="var(--success)" />
                                <span>Tersedia untuk Booking</span>
                            </div>
                        </motion.div>
                    ))}
                </div>
            )}
        </div>
    );
}
