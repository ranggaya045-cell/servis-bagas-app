"use client";
import React, { useEffect, useState, use, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import {
    Bike, User, Calendar, Wrench, Settings, Package,
    Trash2, Plus, CreditCard, ChevronLeft, ArrowLeft
} from 'lucide-react';

const CustomSelect = ({ label, options, value, onChange, placeholder, disabled }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const selectRef = useRef(null);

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

    const filteredOptions = options.filter(opt => {
        const label = typeof opt === 'object' ? opt.label : opt;
        return String(label).toLowerCase().includes(searchTerm.toLowerCase());
    });

    const selectedLabel = () => {
        if (!value) return placeholder;
        const found = options.find(opt => (typeof opt === 'object' ? opt.value : opt) == value);
        return found ? (typeof found === 'object' ? found.label : found) : value;
    };

    return (
        <div ref={selectRef} style={{ marginBottom: '16px', position: 'relative' }}>
            {label && <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>{label}</label>}
            <div
                onClick={() => !disabled && setIsOpen(!isOpen)}
                style={{
                    background: 'rgba(255,255,255,0.03)', border: '1px solid var(--card-border)',
                    borderRadius: '10px', padding: '12px 16px', color: value ? 'white' : 'rgba(255,255,255,0.3)',
                    cursor: disabled ? 'not-allowed' : 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                    transition: 'all 0.2s', borderColor: isOpen ? 'var(--primary)' : 'var(--card-border)'
                }}
            >
                <span style={{ fontSize: '14px' }}>{selectedLabel()}</span>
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
                    <div style={{ maxHeight: '200px', overflowY: 'auto', scrollbarWidth: 'thin' }}>
                        {filteredOptions.length === 0 && <div style={{ padding: '12px', color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center' }}>Tidak ada hasil</div>}
                        {filteredOptions.map((opt, i) => {
                            const optValue = typeof opt === 'object' ? opt.value : opt;
                            const optLabel = typeof opt === 'object' ? opt.label : opt;
                            const isSelected = value == optValue;
                            return (
                                <div
                                    key={i}
                                    onClick={() => { onChange({ target: { value: optValue } }); setIsOpen(false); setSearchTerm(''); }}
                                    style={{
                                        padding: '10px 16px', cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.02)',
                                        background: isSelected ? 'rgba(0, 242, 254, 0.15)' : 'transparent',
                                        color: isSelected ? 'var(--primary)' : 'white',
                                        fontSize: '13px', transition: 'all 0.1s'
                                    }}
                                    onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.08)'}
                                    onMouseOut={(e) => e.target.style.background = isSelected ? 'rgba(0, 242, 254, 0.15)' : 'transparent'}
                                >
                                    {optLabel}
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
};

export default function DetailServisPage({ params }) {
    const { id } = use(params);
    const router = useRouter();
    const [servis, setServis] = useState(null);
    const [detailsJasa, setDetailsJasa] = useState([]);
    const [detailsSparepart, setDetailsSparepart] = useState([]);
    const [availableJasa, setAvailableJasa] = useState([]);
    const [availableSparepart, setAvailableSparepart] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalJasa, setModalJasa] = useState(false);
    const [modalSparepart, setModalSparepart] = useState(false);
    const [modalBayar, setModalBayar] = useState(false);
    const [modalDelete, setModalDelete] = useState({ show: false, type: '', data: null });

    const [formJasa, setFormJasa] = useState({ id_jasa: '', subtotal: 0 });
    const [formSparepart, setFormSparepart] = useState({ id_sparepart: '', jumlah: 1, subtotal: 0 });
    const [formBayar, setFormBayar] = useState({ total_bayar: 0, metode_pembayaran: 'Cash', tanggal_bayar: new Date().toISOString().split('T')[0], bukti_pembayaran: '' });
    const [buktiFile, setBuktiFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [availableMekanik, setAvailableMekanik] = useState([]);
    const [pembayaranInfo, setPembayaranInfo] = useState(null);
    const [mounted, setMounted] = useState(false);
    const [userRole, setUserRole] = useState('');

    useEffect(() => {
        setMounted(true);
        const savedUser = localStorage.getItem('admin');
        if (savedUser) {
            const parsed = JSON.parse(savedUser);
            setUserRole((parsed.role || 'pelanggan').toLowerCase());
        } else {
            const storedRole = localStorage.getItem('role');
            setUserRole(storedRole?.toLowerCase() || 'pelanggan');
        }
        fetchData();
        fetchOptions();
    }, [id]);

    const fetchData = async () => {
        try {
            const [resServis, resDJ, resDS, resPay] = await Promise.all([
                fetch('/api/servis'),
                fetch(`/api/detail-jasa?id_servis=${id}`),
                fetch(`/api/detail-sparepart?id_servis=${id}`),
                fetch('/api/pembayaran')
            ]);

            const allServis = await resServis.json();
            const current = allServis.find(s => s.id_servis === parseInt(id));
            setServis(current);
            setDetailsJasa(await resDJ.json());
            setDetailsSparepart(await resDS.json());

            const allPay = await resPay.json();
            const payInfo = allPay.find(p => p.id_servis === parseInt(id));
            setPembayaranInfo(payInfo);

            setLoading(false);
        } catch (err) { console.error(err); }
    };

    const fetchOptions = async () => {
        try {
            const [resJ, resS, resM] = await Promise.all([
                fetch('/api/jasa-servis'),
                fetch('/api/sparepart'),
                fetch('/api/mekanik')
            ]);
            setAvailableJasa(await resJ.json());
            setAvailableSparepart(await resS.json());
            setAvailableMekanik(await resM.json());
        } catch (err) { console.error(err); }
    };

    const handleAddJasa = async (e) => {
        e.preventDefault();
        try {
            await fetch('/api/detail-jasa', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formJasa, id_servis: id })
            });
            setModalJasa(false);
            fetchData();
        } catch (err) { console.error(err); }
    };

    const handleAddSparepart = async (e) => {
        e.preventDefault();
        try {
            await fetch('/api/detail-sparepart', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formSparepart, id_servis: id })
            });
            setModalSparepart(false);
            fetchData();
        } catch (err) { console.error(err); }
    };

    const handleAssignMekanik = async (id_mekanik) => {
        try {
            await fetch('/api/servis', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_servis: id,
                    id_mekanik,
                    status_servis: servis.status_servis,
                    tanggal_servis: servis.tanggal_servis.split('T')[0],
                    keluhan: servis.keluhan
                })
            });
            fetchData();
        } catch (err) { console.error(err); }
    };

    const confirmDelete = (type, data) => {
        setModalDelete({ show: true, type, data });
    };

    const executeDelete = async () => {
        const { type, data } = modalDelete;
        if (type === 'jasa') {
            await fetch(`/api/detail-jasa?id=${data.id_detail_jasa}`, { method: 'DELETE' });
        } else if (type === 'sparepart') {
            await fetch(`/api/detail-sparepart?id=${data.id_detail_sparepart}&id_sparepart=${data.id_sparepart}&jumlah=${data.jumlah}`, { method: 'DELETE' });
        }
        setModalDelete({ show: false, type: '', data: null });
        fetchData();
    };

    const handlePayment = async (e) => {
        e.preventDefault();
        try {
            setUploading(true);
            let finalBuktiPath = '';

            // If Transfer, upload the file first
            if (formBayar.metode_pembayaran.startsWith('Transfer')) {
                if (!buktiFile) {
                    alert('Harap unggah bukti pembayaran untuk metode transfer!');
                    setUploading(false);
                    return;
                }

                const formData = new FormData();
                formData.append('file', buktiFile);

                const resUpload = await fetch('/api/upload', {
                    method: 'POST',
                    body: formData
                });

                if (resUpload.ok) {
                    const dataUpload = await resUpload.json();
                    finalBuktiPath = dataUpload.url;
                } else {
                    alert('Gagal mengunggah bukti pembayaran');
                    setUploading(false);
                    return;
                }
            }

            await finalizePayment(finalBuktiPath);
        } catch (err) {
            console.error(err);
            alert('Terjadi kesalahan saat memproses pembayaran');
        } finally {
            setUploading(false);
        }
    };

    const finalizePayment = async (buktiPath) => {
        // If payment already exists but is pending, just update its status
        if (pembayaranInfo && pembayaranInfo.status_pembayaran === 'Pending') {
            await fetch('/api/pembayaran', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_pembayaran: pembayaranInfo.id_pembayaran, status_pembayaran: 'Terkonfirmasi' })
            });
        } else if (!pembayaranInfo) {
            // If No payment info yet (like cash by admin), create it
            await fetch('/api/pembayaran', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...formBayar, id_servis: id, bukti_pembayaran: buktiPath, status_pembayaran: 'Terkonfirmasi' })
            });
        }

        // Update status servis to Selesai
        await fetch('/api/servis', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id_servis: id, status_servis: 'Selesai', id_mekanik: servis.id_mekanik, tanggal_servis: servis.tanggal_servis.split('T')[0], keluhan: servis.keluhan })
        });
        fetchData();
        router.push('/dashboard/pembayaran');
    };

    const totalJasa = detailsJasa.reduce((sum, item) => sum + item.subtotal, 0);
    const totalSparepart = detailsSparepart.reduce((sum, item) => sum + item.subtotal, 0);
    const granTotal = totalJasa + totalSparepart;

    if (loading || !servis) return <div style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data servis...</div>;

    return (
        <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            <button
                onClick={() => router.back()}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '24px', cursor: 'pointer' }}
            >
                <ArrowLeft size={18} /> Kembali ke Daftar
            </button>

            <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '40px' }}>
                <div>
                    <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>
                        {userRole === 'admin' ? 'Detail & Kasir' : 'Detail Servis'}
                    </h1>
                    <p style={{ color: 'var(--text-muted)' }}>ID Servis: #{id}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <span style={{
                        padding: '6px 12px', borderRadius: '8px', fontSize: '14px', fontWeight: 'bold',
                        background: servis.status_servis === 'Selesai' ? 'rgba(34,197,94,0.1)' : 'rgba(249,115,22,0.1)',
                        color: servis.status_servis === 'Selesai' ? 'var(--success)' : 'var(--accent)'
                    }}>
                        {servis.status_servis.toUpperCase()}
                    </span>
                    {userRole === 'admin' && servis.status_servis !== 'Selesai' ? (
                        <div style={{ marginTop: '12px' }}>
                            <select
                                className="input-field"
                                style={{ background: 'var(--glass)', border: '1px solid var(--card-border)', padding: '6px 12px', fontSize: '13px', width: '200px' }}
                                value={servis.id_mekanik || ''}
                                onChange={(e) => handleAssignMekanik(e.target.value)}
                            >
                                <option value="">Pilih Mekanik</option>
                                {availableMekanik.map(m => (
                                    <option key={m.id_mekanik} value={m.id_mekanik}>{m.nama_mekanik}</option>
                                ))}
                            </select>
                        </div>
                    ) : (
                        <p style={{ marginTop: '12px', fontSize: '14px' }}>
                            Mekanik: <b style={{ color: 'white' }}>{servis.nama_mekanik || 'Belum Ditentukan'}</b>
                        </p>
                    )}
                </div>
            </header>

            <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: '24px' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                    {/* Customer & Info Card */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', gap: '40px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <User size={24} color="var(--primary)" />
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Pelanggan</p>
                                    <p style={{ fontWeight: '700' }}>{servis.nama_pelanggan}</p>
                                </div>
                            </div>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'var(--glass)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Bike size={24} color="var(--secondary)" />
                                </div>
                                <div>
                                    <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>Motor (No. Pol)</p>
                                    <p style={{ fontWeight: '700' }}>{servis.no_polisi}</p>
                                </div>
                            </div>
                        </div>
                        <div style={{ marginTop: '20px', padding: '16px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--card-border)' }}>
                            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '4px' }}>Keluhan / Pesan:</p>
                            <p style={{ fontSize: '15px' }}>{servis.keluhan || '-'}</p>
                        </div>
                    </div>

                    {/* Jasa Servis Section */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Settings size={18} color="var(--primary)" /> Jasa Servis</h3>
                            {servis.status_servis !== 'Selesai' && (
                                <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => setModalJasa(true)}>
                                    <Plus size={14} /> Jasa
                                </button>
                            )}
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <tbody>
                                {detailsJasa.map(dj => (
                                    <tr key={dj.id_detail_jasa} style={{ borderBottom: '1px solid var(--card-border)' }}>
                                        <td style={{ padding: '12px 0', fontSize: '15px' }}>{dj.nama_jasa}</td>
                                        <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: '700' }}>Rp {(dj.subtotal || 0).toLocaleString('id-ID')}</td>
                                        <td style={{ padding: '12px 0', textAlign: 'right', width: '40px' }}>
                                            {servis.status_servis !== 'Selesai' && (
                                                <button onClick={() => confirmDelete('jasa', dj)} style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {detailsJasa.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Belum ada jasa ditambahkan</td></tr>}
                            </tbody>
                        </table>
                        <div style={{ marginTop: '16px', textAlign: 'right' }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Subtotal Jasa</p>
                            <p style={{ fontSize: '18px', fontWeight: '800' }}>Rp {(totalJasa || 0).toLocaleString('id-ID')}</p>
                        </div>
                    </div>

                    {/* Sparepart Section */}
                    <div className="glass-card" style={{ padding: '24px' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><Package size={18} color="var(--secondary)" /> Sparepart</h3>
                            {servis.status_servis !== 'Selesai' && (
                                <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => setModalSparepart(true)}>
                                    <Plus size={14} /> Item
                                </button>
                            )}
                        </div>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <tbody>
                                {detailsSparepart.map(ds => (
                                    <tr key={ds.id_detail_sparepart} style={{ borderBottom: '1px solid var(--card-border)' }}>
                                        <td style={{ padding: '12px 0' }}>
                                            <div style={{ fontSize: '15px' }}>{ds.nama_sparepart}</div>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                                {ds.jumlah} pcs x Rp {(ds.unit_harga || 0).toLocaleString('id-ID')}
                                            </div>
                                        </td>
                                        <td style={{ padding: '12px 0', textAlign: 'right', fontWeight: '700' }}>Rp {(ds.subtotal || 0).toLocaleString('id-ID')}</td>
                                        <td style={{ padding: '12px 0', textAlign: 'right', width: '40px' }}>
                                            {servis.status_servis !== 'Selesai' && (
                                                <button onClick={() => confirmDelete('sparepart', ds)} style={{ background: 'none', border: 'none', color: 'var(--error)', cursor: 'pointer' }}><Trash2 size={16} /></button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                                {detailsSparepart.length === 0 && <tr><td colSpan="3" style={{ textAlign: 'center', padding: '20px', color: 'var(--text-muted)' }}>Belum ada sparepart ditambahkan</td></tr>}
                            </tbody>
                        </table>
                        <div style={{ marginTop: '16px', textAlign: 'right' }}>
                            <p style={{ color: 'var(--text-muted)', fontSize: '12px' }}>Subtotal Sparepart</p>
                            <p style={{ fontSize: '18px', fontWeight: '800' }}>Rp {(totalSparepart || 0).toLocaleString('id-ID')}</p>
                        </div>
                    </div>
                </div>

                {/* Billing / Invoice Summary Card */}
                <div style={{ position: 'sticky', top: '24px', height: 'fit-content' }}>
                    <div className="glass-card" style={{ padding: '30px' }}>
                        <h3 style={{ marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '10px' }}><CreditCard size={20} color="var(--primary)" /> Billing</h3>

                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Jasa</span>
                            <span>Rp {(totalJasa || 0).toLocaleString('id-ID')}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
                            <span style={{ color: 'var(--text-muted)' }}>Sparepart</span>
                            <span>Rp {(totalSparepart || 0).toLocaleString('id-ID')}</span>
                        </div>
                        <div style={{ borderTop: '2px dashed var(--card-border)', paddingTop: '20px', marginBottom: '32px' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontWeight: 'bold' }}>TOTAL</span>
                                <span style={{ fontSize: '24px', fontWeight: '900', color: 'var(--primary)' }}>Rp {(granTotal || 0).toLocaleString('id-ID')}</span>
                            </div>
                        </div>

                        {servis.status_servis === 'Proses' ? (
                            <>
                                {pembayaranInfo ? (
                                    <div style={{ marginBottom: '20px', padding: '16px', borderRadius: '12px', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--card-border)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                            <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Status Pembayaran:</span>
                                            <span style={{
                                                fontSize: '11px', fontWeight: 'bold', padding: '4px 8px', borderRadius: '6px',
                                                background: pembayaranInfo.status_pembayaran === 'Terkonfirmasi' ? 'rgba(34,197,94,0.1)' : 'rgba(249,115,22,0.1)',
                                                color: pembayaranInfo.status_pembayaran === 'Terkonfirmasi' ? 'var(--success)' : 'var(--accent)'
                                            }}>
                                                {pembayaranInfo.status_pembayaran?.toUpperCase() || 'PENDING'}
                                            </span>
                                        </div>
                                        <div style={{ fontWeight: '600', marginBottom: '12px', fontSize: '14px' }}>{pembayaranInfo.metode_pembayaran}</div>
                                        {pembayaranInfo.bukti_pembayaran && (
                                            <a href={pembayaranInfo.bukti_pembayaran} target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ display: 'block', textAlign: 'center', padding: '10px', fontSize: '13px', marginBottom: '10px' }}>
                                                Lihat Bukti Transfer
                                            </a>
                                        )}
                                    </div>
                                ) : (
                                    userRole === 'pelanggan' && (
                                        <button className="btn-primary" style={{ width: '100%', marginBottom: '12px' }} onClick={() => { setFormBayar({ ...formBayar, total_bayar: granTotal }); setModalBayar(true); }}>
                                            Kirim Bukti Bayar
                                        </button>
                                    )
                                )}

                                {userRole === 'admin' && (
                                    <button
                                        className="btn-primary"
                                        style={{ width: '100%', height: '56px', fontSize: '16px', fontWeight: 'bold', background: (pembayaranInfo && pembayaranInfo.status_pembayaran === 'Pending') ? 'var(--success)' : 'var(--primary)', borderColor: (pembayaranInfo && pembayaranInfo.status_pembayaran === 'Pending') ? 'var(--success)' : 'var(--primary)' }}
                                        onClick={() => {
                                            if (!pembayaranInfo) {
                                                setFormBayar({ ...formBayar, total_bayar: granTotal });
                                                setModalBayar(true);
                                            } else {
                                                finalizePayment(pembayaranInfo.bukti_pembayaran);
                                            }
                                        }}
                                    >
                                        {pembayaranInfo ? 'Konfirmasi Pembayaran' : 'Selesaikan & Bayar'}
                                    </button>
                                )}
                            </>
                        ) : (
                            <div style={{
                                padding: '20px', borderRadius: '12px', background: 'rgba(34,197,94,0.1)',
                                border: '1px solid var(--success)', color: 'var(--success)',
                                textAlign: 'center', fontWeight: 'bold'
                            }}>
                                <Settings size={18} style={{ marginBottom: '8px' }} />
                                SERVIS SELESAI
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modal Jasa */}
            {modalJasa && mounted && createPortal(
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 999999, padding: '20px', backdropFilter: 'blur(5px)'
                }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '30px' }}>
                        <h2 style={{ marginBottom: '20px' }}>Tambah Jasa</h2>
                        <form onSubmit={handleAddJasa}>
                            <CustomSelect
                                placeholder="Pilih Jasa Servis"
                                options={availableJasa.map(j => ({ value: j.id_jasa, label: `${j.nama_jasa} (Rp ${(j.harga || 0).toLocaleString('id-ID')})` }))}
                                value={formJasa.id_jasa}
                                onChange={(e) => {
                                    const selected = availableJasa.find(j => j.id_jasa === parseInt(e.target.value));
                                    setFormJasa({ id_jasa: e.target.value, subtotal: selected?.harga || 0 });
                                }}
                            />
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalJasa(false)}>Batal</button>
                                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Simpan</button>
                            </div>
                        </form>
                    </motion.div>
                </div>,
                document.body
            )}

            {/* Modal Sparepart */}
            {modalSparepart && mounted && createPortal(
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 999999, padding: '20px', backdropFilter: 'blur(5px)'
                }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '30px' }}>
                        <h2 style={{ marginBottom: '20px' }}>Tambah Sparepart</h2>
                        <form onSubmit={handleAddSparepart}>
                            <CustomSelect
                                placeholder="Pilih Sparepart"
                                options={availableSparepart.map(s => ({
                                    value: s.id_sparepart,
                                    label: `${s.nama_sparepart} (${s.stok} tersedia)`,
                                    disabled: s.stok <= 0
                                }))}
                                value={formSparepart.id_sparepart}
                                onChange={(e) => {
                                    const selected = availableSparepart.find(s => s.id_sparepart === parseInt(e.target.value));
                                    setFormSparepart({ ...formSparepart, id_sparepart: e.target.value, subtotal: (selected?.harga || 0) * formSparepart.jumlah });
                                }}
                            />
                            <input
                                type="number" className="input-field" placeholder="Jumlah" min="1" required style={{ marginBottom: '20px' }}
                                value={formSparepart.jumlah}
                                onChange={(e) => {
                                    const selected = availableSparepart.find(s => s.id_sparepart === parseInt(formSparepart.id_sparepart));
                                    setFormSparepart({ ...formSparepart, jumlah: e.target.value, subtotal: (selected?.harga || 0) * e.target.value });
                                }}
                            />
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalSparepart(false)}>Batal</button>
                                <button type="submit" className="btn-primary" style={{ flex: 1 }}>Simpan</button>
                            </div>
                        </form>
                    </motion.div>
                </div>,
                document.body
            )}

            {/* Modal Bayar */}
            {modalBayar && mounted && createPortal(
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 999999, padding: '20px', backdropFilter: 'blur(5px)'
                }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '400px', padding: '30px' }}>
                        <h2 style={{ marginBottom: '20px' }}>Konfirmasi Pembayaran</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Tentukan metode pembayaran untuk total tagihan <b>Rp {(granTotal || 0).toLocaleString('id-ID')}</b></p>
                        <form onSubmit={handlePayment}>
                            <CustomSelect
                                label="Metode Pembayaran"
                                options={['Cash', 'Transfer BCA', 'Transfer BNI', 'Transfer BRI', 'Transfer Mandiri', 'Transfer BSI']}
                                value={formBayar.metode_pembayaran}
                                onChange={(e) => setFormBayar({ ...formBayar, metode_pembayaran: e.target.value })}
                            />
                            <input
                                type="date" className="input-field" required style={{ marginBottom: '16px' }}
                                value={formBayar.tanggal_bayar}
                                onChange={(e) => setFormBayar({ ...formBayar, tanggal_bayar: e.target.value })}
                            />

                            {formBayar.metode_pembayaran.startsWith('Transfer') && (
                                <div style={{ marginBottom: '24px' }}>
                                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-muted)', fontSize: '13px' }}>Unggah Bukti Transfer</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        required
                                        onChange={(e) => setBuktiFile(e.target.files[0])}
                                        style={{
                                            width: '100%',
                                            padding: '10px',
                                            background: 'rgba(255,255,255,0.03)',
                                            border: '1px dashed var(--card-border)',
                                            borderRadius: '10px',
                                            color: 'white',
                                            fontSize: '13px'
                                        }}
                                    />
                                </div>
                            )}
                            <div style={{ display: 'flex', gap: '12px' }}>
                                <button type="button" className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalBayar(false)} disabled={uploading}>Batal</button>
                                <button type="submit" className="btn-primary" style={{ flex: 1 }} disabled={uploading}>
                                    {uploading ? 'Memproses...' : 'Proses Bayar'}
                                </button>
                            </div>
                        </form>
                    </motion.div>
                </div>,
                document.body
            )}

            {/* Modal Delete Confirmation */}
            {modalDelete.show && mounted && createPortal(
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 9999999, padding: '20px', backdropFilter: 'blur(5px)'
                }}>
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="glass-card" style={{ width: '100%', maxWidth: '350px', padding: '30px', textAlign: 'center' }}>
                        <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}>
                            <Trash2 size={30} color="var(--error)" />
                        </div>
                        <h3 style={{ marginBottom: '10px' }}>Hapus Item?</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '14px' }}>
                            Apakah anda yakin ingin menghapus item ini dari daftar servis?
                        </p>
                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button className="btn-secondary" style={{ flex: 1 }} onClick={() => setModalDelete({ show: false, type: '', data: null })}>Batal</button>
                            <button className="btn-primary" style={{ flex: 1, background: 'var(--error)', borderColor: 'var(--error)' }} onClick={executeDelete}>Hapus</button>
                        </div>
                    </motion.div>
                </div>,
                document.body
            )}
        </div>
    );
}
