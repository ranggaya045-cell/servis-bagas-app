"use client";
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Wrench, Plus, Trash2, Edit, Search, Settings, X, Save } from 'lucide-react';

export default function JasaServisPage() {
    const [jasa, setJasa] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [formData, setFormData] = useState({ id_jasa: '', nama_jasa: '', harga: '' });
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        fetchJasa();
    }, []);

    const fetchJasa = async () => {
        try {
            const res = await fetch('/api/jasa-servis');
            const data = await res.json();
            setJasa(data);

            // Comprehensive Catalog of Services
            const FULL_CATALOG = [
                // Service Rutin
                { nama_jasa: 'Service Ringan (Tune Up)', harga: 45000 },
                { nama_jasa: 'Service Besar (Turun Mesin)', harga: 350000 },
                { nama_jasa: 'Service Injeksi & Reset ECU', harga: 65000 },
                { nama_jasa: 'Cek Fisik & Kelayakan Jalan', harga: 0 },

                // Ganti Oli & Cairan
                { nama_jasa: 'Jasa Ganti Oli Mesin', harga: 10000 },
                { nama_jasa: 'Jasa Ganti Oli Gardan', harga: 5000 },
                { nama_jasa: 'Jasa Ganti Air Radiator (Coolant)', harga: 15000 },
                { nama_jasa: 'Kuras Minyak Rem', harga: 25000 },
                { nama_jasa: 'Kuras Tangki Bensin', harga: 35000 },

                // Bagian Mesin
                { nama_jasa: 'Stel Klep', harga: 30000 },
                { nama_jasa: 'Bersihkan Ruang Bakar (Carbon Clean)', harga: 85000 },
                { nama_jasa: 'Ganti Busi', harga: 5000 },
                { nama_jasa: 'Ganti Filter Udara', harga: 5000 },
                { nama_jasa: 'Ganti Rantai Keteng', harga: 120000 },
                { nama_jasa: 'Skir Klep', harga: 150000 },

                // Bagian CVT (Matic)
                { nama_jasa: 'Service CVT & Cleaning', harga: 35000 },
                { nama_jasa: 'Ganti V-Belt', harga: 20000 },
                { nama_jasa: 'Ganti Roller', harga: 20000 },
                { nama_jasa: 'Ganti Kampas Ganda', harga: 25000 },
                { nama_jasa: 'Greasing CVT', harga: 10000 },

                // Bagian Kaki-Kaki & Rem
                { nama_jasa: 'Ganti Kampas Rem Depan (Cakram)', harga: 15000 },
                { nama_jasa: 'Ganti Kampas Rem Belakang (Tromol)', harga: 20000 },
                { nama_jasa: 'Ganti Shockbreaker Belakang', harga: 25000 },
                { nama_jasa: 'Service Shockbreaker Depan (Seal & Oli)', harga: 60000 },
                { nama_jasa: 'Ganti Komstir', harga: 85000 },
                { nama_jasa: 'Stel Rantai Roda', harga: 10000 },

                // Ban & Velg
                { nama_jasa: 'Ganti Ban Tubeless (Mesin)', harga: 20000 },
                { nama_jasa: 'Ganti Ban Dalam', harga: 15000 },
                { nama_jasa: 'Tambal Ban Tubeless', harga: 15000 },
                { nama_jasa: 'Isi Nitrogen', harga: 5000 },
                { nama_jasa: 'Press Velg Racing', harga: 90000 },

                // Kelistrikan
                { nama_jasa: 'Ganti Aki / Accu', harga: 10000 },
                { nama_jasa: 'Ganti Bohlam Depan', harga: 5000 },
                { nama_jasa: 'Service Starter (Ganti Brush)', harga: 35000 },
                { nama_jasa: 'Ganti Kiprok', harga: 15000 },

                // Lainnya
                { nama_jasa: 'Cuci Motor Regular', harga: 15000 },
                { nama_jasa: 'Cuci Motor Premium (Wax)', harga: 25000 }
            ];

            // Filter items that are NOT in the database yet
            const missingItems = FULL_CATALOG.filter(catalogItem =>
                !data.some(existingItem => existingItem.nama_jasa === catalogItem.nama_jasa)
            );

            if (missingItems.length > 0) {
                // console.log(`Seeding ${ missingItems.length } missing services...`);
                await Promise.all(missingItems.map(item =>
                    fetch('/api/jasa-servis', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(item)
                    })
                ));

                // Refresh data after seeding
                const newRes = await fetch('/api/jasa-servis');
                setJasa(await newRes.json());
            }

        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const method = isEdit ? 'PATCH' : 'POST';
            const body = isEdit ? formData : { nama_jasa: formData.nama_jasa, harga: formData.harga };

            const res = await fetch('/api/jasa-servis', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                fetchJasa();
                setIsModalOpen(false);
                setFormData({ id_jasa: '', nama_jasa: '', harga: '' });
            } else {
                alert('Gagal menyimpan data');
            }
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Hapus jasa servis ini?')) return;
        try {
            await fetch('/api/jasa-servis', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_jasa: id })
            });
            fetchJasa();
        } catch (err) { console.error(err); }
    };

    const openModal = (item = null) => {
        if (item) {
            setIsEdit(true);
            setFormData(item);
        } else {
            setIsEdit(false);
            setFormData({ id_jasa: '', nama_jasa: '', harga: '' });
        }
        setIsModalOpen(true);
    };

    const filtered = jasa.filter(j =>
        j.nama_jasa.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '32px' }}>Jenis Jasa Servis</h1>
                <button className="btn-primary" onClick={() => openModal()}>
                    <Plus size={18} />
                    Tambah Jasa
                </button>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--card-border)' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text" className="input-field" placeholder="Cari jasa servis..."
                            style={{ paddingLeft: '40px' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>NAMA JASA</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>HARGA ESTIMASI</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'right' }}>AKSI</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="3" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="3" style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)' }}>Tidak ada data jasa.</td></tr>
                        ) : filtered.map((j, index) => (
                            <motion.tr
                                key={j.id_jasa}
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                style={{ borderTop: '1px solid var(--card-border)' }}
                            >
                                <td style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Settings size={20} color="var(--primary)" />
                                        </div>
                                        <span style={{ fontWeight: '600' }}>{j.nama_jasa}</span>
                                    </div>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
                                        Rp {Number(j.harga).toLocaleString('id-ID')}
                                    </span>
                                </td>
                                <td style={{ padding: '20px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button
                                            onClick={() => openModal(j)}
                                            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(j.id_jasa)}
                                            style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal Portal */}
            <AnimatePresence>
                {isModalOpen && mounted && createPortal(
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 999999, padding: '20px', backdropFilter: 'blur(5px)'
                    }}>
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '30px', position: 'relative' }}
                        >
                            <button
                                onClick={() => setIsModalOpen(false)}
                                style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                            >
                                <X size={20} />
                            </button>

                            <h2 style={{ marginBottom: '20px' }}>{isEdit ? 'Edit Jasa' : 'Tambah Jasa Baru'}</h2>
                            <form onSubmit={handleSave}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>Nama Jasa</label>
                                    <input
                                        className="input-field" autoFocus required placeholder="Contoh: Ganti Oli Mesin"
                                        value={formData.nama_jasa}
                                        onChange={(e) => setFormData({ ...formData, nama_jasa: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>Harga (Rp)</label>
                                    <input
                                        type="number" className="input-field" required placeholder="0"
                                        value={formData.harga}
                                        onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                                    />
                                </div>
                                <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>
                                    <Save size={18} /> {isEdit ? 'Simpan Perubahan' : 'Simpan Jasa'}
                                </button>
                            </form>
                        </motion.div>
                    </div>,
                    document.body
                )}
            </AnimatePresence>
        </div>
    );
}
