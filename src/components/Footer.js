"use client";
import React from 'react';
import { motion } from 'framer-motion';
import { Instagram, Twitter, Facebook, Mail, Phone, Heart } from 'lucide-react';
import Link from 'next/link';

export default function Footer() {
    const currentYear = new Date().getFullYear();

    return (
        <motion.footer
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{
                marginTop: '100px',
                padding: '60px 0 40px',
                borderTop: '1px solid var(--card-border)',
                position: 'relative',
                overflow: 'hidden'
            }}
        >
            {/* Background Glow */}
            <div style={{
                position: 'absolute',
                top: '-150px',
                left: '50%',
                transform: 'translateX(-50%)',
                width: '600px',
                height: '300px',
                background: 'radial-gradient(circle, rgba(242, 63, 63, 0.05) 0%, transparent 70%)',
                zIndex: -1,
                filter: 'blur(40px)'
            }} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '40px', marginBottom: '60px' }}>
                {/* Brand Section */}
                <div>
                    <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '15px' }}>
                        Servis <span style={{ color: 'var(--primary)' }}>Bagas</span>
                    </h2>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px', lineHeight: '1.6', marginBottom: '25px', maxWidth: '300px' }}>
                        Solusi perawatan motor modern dengan mekanik ahli dan layanan transparan. Kami siap menjaga performa motor Anda tetap prima!
                    </p>
                    <div style={{ display: 'flex', gap: '15px' }}>
                        {[Instagram, Twitter, Facebook].map((Icon, i) => (
                            <a key={i} href="#" style={{
                                width: '36px', height: '36px', borderRadius: '10px', background: 'rgba(255,255,255,0.03)',
                                border: '1px solid var(--card-border)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                                color: 'var(--text-muted)', transition: 'all 0.3s'
                            }} onMouseOver={e => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.color = 'white'; }}
                                onMouseOut={e => { e.currentTarget.style.borderColor = 'var(--card-border)'; e.currentTarget.style.color = 'var(--text-muted)'; }}>
                                <Icon size={18} />
                            </a>
                        ))}
                    </div>
                </div>

                {/* Services Section */}
                <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', color: 'white' }}>Layanan Kami</h3>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {['Service Umum', 'Service Berat', 'Ganti Oli & Aki', 'Tune Up', 'Pengecekan Rutin'].map((item) => (
                            <li key={item}>
                                <a href="#" style={{ color: 'var(--text-muted)', fontSize: '14px', textDecoration: 'none', transition: '0.2s' }}
                                    onMouseOver={e => e.currentTarget.style.color = 'white'}
                                    onMouseOut={e => e.currentTarget.style.color = 'var(--text-muted)'}>
                                    {item}
                                </a>
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Contact Section */}
                <div>
                    <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '20px', color: 'white' }}>Hubungi Kami</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', fontSize: '14px' }}>
                            <Phone size={16} color="var(--primary)" />
                            <span>+62 812 3456 7890</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', fontSize: '14px' }}>
                            <Mail size={16} color="var(--primary)" />
                            <span>help@servisbagas.com</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', color: 'var(--text-muted)', fontSize: '14px' }}>
                            <MapPin size={16} color="var(--primary)" />
                            <span>Slawi, Tegal, Jawa Tengah</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Section */}
            <div style={{
                paddingTop: '30px',
                borderTop: '1px solid rgba(255,255,255,0.05)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '20px'
            }}>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                    © {currentYear} Servis Bagas App. All Rights Reserved.
                </p>
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    Crafted with <Heart size={14} color="#f23f3f" fill="#f23f3f" /> for riders Indonesia.
                </p>
            </div>
        </motion.footer>
    );
}

function MapPin({ size, color }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" /><circle cx="12" cy="10" r="3" />
        </svg>
    );
}
