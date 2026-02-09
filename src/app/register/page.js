"use client";
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { UserPlus, User, Lock, Loader2, ArrowLeft, Tag } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
    const [nama, setNama] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState('Pelanggan');
    const [message, setMessage] = useState({ text: '', type: '' });
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleRegister = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage({ text: '', type: '' });

        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ nama, username, password, role }),
            });

            const data = await res.json();

            if (data.success) {
                setMessage({ text: 'Akun berhasil dibuat! Mengalihkan...', type: 'success' });
                setTimeout(() => router.push('/login'), 2000);
            } else {
                setMessage({ text: data.message, type: 'error' });
            }
        } catch (err) {
            setMessage({ text: 'Terjadi kesalahan koneksi', type: 'error' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main style={{
            display: 'flex',
            minHeight: '100vh',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '20px'
        }}>
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-card"
                style={{ width: '100%', maxWidth: '400px', padding: '40px' }}
            >
                <Link href="/login" style={{
                    display: 'flex', alignItems: 'center', gap: '8px',
                    color: 'var(--text-muted)', fontSize: '14px', marginBottom: '24px'
                }}>
                    <ArrowLeft size={16} /> Kembali
                </Link>

                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <div style={{
                        background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
                        width: '64px', height: '64px', borderRadius: '16px',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        margin: '0 auto 16px', color: '#0f172a'
                    }}>
                        <UserPlus size={32} />
                    </div>
                    <h1>Daftar Akun</h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Buat akun admin baru</p>
                </div>

                {message.text && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        style={{
                            background: message.type === 'error' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(34, 197, 94, 0.1)',
                            border: `1px solid ${message.type === 'error' ? 'var(--error)' : 'var(--success)'}`,
                            color: message.type === 'error' ? 'var(--error)' : 'var(--success)',
                            padding: '12px', borderRadius: '12px', fontSize: '14px', textAlign: 'center',
                            marginBottom: '20px'
                        }}
                    >
                        {message.text}
                    </motion.div>
                )}

                <form onSubmit={handleRegister}>
                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                            Nama Lengkap
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Tag size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text" className="input-field" style={{ paddingLeft: '48px' }}
                                value={nama} onChange={(e) => setNama(e.target.value)} required
                                placeholder="Masukkan nama lengkap"
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                            Username
                        </label>
                        <div style={{ position: 'relative' }}>
                            <User size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text" className="input-field" style={{ paddingLeft: '48px' }}
                                value={username} onChange={(e) => setUsername(e.target.value)} required
                                placeholder="Pilih username"
                            />
                        </div>
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                            Role / Jabatan
                        </label>
                        <select
                            className="input-field"
                            value={role}
                            onChange={(e) => setRole(e.target.value)}
                            style={{ padding: '12px 16px', background: 'var(--glass)', color: 'white' }}
                        >

                            <option value="Admin">Admin</option>
                            <option value="Pelanggan">Pelanggan</option>
                        </select>
                    </div>

                    <div style={{ marginBottom: '32px' }}>
                        <label style={{ display: 'block', fontSize: '14px', marginBottom: '8px', color: 'var(--text-muted)' }}>
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <Lock size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="password" className="input-field" style={{ paddingLeft: '48px' }}
                                value={password} onChange={(e) => setPassword(e.target.value)} required
                                placeholder="Buat password"
                            />
                        </div>
                    </div>

                    <button
                        type="submit" className="btn-primary" style={{ width: '100%', justifyContent: 'center' }}
                        disabled={loading}
                    >
                        {loading ? <Loader2 className="animate-spin" /> : 'Buat Akun Sekarang'}
                    </button>
                </form>
            </motion.div>
        </main>
    );
}
