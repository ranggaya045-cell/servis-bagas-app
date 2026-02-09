"use client";
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Bike, Plus, Trash2, Edit, Search, User } from 'lucide-react';

// Move MOTOR_DATA outside to avoid recreation
const MOTOR_DATA = {
    'Honda': ['Vario 125', 'Vario 150', 'Vario 160', 'Beat Sporty', 'Beat Street', 'Scoopy Prestige', 'Scoopy Stylish', 'PCX 160', 'ADV 160', 'Genio', 'Supra X 125', 'Revo Fit', 'CBR150R', 'CBR250RR', 'CRF150L', 'Stylo 160', 'CB150R StreetFire', 'CB150X', 'Forza 250'],
    'Yamaha': ['NMAX Neo', 'NMAX Turbo', 'Aerox 155', 'Lexi LX 155', 'XMAX 250', 'Fazzio', 'Grand Filano', 'Mio M3', 'Gear 125', 'Vixion R', 'R15 V4', 'MT-15', 'WR155R', 'XSR 155', 'Byson FI'],
    'Suzuki': ['Nex II', 'Nex Crossover', 'Address FI', 'Avenis 125', 'Burgman Street 125EX', 'GSX-R150', 'GSX-S150', 'Satria F150'],
    'Kawasaki': ['Ninja 250', 'Ninja ZX-25RR', 'Ninja ZX-4RR', 'KLX 150', 'KLX 230', 'W175 SE', 'Versys-X 250', 'Ninja ZX-6R'],
    'Vespa': ['Primavera S 150', 'Sprint S 150', 'LX 125', 'S 125', 'GTS Super Tech 300', 'GTV 300']
};

