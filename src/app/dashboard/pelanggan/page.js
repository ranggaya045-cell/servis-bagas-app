"use client";
import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, Plus, Trash2, Edit, Search, Phone, MapPin, CheckCircle, XCircle, X } from 'lucide-react';
import { useRouter } from 'next/navigation';


export default function PelangganPage() {
    const [pelanggan, setPelanggan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [user, setUser] = useState(null);
    const router = useRouter();
    const [search, setSearch] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });

    const [formData, setFormData] = useState({
        nama_pelanggan: '',
        email: '',
        no_hp: '',
        alamat: '',
        provinsi: '',
        kota: '',
        preferensi_servis: 'Servis Rutin',
        id_bengkel: null
    });
    const [stats, setStats] = useState({ total_servis: 0, status_aktif: 'Tidak Ada' });
    const [bengkels, setBengkels] = useState([]);

    useEffect(() => {
        const savedAdmin = localStorage.getItem('admin');
        if (savedAdmin) {
            const parsed = JSON.parse(savedAdmin);
            setUser(parsed);
            fetchBengkels();
            if (parsed.role === 'Pelanggan') {
                fetchMyProfile(parsed.nama);
                fetchMyStats(parsed.nama);
            } else {
                fetchPelanggan();
            }
        }
    }, []);

    const fetchBengkels = async () => {
        try {
            const res = await fetch('/api/bengkel');
            const data = await res.json();
            setBengkels(data);
        } catch (err) { console.error(err); }
    };


    const fetchMyStats = async (nama) => {
        try {
            const res = await fetch('/api/servis');
            const allServis = await res.json();
            const myServis = allServis.filter(s => s.nama_pelanggan === nama);
            const active = myServis.find(s => s.status_servis === 'Proses');
            setStats({
                total_servis: myServis.length,
                status_aktif: active ? 'Sedang Diproses' : 'Selesai / Tidak Ada'
            });
        } catch (err) { console.error(err); }
    };


    const fetchMyProfile = async (nama) => {
        try {
            const res = await fetch('/api/pelanggan');
            const data = await res.json();
            const myProfile = data.find(p => p.nama_pelanggan === nama);
            if (myProfile) {
                setFormData(myProfile);
            } else {
                // If profile not found, set default name from login
                setFormData(prev => ({ ...prev, nama_pelanggan: nama }));
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPelanggan = async () => {
        try {
            const res = await fetch('/api/pelanggan');
            const data = await res.json();
            setPelanggan(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const method = formData.id_pelanggan ? 'PATCH' : 'POST';
            const res = await fetch('/api/pelanggan', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setToast({ show: true, message: 'Data diri berhasil diperbarui! Mengalihkan...', type: 'success' });
                if (user.role === 'Admin') fetchPelanggan();

                // Redirect to dashboard after 2 seconds
                setTimeout(() => {
                    setToast({ show: false, message: '', type: 'success' });
                    router.push('/dashboard');
                }, 2000);
            }
        } catch (err) {
            console.error(err);
            setToast({ show: true, message: 'Gagal memperbarui data. Coba lagi.', type: 'error' });
            setTimeout(() => setToast({ ...toast, show: false }), 3000);
        } finally {
            setSubmitting(false);
        }
    };

    const role = user?.role || 'Pelanggan';

    if (role === 'Pelanggan') {
        return (
            <div style={{ maxWidth: '900px', margin: '0 auto', paddingBottom: '50px' }}>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                        background: 'linear-gradient(90deg, var(--primary), var(--secondary))',
                        padding: '25px 40px',
                        borderRadius: '24px 24px 0 0',
                        boxShadow: '0 4px 20px rgba(0, 242, 254, 0.2)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        borderBottom: 'none'
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                        <div style={{ background: 'rgba(15, 23, 42, 0.2)', padding: '10px', borderRadius: '12px' }}>
                            <Users size={24} color="#0f172a" />
                        </div>
                        <h2 style={{
                            color: '#0f172a',
                            margin: 0,
                            fontSize: '24px',
                            fontWeight: '800',
                            letterSpacing: '0.5px',
                            background: 'none',
                            WebkitTextFillColor: 'initial'
                        }}>
                            INFORMASI DATA DIRI
                        </h2>
                    </div>
                </motion.div>

                <div className="glass-card" style={{ padding: '40px', borderRadius: '0 0 24px 24px', borderTop: 'none' }}>
                    {/* Algorithm Section: Quick Stats */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                        <div style={{ background: 'rgba(0, 242, 254, 0.05)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(0, 242, 254, 0.2)' }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '5px' }}>TOTAL KUNJUNGAN SERVIS</p>
                            <p style={{ fontSize: '24px', fontWeight: '800', margin: 0, color: 'var(--primary)' }}>{stats.total_servis} Kali</p>
                        </div>
                        <div style={{ background: 'rgba(79, 172, 254, 0.05)', padding: '20px', borderRadius: '16px', border: '1px solid rgba(79, 172, 254, 0.2)' }}>
                            <p style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '5px' }}>STATUS SERVIS SAAT INI</p>
                            <p style={{ fontSize: '24px', fontWeight: '800', margin: 0, color: 'var(--secondary)' }}>{stats.status_aktif}</p>
                        </div>
                    </div>

                    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
                        {[
                            { label: 'NAMA LENGKAP', key: 'nama_pelanggan', placeholder: 'Nama Lengkap Anda', icon: Users },
                            { label: 'ALAMAT EMAIL', key: 'email', placeholder: 'nama@example.com', type: 'email' },
                            { label: 'NOMOR HANDPHONE', key: 'no_hp', placeholder: '08XXXXXXXXXX' },
                            { label: 'ALAMAT TINGGAL', key: 'alamat', placeholder: 'Alamat Lengkap', textarea: true },
                            { label: 'PROVINSI', key: 'provinsi', placeholder: 'Masukkan Provinsi' },
                            { label: 'KOTA / KABUPATEN', key: 'kota', placeholder: 'Masukkan Kota' },
                            {
                                label: 'PREFERENSI SERVIS',
                                key: 'preferensi_servis',
                                select: true,
                                options: ['Servis Rutin', 'Ganti Oli', 'Turun Mesin', 'Cek Kelistrikan', 'Modifikasi']
                            },
                        ].map((field) => (
                            <div key={field.key} style={{ display: 'grid', gridTemplateColumns: '250px 1fr', alignItems: field.textarea ? 'flex-start' : 'center', gap: '20px' }}>
                                <label style={{ fontSize: '13px', fontWeight: '700', color: 'var(--text-muted)', letterSpacing: '1px' }}>{field.label}</label>
                                {field.textarea ? (
                                    <textarea
                                        className="input-field"
                                        placeholder={field.placeholder}
                                        value={formData[field.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                        style={{ minHeight: '120px', padding: '15px' }}
                                    />
                                ) : field.select ? (
                                    <select
                                        className="input-field"
                                        value={formData[field.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                        style={{ padding: '15px' }}
                                    >
                                        {field.options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                    </select>
                                ) : (
                                    <input
                                        type={field.type || 'text'}
                                        className="input-field"
                                        placeholder={field.placeholder}
                                        value={formData[field.key] || ''}
                                        onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                                        style={{ padding: '15px' }}
                                    />
                                )}
                            </div>
                        ))}


                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '20px' }}>
                            <button
                                type="submit"
                                className="btn-primary"
                                style={{ padding: '16px 45px', borderRadius: '16px', fontWeight: 'bold' }}
                                disabled={submitting}
                            >
                                {submitting ? 'MENYIMPAN...' : 'SIMPAN PERUBAHAN'}
                            </button>
                        </div>
                    </form>
                </div>


                {/* Toast Notification */}
                <AnimatePresence>
                    {toast.show && (
                        <motion.div
                            initial={{ opacity: 0, y: 50, x: '-50%' }}
                            animate={{ opacity: 1, y: 0, x: '-50%' }}
                            exit={{ opacity: 0, y: 20, x: '-50%' }}
                            style={{
                                position: 'fixed',
                                bottom: '40px',
                                left: '50%',
                                background: toast.type === 'success' ? '#10b981' : '#ef4444',
                                color: 'white',
                                padding: '16px 32px',
                                borderRadius: '16px',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
                                zIndex: 1000,
                                fontWeight: '600'
                            }}
                        >
                            {toast.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                            {toast.message}
                            <X
                                size={18}
                                style={{ marginLeft: '10px', cursor: 'pointer', opacity: 0.7 }}
                                onClick={() => setToast({ ...toast, show: false })}
                            />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        );
    }


    // Admin View
    const filtered = pelanggan.filter(p =>
        p.nama_pelanggan.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '32px' }}>Manajemen Pelanggan</h1>
                <button className="btn-primary">
                    <Plus size={18} />
                    Tambah Pelanggan
                </button>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--card-border)' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text" className="input-field" placeholder="Cari pelanggan..."
                            style={{ paddingLeft: '40px' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                                <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>NAMA PELANGGAN</th>
                                <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>EMAIL</th>
                                <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>NO. HP</th>
                                <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>ALAMAT</th>
                                <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'right' }}>AKSI</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Tidak ada data pelanggan</td></tr>
                            ) : filtered.map((p, index) => (
                                <motion.tr
                                    key={p.id_pelanggan}
                                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    style={{ borderTop: '1px solid var(--card-border)' }}
                                >
                                    <td style={{ padding: '20px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Users size={20} color="var(--primary)" />
                                            </div>
                                            <span style={{ fontWeight: '600' }}>{p.nama_pelanggan}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '20px', color: 'var(--text-muted)' }}>{p.email || '-'}</td>
                                    <td style={{ padding: '20px', color: 'var(--text-muted)' }}>{p.no_hp}</td>
                                    <td style={{ padding: '20px', color: 'var(--text-muted)' }}>{p.alamat}</td>
                                    <td style={{ padding: '20px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            <button style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><Edit size={18} /></button>
                                            <button style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}><Trash2 size={18} /></button>
                                        </div>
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

