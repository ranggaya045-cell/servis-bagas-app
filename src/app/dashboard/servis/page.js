"use client";
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
    ClipboardCheck, Plus, Trash2, Edit, Search, Calendar,
    User, Bike, CreditCard, ChevronDown, CheckCircle2,
    AlertCircle, Wrench, Clock, Filter, ArrowRight
} from 'lucide-react';

// Custom Select Component for a premium feel
const CustomSelect = ({ label, options, value, onChange, placeholder, disabled, icon: Icon }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const selectRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (selectRef.current && !selectRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        };
        if (isOpen) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [isOpen]);

    const filteredOptions = options.filter(opt =>
        String(opt.label).toLowerCase().includes(searchTerm.toLowerCase())
    );

    const selectedOption = options.find(opt => opt.value == value);

    return (
        <div ref={selectRef} style={{ marginBottom: '16px', position: 'relative' }}>
            <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500' }}>{label}</label>
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                style={{
                    background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)',
                    borderRadius: '12px', padding: '12px 16px', color: value ? 'white' : 'rgba(255,255,255,0.3)',
                    cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    transition: 'all 0.2s', borderColor: isOpen ? 'var(--primary)' : 'var(--card-border)',
                    opacity: disabled ? 0.5 : 1
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    {Icon && <Icon size={16} opacity={0.6} />}
                    <span style={{ fontSize: '14px' }}>{selectedOption ? selectedOption.label : placeholder}</span>
                </div>
                <ChevronDown size={16} style={{ transform: isOpen ? 'rotate(180deg)' : 'none', transition: '0.3s', opacity: 0.5 }} />
            </div>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
                        style={{
                            position: 'absolute', top: 'calc(100% + 8px)', left: 0, right: 0,
                            background: '#1e293b', border: '1px solid var(--card-border)', borderRadius: '12px',
                            zIndex: 2000, boxShadow: '0 15px 35px rgba(0,0,0,0.5)', overflow: 'hidden'
                        }}
                    >
                        {options.length > 5 && (
                            <div style={{ padding: '10px', borderBottom: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.02)' }}>
                                <input
                                    autoFocus placeholder="Cari..."
                                    value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)}
                                    style={{ width: '100%', background: 'rgba(255,255,255,0.05)', border: 'none', borderRadius: '8px', padding: '10px', color: 'white', outline: 'none', fontSize: '13px' }}
                                />
                            </div>
                        )}
                        <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                            {filteredOptions.length === 0 && <div style={{ padding: '16px', color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center' }}>Tidak ditemukan</div>}
                            {filteredOptions.map((opt, i) => (
                                <div
                                    key={i}
                                    onClick={() => { onChange(opt.value); setIsOpen(false); setSearchTerm(''); }}
                                    style={{
                                        padding: '12px 16px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.02)',
                                        background: value == opt.value ? 'rgba(242, 63, 63, 0.1)' : 'transparent',
                                        color: value == opt.value ? 'var(--primary)' : 'white', fontSize: '14px'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
                                    onMouseOut={(e) => e.target.style.background = value == opt.value ? 'rgba(242, 63, 63, 0.1)' : 'transparent'}
                                >
                                    {opt.label}
                                </div>
                            ))}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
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
                background: isError ? 'rgba(239, 68, 68, 0.15)' : 'rgba(242, 63, 63, 0.15)',
                backdropFilter: 'blur(16px) saturate(180%)',
                border: `1px solid ${isError ? 'rgba(239, 68, 68, 0.3)' : 'rgba(242, 63, 63, 0.3)'}`,
                borderRadius: '16px', padding: '16px 24px', zIndex: 9999,
                display: 'flex', alignItems: 'center', gap: '12px', minWidth: '320px',
                boxShadow: '0 15px 35px rgba(0,0,0,0.6)'
            }}
        >
            <div style={{
                width: '32px', height: '32px', borderRadius: '50%',
                background: isError ? 'var(--error)' : 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
                {isError ? <AlertCircle size={16} color="white" /> : <CheckCircle2 size={16} color="white" />}
            </div>
            <div style={{ flex: 1 }}>
                <p style={{ color: 'white', fontSize: '14px', margin: 0, fontWeight: '600' }}>
                    {isError ? 'Oops! Ada Masalah' : 'Berhasil!'}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '13px', margin: 0 }}>
                    {message}
                </p>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.4)', cursor: 'pointer' }}>
                <Plus size={18} style={{ transform: 'rotate(45deg)' }} />
            </button>
        </motion.div>
    );
};

export default function ServisPage() {
    const [user, setUser] = useState(null);
    const [servis, setServis] = useState([]);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');
    const [filterStatus, setFilterStatus] = useState('Proses');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [motors, setMotors] = useState([]);
    const [mekaniks, setMekaniks] = useState([]);
    const [currentServis, setCurrentServis] = useState(null);
    const [formData, setFormData] = useState({ id_motor: '', tanggal_servis: new Date().toISOString().split('T')[0], keluhan: '', id_mekanik: '', status_servis: 'Proses' });

    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const showToast = (message, type = 'success') => setToast({ show: true, message, type });

    useEffect(() => {
        const savedUser = localStorage.getItem('admin');
        if (savedUser) {
            const parsed = JSON.parse(savedUser);
            setUser(parsed);
        }
        fetchServis();
        fetchInitialData();
    }, []);

    const fetchInitialData = async () => {
        try {
            const [resMotors, resMekaniks] = await Promise.all([
                fetch('/api/motor'),
                fetch('/api/mekanik')
            ]);
            setMotors(await resMotors.json());
            setMekaniks(await resMekaniks.json());
        } catch (err) { console.error(err); }
    };

    const fetchServis = async () => {
        try {
            const res = await fetch('/api/servis');
            const data = await res.json();
            setServis(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async (e) => {
        if (e) e.preventDefault();
        if (submitting) return;

        if (!formData.id_motor) {
            showToast('Harap pilih motor terlebih dahulu!', 'error');
            return;
        }

        try {
            setSubmitting(true);
            const method = isEditModalOpen ? 'PATCH' : 'POST';
            const body = isEditModalOpen
                ? { ...formData, id_servis: currentServis.id_servis }
                : formData;

            const res = await fetch('/api/servis', {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body),
            });

            if (res.ok) {
                const data = await res.json(); // Get the response data first
                showToast(isEditModalOpen ? 'Jadwal servis berhasil diperbarui.' : 'Booking servis berhasil dibuat!');
                setIsModalOpen(false);
                setIsEditModalOpen(false);
                setFormData({ id_motor: '', tanggal_servis: new Date().toISOString().split('T')[0], keluhan: '', id_mekanik: '', status_servis: 'Proses' });

                // If it's a new booking (not edit), redirect to detail page immediately
                if (!isEditModalOpen && data.id_servis) {
                    router.push(`/dashboard/servis/${data.id_servis}`);
                } else {
                    fetchServis();
                }
            } else {
                const errData = await res.json();
                showToast(errData.error || 'Gagal memproses booking.', 'error');
            }
        } catch (err) {
            console.error(err);
            showToast('Terjadi kesalahan koneksi.', 'error');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Hapus histori servis ini?')) return;
        try {
            const res = await fetch('/api/servis', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_servis: id }),
            });
            if (res.ok) {
                showToast('Histori servis berhasil dihapus.');
                fetchServis();
            }
        } catch (err) { console.error(err); }
    };

    const role = (user?.role || 'Pelanggan').toLowerCase();
    const myMotors = motors.filter(m => role === 'admin' || m.id_pelanggan === user?.id_pelanggan);

    const filtered = servis.filter(s => {
        const matchesSearch = s.no_polisi?.toLowerCase().includes(search.toLowerCase()) ||
            s.nama_pelanggan?.toLowerCase().includes(search.toLowerCase());

        const matchesFilter = filterStatus === 'Semua' || s.status_servis === filterStatus;

        if (role === 'pelanggan') {
            // Filter by ID if available, fallback to name
            const isMine = user?.id_pelanggan ? (s.id_pelanggan == user.id_pelanggan) : (s.nama_pelanggan === user?.nama);
            return matchesSearch && matchesFilter && isMine;
        }
        return matchesSearch && matchesFilter;
    });

    const motorOptions = myMotors.map(m => ({
        value: m.id_motor,
        label: `${m.no_polisi} - ${m.merk_motor} ${m.tipe_motor}`
    }));

    const mekanikOptions = mekaniks.map(mek => ({
        value: mek.id_mekanik,
        label: `${mek.nama_mekanik} (${mek.keahlian || 'Umum'})`
    }));

    const statusOptions = [
        { value: 'Proses', label: 'Proses' },
        { value: 'Selesai', label: 'Selesai' },
        { value: 'Batal', label: 'Batal' }
    ];

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto', paddingBottom: '100px' }}>

            {/* Header Section */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '36px', fontWeight: '800', color: 'white', marginBottom: '8px' }}>
                        Detail & Kasir
                    </h1>
                    <p style={{ color: 'var(--text-muted)', fontSize: '15px' }}>
                        Kelola antrian servis aktif dan proses pembayaran.
                    </p>
                </div>
                {/* Tombol Booking Baru dihapus sesuai request */}
            </div>

            {/* Quick Stats & Filters */}
            <div style={{ display: 'flex', gap: '20px', marginBottom: '30px', overflowX: 'auto', paddingBottom: '10px' }}>
                {['Semua', 'Proses', 'Selesai', 'Batal'].map((st) => {
                    const count = servis.filter(s => {
                        const isMine = role === 'Admin' || (user?.id_pelanggan ? (s.id_pelanggan === user.id_pelanggan) : (s.nama_pelanggan === user?.nama));
                        return isMine && (st === 'Semua' || s.status_servis === st);
                    }).length;

                    return (
                        <button
                            key={st}
                            onClick={() => setFilterStatus(st)}
                            style={{
                                padding: '12px 24px', borderRadius: '12px', whiteSpace: 'nowrap',
                                background: filterStatus === st ? 'rgba(242, 63, 63, 0.1)' : 'rgba(255,255,255,0.02)',
                                border: `1px solid ${filterStatus === st ? 'var(--primary)' : 'var(--card-border)'}`,
                                color: filterStatus === st ? 'var(--primary)' : 'var(--text-muted)',
                                fontWeight: '700', fontSize: '14px', cursor: 'pointer', transition: 'all 0.2s',
                                display: 'flex', alignItems: 'center', gap: '10px'
                            }}
                        >
                            {st} <span style={{ padding: '2px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '11px' }}>{count}</span>
                        </button>
                    );
                })}
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                {/* Search Bar */}
                <div style={{ padding: '25px', borderBottom: '1px solid var(--card-border)', background: 'rgba(255,255,255,0.01)' }}>
                    <div style={{ position: 'relative', maxWidth: '400px' }}>
                        <Search size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text"
                            className="input-field"
                            placeholder={role === 'Pelanggan' ? "Cari berdasarkan plat nomor..." : "Cari plat nomor atau nama pelanggan..."}
                            style={{ paddingLeft: '50px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Estimasi Selesai</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Kendaraan</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Keluhan / Layanan</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>Status</th>
                                <th style={{ padding: '20px 25px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px', textAlign: 'right' }}>Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Menghubungkan ke server...</td></tr>
                            ) : filtered.length === 0 ? (
                                <tr>
                                    <td colSpan="5" style={{ textAlign: 'center', padding: '100px' }}>
                                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '15px' }}>
                                            <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(255,255,255,0.03)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <ClipboardCheck size={32} color="var(--text-muted)" />
                                            </div>
                                            <div style={{ color: 'var(--text-muted)', fontSize: '15px' }}>Belum ada riwayat servis untuk kriteria ini.</div>
                                        </div>
                                    </td>
                                </tr>
                            ) : filtered.map((s, index) => (
                                <motion.tr
                                    key={s.id_servis}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.05 }}
                                    style={{ borderTop: '1px solid var(--card-border)', transition: 'background 0.2s' }}
                                    onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.02)'}
                                    onMouseOut={(e) => e.currentTarget.style.background = 'transparent'}
                                >
                                    <td style={{ padding: '25px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <div style={{ width: '40px', height: '40px', borderRadius: '10px', background: 'rgba(242, 63, 63, 0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                <Calendar size={20} color="var(--primary)" />
                                            </div>
                                            <div>
                                                <div style={{ color: 'white', fontWeight: '700', fontSize: '15px' }}>
                                                    {new Date(s.tanggal_servis).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                </div>
                                                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                                                    <Clock size={12} /> Terdaftar
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ padding: '25px' }}>
                                        <div style={{ color: 'white', fontWeight: '700', fontSize: '15px' }}>{s.no_polisi}</div>
                                        <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <Bike size={14} /> {s.merk_motor} {s.tipe_motor}
                                        </div>
                                    </td>
                                    <td style={{ padding: '25px' }}>
                                        <div style={{
                                            maxWidth: '250px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            color: 'rgba(255,255,255,0.7)',
                                            fontSize: '14px'
                                        }}>
                                            {s.keluhan || '-'}
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                                            Mekanik: <span style={{ color: 'white' }}>{s.nama_mekanik || 'Menunggu Penugasan'}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '25px' }}>
                                        <span style={{
                                            padding: '6px 14px',
                                            borderRadius: '100px',
                                            fontSize: '12px',
                                            fontWeight: '800',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px',
                                            background: s.status_servis === 'Selesai' ? 'rgba(34,197,94,0.1)' : s.status_servis === 'Batal' ? 'rgba(239,68,68,0.1)' : 'rgba(242, 63, 63, 0.1)',
                                            color: s.status_servis === 'Selesai' ? '#22c55e' : s.status_servis === 'Batal' ? '#ef4444' : 'var(--primary)',
                                            border: `1px solid ${s.status_servis === 'Selesai' ? 'rgba(34,197,94,0.2)' : s.status_servis === 'Batal' ? 'rgba(239,68,68,0.2)' : 'rgba(242, 63, 63, 0.2)'}`
                                        }}>
                                            <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'currentColor' }} />
                                            {s.status_servis.toUpperCase()}
                                        </span>
                                    </td>
                                    <td style={{ padding: '25px', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                            <Link
                                                href={`/dashboard/servis/${s.id_servis}`}
                                                className="action-btn"
                                                title="Detail Servis"
                                            >
                                                <ArrowRight size={18} />
                                            </Link>
                                            {role === 'admin' && (
                                                <>
                                                    <button
                                                        onClick={() => {
                                                            setCurrentServis(s);
                                                            setFormData({
                                                                id_motor: s.id_motor,
                                                                tanggal_servis: s.tanggal_servis.split('T')[0],
                                                                keluhan: s.keluhan || '',
                                                                id_mekanik: s.id_mekanik || '',
                                                                status_servis: s.status_servis
                                                            });
                                                            setIsEditModalOpen(true);
                                                        }}
                                                        className="action-btn"
                                                    >
                                                        <Edit size={18} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(s.id_servis)}
                                                        className="action-btn"
                                                        style={{ color: '#ef4444' }}
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </>
                                            )}
                                        </div>
                                    </td>
                                </motion.tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Booking/Edit */}
            <AnimatePresence>
                {(isModalOpen || isEditModalOpen) && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        zIndex: 1000, padding: '20px', backdropFilter: 'blur(12px)'
                    }}>
                        <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="glass-card" style={{ width: '100%', maxWidth: '520px', padding: '40px' }}>
                            <div style={{ marginBottom: '30px' }}>
                                <h2 style={{ fontSize: '24px', fontWeight: '800', marginBottom: '8px' }}>
                                    {isEditModalOpen ? 'Update Data Servis' : (role === 'Pelanggan' ? 'Booking Servis Baru' : 'Input Transaksi Servis')}
                                </h2>
                                <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Silakan lengkapi formulir untuk melanjutkan.</p>
                            </div>

                            <form onSubmit={handleSave}>
                                <CustomSelect
                                    label="Pilih Kendaraan"
                                    placeholder="Cari Motor Anda..."
                                    options={motorOptions}
                                    value={formData.id_motor}
                                    onChange={(val) => setFormData({ ...formData, id_motor: val })}
                                    icon={Bike}
                                />

                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500' }}>Tanggal Rencana Servis</label>
                                    <div style={{ position: 'relative' }}>
                                        <Calendar size={18} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', opacity: 0.3 }} />
                                        <input
                                            type="date"
                                            className="input-field"
                                            required
                                            value={formData.tanggal_servis}
                                            style={{ paddingLeft: '50px', background: 'rgba(255,255,255,0.03)', colorScheme: 'dark' }}
                                            onChange={(e) => setFormData({ ...formData, tanggal_servis: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div style={{ marginBottom: '25px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '13px', fontWeight: '500' }}>Keluhan / Pesan untuk Mekanik</label>
                                    <textarea
                                        className="input-field"
                                        style={{ minHeight: '120px', borderRadius: '15px', padding: '16px', background: 'rgba(255,255,255,0.03)' }}
                                        value={formData.keluhan} onChange={(e) => setFormData({ ...formData, keluhan: e.target.value })}
                                        placeholder="Contoh: Ganti oli mesin, rem belakang kurang pakem, tarikan berat..."
                                    />
                                </div>

                                {role === 'admin' && (
                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '10px' }}>
                                        <CustomSelect
                                            label="Tugaskan Mekanik"
                                            placeholder="Pilih Mekanik"
                                            options={mekanikOptions}
                                            value={formData.id_mekanik}
                                            onChange={(val) => setFormData({ ...formData, id_mekanik: val })}
                                            icon={User}
                                        />
                                        <CustomSelect
                                            label="Status Saat Ini"
                                            placeholder="Pilih Status"
                                            options={statusOptions}
                                            value={formData.status_servis}
                                            onChange={(val) => setFormData({ ...formData, status_servis: val })}
                                            icon={ClipboardCheck}
                                        />
                                    </div>
                                )}

                                <div style={{ display: 'flex', gap: '15px', marginTop: '10px' }}>
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        style={{ flex: 1, padding: '16px', borderRadius: '14px' }}
                                        onClick={() => { setIsModalOpen(false); setIsEditModalOpen(false); }}
                                    >
                                        Batal
                                    </button>
                                    <button
                                        type="submit"
                                        className="btn-primary"
                                        style={{
                                            flex: 1, padding: '16px', borderRadius: '14px',
                                            opacity: submitting ? 0.7 : 1, cursor: submitting ? 'not-allowed' : 'pointer'
                                        }}
                                        disabled={submitting}
                                    >
                                        {submitting ? 'Menyimpan...' : (isEditModalOpen ? 'Simpan Perubahan' : 'Booking Sekarang')}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Custom Toast Notification */}
            {toast.show && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast({ ...toast, show: false })}
                />
            )}

            <style jsx>{`
                .action-btn {
                    background: rgba(255,255,255,0.03);
                    border: 1px solid var(--card-border);
                    border-radius: 12px;
                    padding: 10px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    cursor: pointer;
                    transition: all 0.2s;
                    color: white;
                }
                .action-btn:hover {
                    background: var(--primary);
                    border-color: var(--primary);
                    transform: translateY(-3px);
                    box-shadow: 0 5px 15px rgba(242, 63, 63, 0.3);
                }
                .input-field:focus {
                    border-color: var(--primary);
                    box-shadow: 0 0 0 2px rgba(242, 63, 63, 0.1);
                }
                ::-webkit-scrollbar {
                    height: 6px;
                }
                ::-webkit-scrollbar-thumb {
                    background: rgba(255,255,255,0.1);
                    border-radius: 10px;
                }
            `}</style>
        </div>
    );
}