// Custom Select Component moved outside
const CustomSelect = ({ label, options, value, onChange, placeholder, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const selectRef = React.useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectRef.current && !selectRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const filteredOptions = options.filter(opt =>
        String(opt).toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div ref={selectRef} style={{ marginBottom: '16px', position: 'relative' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '12px', fontWeight: '500' }}>{label}</label>
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                style={{
                    background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)',
                    borderRadius: '10px', padding: '10px 14px', color: value ? 'white' : 'rgba(255,255,255,0.3)',
                    cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    transition: 'all 0.2s',
                    borderColor: isOpen ? 'var(--primary)' : 'var(--card-border)'
                }}
            >
                <span style={{ fontSize: '14px' }}>{value || placeholder}</span>
                <span style={{ fontSize: '10px', opacity: 0.5 }}>{isOpen ? '▲' : '▼'}</span>
            </div>

            {isOpen && (
                <div style={{
                    position: 'absolute', top: 'calc(100% + 5px)', left: 0, right: 0,
                    background: '#1e293b', border: '1px solid var(--card-border)', borderRadius: '10px',
                    zIndex: 2000, boxShadow: '0 10px 30px rgba(0,0,0,0.4)', overflow: 'hidden'
                }}>
                    {options.length > 6 && (
                        <div style={{ padding: '8px', borderBottom: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.02)' }}>
                            <input
                                autoFocus placeholder="Cari..."
                                value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '6px', padding: '8px', color: 'white', outline: 'none', fontSize: '13px' }}
                            />
                        </div>
                    )}
                    <div style={{ maxHeight: '160px', overflowY: 'auto', scrollbarWidth: 'thin' }}>
                        {filteredOptions.length === 0 && <div style={{ padding: '12px', color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center' }}>Tidak ada hasil</div>}
                        {filteredOptions.map((opt, i) => (
                            <div
                                key={i}
                                onClick={() => { onChange(opt); setIsOpen(false); setSearchTerm(''); }}
                                style={{
                                    padding: '10px 14px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.02)',
                                    background: value === opt ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                                    color: value === opt ? 'var(--primary)' : 'white',
                                    fontSize: '13px', transition: 'all 0.1s'
                                }}
                                onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.08)'}
                                onMouseOut={(e) => e.target.style.background = value === opt ? 'rgba(0, 242, 254, 0.15)' : 'transparent'}
                            >
                                {opt}
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

// Custom Toast Component for beautiful status messages
const Toast = ({ message, type, onClose }) => {
    useEffect(() => {
        const timer = setTimeout(onClose, 4000);
        return () => clearTimeout(timer);
    }, [onClose]);

    const isError = type === 'error';
    return (
        <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            style={{
                position: 'fixed', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
                background: isError ? 'rgba(239, 68, 68, 0.15)' : 'rgba(0, 242, 254, 0.15)',
                backdropFilter: 'blur(16px) saturate(180%)',
                border: `1px solid ${isError ? 'rgba(239, 68, 68, 0.3)' : 'rgba(0, 242, 254, 0.3)'}`,
                borderRadius: '16px', padding: '16px 24px', zIndex: 9999,
                display: 'flex', alignItems: 'center', gap: '12px', minWidth: '320px',
                boxShadow: '0 10px 30px rgba(0,0,0,0.5)'
            }}
        >
            <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: isError ? 'var(--error)' : 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                {isError ? <Trash2 size={16} color="white" /> : <Plus size={16} color="black" style={{ transform: 'rotate(45deg)' }} />}
            </div>
            <div style={{ flex: 1 }}>
                <p style={{ color: 'white', fontSize: '14px', margin: 0, fontWeight: '600' }}>
                    {isError ? 'Oops! Terjadi Kesalahan' : 'Berhasil!'}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: 0 }}>
                    {message}
                </p>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer', padding: '4px' }}>
                <Plus size={18} style={{ transform: 'rotate(45deg)' }} />
            </button>
        </motion.div>
    );
};

export default function MotorPage() {
    const [user, setUser] = useState(null);
    const [motor, setMotor] = useState([]);
    const [pelanggan, setPelanggan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEdit, setIsEdit] = useState(false);
    const [currentId, setCurrentId] = useState(null);
    const [formData, setFormData] = useState({ id_pelanggan: '', no_polisi: '', merk_motor: '', tipe_motor: '', tahun: new Date().getFullYear() });

    // Toast state
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const showToast = (message, type = 'success') => setToast({ show: true, message, type });

    useEffect(() => {
        const savedUser = localStorage.getItem('admin');
        if (savedUser) {
            const parsed = JSON.parse(savedUser);
            setUser(parsed);
            console.log("User loaded:", parsed);
        }
        fetchMotor();
        fetchPelanggan();
    }, []);

    const fetchMotor = async () => {
        console.log("Fetching motor data...");
        try {
            const res = await fetch('/api/motor');
            const data = await res.json();
            setMotor(data);
            console.log("Motor data fetched:", data);
        } catch (err) { console.error("Error fetching motor:", err); }
        finally { setLoading(false); }
    };

    const fetchPelanggan = async () => {
        console.log("Fetching pelanggan data...");
        try {
            const res = await fetch('/api/pelanggan');
            const data = await res.json();
            setPelanggan(data);
            console.log("Pelanggan data fetched:", data);
        } catch (err) { console.error("Error fetching pelanggan:", err); }
    };

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        if (submitting) return;

        try {
            setSubmitting(true);
            const role = user?.role || 'Pelanggan';
            let id_p = formData.id_pelanggan;

            if (role === 'Pelanggan') {
                // Find profile with case-insensitive search
                let myP = pelanggan.find(p =>
                    p.nama_pelanggan?.toLowerCase().trim() === user?.nama?.toLowerCase().trim()
                );

                // Auto-create profile if missing (helps with old accounts)
                if (!myP) {
                    try {
                        const createRes = await fetch('/api/pelanggan', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ nama_pelanggan: user?.nama, no_hp: '-', alamat: '-' })
                        });
                        if (createRes.ok) {
                            myP = await createRes.json();
                            // Refresh local list
                            await fetchPelanggan();
                        }
                    } catch (e) { console.error("Auto-create profile failed", e); }
                }

                id_p = myP?.id_pelanggan;

                if (!id_p) {
                    showToast('Gagal sinkronisasi profil pelanggan. Silakan login ulang.', 'error');
                    setSubmitting(false);
                    return;
                }
            }

            if (!id_p && role === 'Admin') {
                showToast('Harap pilih Pemilik motor terlebih dahulu!', 'error');
                setSubmitting(false);
                return;
            }

            if (!formData.no_polisi || !formData.merk_motor || !formData.tipe_motor) {
                showToast('Lengkapi semua data sebelum menyimpan!', 'error');
                setSubmitting(false);
                return;
            }

            const method = isEdit ? 'PATCH' : 'POST';
            const body = isEdit ? { ...formData, id_motor: currentId, id_pelanggan: id_p } : { ...formData, id_pelanggan: id_p };

            const res = await fetch('/api/motor', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                showToast(isEdit ? 'Data motor berhasil diperbarui!' : 'Motor baru berhasil ditambahkan!');
                setIsModalOpen(false);
                setFormData({ id_pelanggan: '', no_polisi: '', merk_motor: '', tipe_motor: '', tahun: new Date().getFullYear() });
                await fetchMotor();
            } else {
                const errData = await res.json();
                let errMsg = errData.error || 'Terjadi kesalahan saat menyimpan.';
                if (errMsg.includes('id_pelanggan') && errMsg.includes('null')) {
                    errMsg = 'Pemilik motor belum dipilih!';
                }
                showToast(errMsg, 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Koneksi terputus atau terjadi kesalahan sistem.', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Hapus data motor ini?')) return;
        try {
            const res = await fetch('/api/motor', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_motor: id })
            });

            if (res.ok) {
                showToast('Data motor telah berhasil dihapus.');
                fetchMotor();
            } else {
                showToast('Gagal menghapus data motor.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Gagal terhubung ke server.', 'error');
        }
    };

    const role = user?.role || 'Pelanggan';
    const filtered = motor.filter(m => {
        const matchesSearch = m.no_polisi?.toLowerCase().includes(search.toLowerCase()) ||
            m.nama_pelanggan?.toLowerCase().includes(search.toLowerCase());

        if (role === 'Pelanggan') {
            return matchesSearch && m.nama_pelanggan === user?.nama;
        }
        return matchesSearch;
    });

    const years = [];
    for (let i = new Date().getFullYear(); i >= 2000; i--) years.push(i);

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '32px' }}>{role === 'Pelanggan' ? 'Motor Saya' : 'Manajemen Motor'}</h1>
                <button className="btn-primary" onClick={() => {
                    setIsEdit(false);
                    setFormData({ id_pelanggan: '', no_polisi: '', merk_motor: '', tipe_motor: '', tahun: new Date().getFullYear() });
                    setIsModalOpen(true);
                }}>
                    <Plus size={18} />
                    Tambah Motor
                </button>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--card-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text" className="input-field" placeholder="Cari No. Polisi atau Pemilik..."
                            style={{ paddingLeft: '40px' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>NO. POLISI</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>PEMILIK</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>MERK / TIPE</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>TAHUN</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'right' }}>AKSI</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Belum ada data motor</td></tr>
                        ) : filtered.map((m, index) => (
                            <motion.tr
                                key={m.id_motor}
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                style={{ borderTop: '1px solid var(--card-border)' }}
                            >
                                <td style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                        <div style={{ width: 40, height: 40, borderRadius: 10, background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <Bike size={20} color="var(--secondary)" />
                                        </div>
                                        <span style={{ fontWeight: '700', letterSpacing: '1px' }}>{m.no_polisi}</span>
                                    </div>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)' }}>
                                        <User size={14} /> {m.nama_pelanggan}
                                    </div>
                                </td>
                                <td style={{ padding: '20px', color: 'var(--text-muted)' }}>{m.merk_motor} {m.tipe_motor}</td>
                                <td style={{ padding: '20px', color: 'var(--text-muted)' }}>{m.tahun}</td>
                                <td style={{ padding: '20px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                        <button
                                            onClick={() => {
                                                setIsEdit(true);
                                                setCurrentId(m.id_motor);
                                                setFormData({ id_pelanggan: m.id_pelanggan, no_polisi: m.no_polisi, merk_motor: m.merk_motor, tipe_motor: m.tipe_motor, tahun: m.tahun });
                                                setIsModalOpen(true);
                                            }}
                                            style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(m.id_motor)}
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

            {/* Modal Tambah/Edit */}
            {isModalOpen && (
                <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px', backdropFilter: 'blur(5px)' }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '450px', padding: '30px' }}>
                        <h2 style={{ marginBottom: '25px', fontSize: '24px' }}>{isEdit ? 'Update Data Motor' : 'Tambah Motor Baru'}</h2>
                        <form onSubmit={handleSave}>
                            {role === 'Admin' && (
                                <CustomSelect
                                    label="Pemilik Motor" placeholder="Pilih Pelanggan"
                                    options={pelanggan.map(p => p.nama_pelanggan)}
                                    value={pelanggan.find(p => p.id_pelanggan == formData.id_pelanggan)?.nama_pelanggan}
                                    onChange={(val) => {
                                        const p = pelanggan.find(item => item.nama_pelanggan === val);
                                        setFormData({ ...formData, id_pelanggan: p.id_pelanggan });
                                    }}
                                />
                            )}

                            <div style={{ marginBottom: '16px' }}>
                                <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '12px', fontWeight: '500' }}>No. Polisi</label>
                                <input
                                    className="input-field"
                                    required
                                    placeholder="Contoh: B 1234 ABC"
                                    value={formData.no_polisi || ''}
                                    onChange={(e) => setFormData({ ...formData, no_polisi: e.target.value.toUpperCase() })}
                                    style={{
                                        background: 'rgba(255,255,255,0.03)',
                                        borderRadius: '10px',
                                        width: '100%',
                                        display: 'block'
                                    }}
                                />
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                <CustomSelect
                                    label="Merk" placeholder="Pilih Merk"
                                    options={Object.keys(MOTOR_DATA)}
                                    value={formData.merk_motor || ''}
                                    onChange={(val) => setFormData({ ...formData, merk_motor: val, tipe_motor: '' })}
                                />
                                <CustomSelect
                                    label="Tipe Motor" placeholder="Pilih Tipe"
                                    options={formData.merk_motor ? MOTOR_DATA[formData.merk_motor] : []}
                                    value={formData.tipe_motor || ''}
                                    onChange={(val) => setFormData({ ...formData, tipe_motor: val })}
                                    disabled={!formData.merk_motor}
                                />
                            </div>

                            <CustomSelect
                                label="Tahun Motor" placeholder="Pilih Tahun"
                                options={years}
                                value={formData.tahun || ''}
                                onChange={(val) => setFormData({ ...formData, tahun: val })}
                            />

                            <div style={{ display: 'flex', gap: '12px', marginTop: '25px', position: 'relative', zIndex: 1100 }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1, padding: '12px' }} onClick={() => setIsModalOpen(false)}>Batal</button>
                                <button
                                    type="submit"
                                    className="btn-primary"
                                    style={{
                                        flex: 1,
                                        padding: '12px',
                                        opacity: submitting ? 0.7 : 1,
                                        cursor: submitting ? 'not-allowed' : 'pointer',
                                        zIndex: 1200
                                    }}
                                    disabled={submitting}
                                >
                                    {submitting ? 'Menyimpan...' : 'Simpan Motor'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>
            )}

            {/* Custom Toast Notification */}
            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, show: false })}
                />
            )}
        </div>
    );
}
