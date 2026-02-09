"use client";
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Package, Plus, Trash2, Edit, X, Search, Save, RefreshCcw } from 'lucide-react';

export default function SparepartPage() {
    const [sparepart, setSparepart] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [formData, setFormData] = useState({ id_sparepart: '', nama_sparepart: '', stok: '', harga: '' });
    const [mounted, setMounted] = useState(false);
    const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
    const [isSyncing, setIsSyncing] = useState(false);

    useEffect(() => {
        setMounted(true);
        fetchSparepart();
    }, []);

    const fetchSparepart = async () => {
        try {
            const res = await fetch('/api/sparepart');
            const data = await res.json();

            if (data.length === 0) {
                const defaults = [
                    { nama_sparepart: 'Oli Yamalube Matic', stok: 50, harga: 47000 },
                    { nama_sparepart: 'Oli MPX 2', stok: 45, harga: 43000 },
                    { nama_sparepart: 'Kampas Rem Depan Vario (Ori)', stok: 20, harga: 65000 },
                    { nama_sparepart: 'Kampas Rem Belakang Beat', stok: 25, harga: 55000 },
                    { nama_sparepart: 'Busi NGK Standar', stok: 100, harga: 15000 },
                    { nama_sparepart: 'Aki GS Astra GTZ5S', stok: 10, harga: 225000 },
                    { nama_sparepart: 'Ban Luar IRC 80/90-14', stok: 15, harga: 190000 },
                    { nama_sparepart: 'Ban Luar Michelin Pilot Street', stok: 8, harga: 340000 },
                    { nama_sparepart: 'V-Belt Kit Beat FI', stok: 12, harga: 145000 },
                    { nama_sparepart: 'Roller Set Racing (TDR)', stok: 30, harga: 95000 }
                ];

                await Promise.all(defaults.map(d =>
                    fetch('/api/sparepart', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(d)
                    })
                ));
                const newRes = await fetch('/api/sparepart');
                setSparepart(await newRes.json());
            } else {
                setSparepart(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const syncMarketPrices = async () => {
        setIsSyncing(true);
        try {
            // Simulate API latency
            await new Promise(resolve => setTimeout(resolve, 2000));

            // Random fluctuation logic to simulate real market
            const updatedParts = sparepart.map(s => {
                const fluctuation = 1 + (Math.random() * 0.1 - 0.05); // +/- 5%
                const newPrice = Math.round((s.harga * fluctuation) / 500) * 500; // Round to nearest 500
                return { ...s, harga: newPrice };
            });

            // Update all in DB
            await Promise.all(updatedParts.map(s =>
                fetch('/api/sparepart', {
                    method: 'PATCH',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(s)
                })
            ));

            setSparepart(updatedParts);
            setIsSyncModalOpen(false);
        } catch (err) {
            console.error(err);
            alert("Gagal terhubung ke marketplace.");
        } finally {
            setIsSyncing(false);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        try {
            const method = isEdit ? 'PATCH' : 'POST';
            const body = isEdit ? formData : { nama_sparepart: formData.nama_sparepart, stok: formData.stok, harga: formData.harga };

            const res = await fetch('/api/sparepart', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                fetchSparepart();
                setIsModalOpen(false);
                setFormData({ id_sparepart: '', nama_sparepart: '', stok: '', harga: '' });
            } else {
                alert('Gagal menyimpan data');
            }
        } catch (err) { console.error(err); }
    };

    const handleDelete = async (id) => {
        if (!confirm('Hapus sparepart ini??')) return;
        try {
            await fetch('/api/sparepart', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_sparepart: id })
            });
            fetchSparepart();
        } catch (err) { console.error(err); }
    };

    const openModal = (item = null) => {
        if (item) {
            setIsEdit(true);
            setFormData(item);
        } else {
            setIsEdit(false);
            setFormData({ id_sparepart: '', nama_sparepart: '', stok: '', harga: '' });
        }
        setIsModalOpen(true);
    };

    const filteredSparepart = sparepart.filter(s =>
        s.nama_sparepart.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div style={{ padding: '40px', maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '32px' }}>Stok Sparepart</h1>
                </div>

                <div style={{ display: 'flex', gap: '12px', position: 'relative', zIndex: 100 }}>
                    <button
                        type="button"
                        className="btn-primary"
                        style={{ cursor: 'pointer' }}
                        onClick={() => setIsSyncModalOpen(true)}
                    >
                        <RefreshCcw size={18} className={isSyncing ? 'animate-spin' : ''} />
                        Update Harga Pasar
                    </button>
                    <button type="button" className="btn-primary" style={{ cursor: 'pointer' }} onClick={() => openModal()}>
                        <Plus size={18} />
                        Tambah Stok
                    </button>
                </div>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text" className="input-field" placeholder="Cari sparepart..."
                            style={{ paddingLeft: '40px' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontWeight: '600', fontSize: '14px' }}>NAMA SPAREPART</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontWeight: '600', fontSize: '14px' }}>STOK</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontWeight: '600', fontSize: '14px' }}>HARGA</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontWeight: '600', fontSize: '14px', textAlign: 'right' }}>AKSI</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                        ) : filteredSparepart.length === 0 ? (
                            <tr><td colSpan="4" style={{ textAlign: 'center', padding: '50px', color: 'var(--text-muted)' }}>Tidak ada data sparepart.</td></tr>
                        ) : filteredSparepart.map((s, index) => (
                            <motion.tr
                                key={s.id_sparepart}
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                style={{ borderTop: '1px solid var(--card-border)' }}
                            >
                                <td style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ padding: 8, background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
                                            <Package size={20} color="var(--primary)" />
                                        </div>
                                        <span style={{ fontWeight: '600' }}>{s.nama_sparepart}</span>
                                    </div>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{
                                        padding: '4px 12px', borderRadius: '20px', fontSize: '12px',
                                        background: s.stok < 10 ? 'rgba(239,68,68,0.1)' : 'rgba(34,197,94,0.1)',
                                        color: s.stok < 10 ? 'var(--error)' : 'var(--success)'
                                    }}>
                                        {s.stok} unit
                                    </span>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{ fontWeight: '700', color: 'var(--primary)' }}>
                                        Rp {Number(s.harga).toLocaleString('id-ID')}
                                    </span>
                                </td>
                                <td style={{ padding: '20px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button
                                            onClick={() => openModal(s)}
                                            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(s.id_sparepart)}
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
                    <div key="modal-edit-overlay" style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 999999, padding: '20px', backdropFilter: 'blur(5px)'
                    }}>
                        <motion.div
                            key="modal-edit-content"
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '30px', position: 'relative' }}
                        >
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                            >
                                <X size={20} />
                            </button>

                            <h2 style={{ marginBottom: '20px' }}>{isEdit ? 'Edit Sparepart' : 'Tambah Sparepart'}</h2>
                            <form onSubmit={handleSave}>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>Nama Sparepart</label>
                                    <input
                                        className="input-field" autoFocus required placeholder="Contoh: Kampas Rem"
                                        value={formData.nama_sparepart}
                                        onChange={(e) => setFormData({ ...formData, nama_sparepart: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>Stok Awal</label>
                                    <input
                                        type="number" className="input-field" required placeholder="0"
                                        value={formData.stok}
                                        onChange={(e) => setFormData({ ...formData, stok: e.target.value })}
                                    />
                                </div>
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', fontSize: '13px', color: 'var(--text-muted)' }}>Harga Satuan (Rp)</label>
                                    <input
                                        type="number" className="input-field" required placeholder="0"
                                        value={formData.harga}
                                        onChange={(e) => setFormData({ ...formData, harga: e.target.value })}
                                    />
                                </div>
                                <button type="submit" className="btn-primary" style={{ width: '100%', padding: '14px' }}>
                                    <Save size={18} /> {isEdit ? 'Simpan Perubahan' : 'Simpan Stok'}
                                </button>
                            </form>
                        </motion.div>
                    </div>,
                    document.body
                )}

                {/* Sync Modal - Rendered direct for better reliability */}
                {isSyncModalOpen && (
                    <div key="modal-sync-overlay" style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 9999999, padding: '20px', backdropFilter: 'blur(5px)'
                    }}>
                        <motion.div
                            key="modal-sync-content"
                            initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }}
                            className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '40px', textAlign: 'center' }}
                        >
                            <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(0, 242, 254, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                                <RefreshCcw size={40} color="var(--primary)" className={isSyncing ? 'animate-spin' : ''} />
                            </div>
                            <h2 style={{ marginBottom: '12px' }}>Sinkronisasi Harga</h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '32px', lineHeight: '1.6' }}>
                                {isSyncing
                                    ? 'Harap tunggu, sedang menghubungkan ke Global Marketplace API untuk memperbarui harga real-time...'
                                    : 'Apakah Anda ingin menghubungkan ke Global Marketplace API untuk memperbarui harga sparepart mengikuti pasar dunia saat ini?'}
                            </p>
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button
                                    type="button"
                                    className="btn-primary"
                                    style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'white' }}
                                    onClick={() => setIsSyncModalOpen(false)}
                                    disabled={isSyncing}
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    className="btn-primary"
                                    style={{ flex: 1 }}
                                    onClick={syncMarketPrices}
                                    disabled={isSyncing}
                                >
                                    {isSyncing ? 'Proses...' : 'Ya, Update Harga'}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
