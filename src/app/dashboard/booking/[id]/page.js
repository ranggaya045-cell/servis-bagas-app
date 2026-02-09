"use client";
import React, { useState, useEffect } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
    MapPin, ChevronRight, Home, Plus, Phone,
    ArrowLeft, Check, Bike, User, Mail, X, CheckCircle, XCircle, Wrench, ChevronDown, Calendar, ClipboardCheck, ArrowRight, ExternalLink
} from 'lucide-react';
import Link from 'next/link';

export default function BookingPage() {
    const { id } = useParams();
    const searchParams = useSearchParams();
    const type = searchParams.get('type'); // 'now' or 'future'
    const router = useRouter();

    const [currentStep, setCurrentStep] = useState(1); // 1: Vehicle & Profile, 2: Services, 3: Confirmation, 4: Success
    const [bengkel, setBengkel] = useState(null);
    const [motors, setMotors] = useState([]);
    const [customer, setCustomer] = useState({
        id_pelanggan: null,
        nama: '',
        email: '',
        telepon: ''
    });
    const [selectedMotor, setSelectedMotor] = useState("");
    const [loading, setLoading] = useState(true);
    const [isAddMotorOpen, setIsAddMotorOpen] = useState(false);
    const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
    const [submitting, setSubmitting] = useState(false);

    // List of common motors in Indonesia
    const motorModels = {
        "Honda": ["Vario 160", "Vario 150", "Vario 125", "PCX 160", "PCX 150", "ADV 160", "Beat", "Scoopy", "Genio", "CBR150R", "CBR250RR", "CRF150L", "Supra X 125", "Revo"],
        "Yamaha": ["NMAX 155", "Aerox 155", "Lexi 155", "Fazzio", "Filano", "XMAX", "Gear 125", "FreeGo", "Mio M3", "R15", "R25", "WR155R", "Vixion", "XSR 155"],
        "Suzuki": ["Nex II", "Address", "Avenis", "Burgman Street 125 EX", "Satria F150", "GSX-R150", "GSX-S150", "V-Strom 250SX"],
        "Kawasaki": ["Ninja 250", "Ninja ZX-25R", "W175", "KLX 150", "KLX 230", "D-Tracker"]
    };

    // Form Motor state
    const [motorFormData, setMotorFormData] = useState({
        merk_motor: '',
        tipe_motor: '',
        tahun: '',
        no_polisi: '',
        kilometer: '',
        masa_berlaku_stnk: ''
    });

    const [modelSearch, setModelSearch] = useState("");
    const [showModelDropdown, setShowModelDropdown] = useState(false);

    // List of available services
    const availableServices = [
        "Ganti Oli", "Service Mesin", "Ganti Aki", "Other",
        "Home Service", "Accessories", "Spesialis Lampu", "Velg", "Ban"
    ];
    const [selectedServices, setSelectedServices] = useState([]);
    const [serviceType, setServiceType] = useState("Service Umum");

    useEffect(() => {
        const savedUser = localStorage.getItem('admin');
        if (savedUser) {
            const user = JSON.parse(savedUser);
            syncProfile(user);
        }
    }, [id]);

    const syncProfile = async (user) => {
        try {
            let id_pel = user.id_pelanggan;

            // If ID is missing, try to find by name
            if (!id_pel) {
                const resP = await fetch('/api/pelanggan');
                const allP = await resP.json();
                const found = allP.find(p => p.nama_pelanggan?.toLowerCase() === user.nama?.toLowerCase());

                if (found) {
                    id_pel = found.id_pelanggan;
                } else {
                    // If still not found, auto-create profile
                    const createRes = await fetch('/api/pelanggan', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                            nama_pelanggan: user.nama,
                            email: user.email || '-',
                            no_hp: user.no_hp || '-',
                            alamat: '-'
                        })
                    });
                    if (createRes.ok) {
                        const newP = await createRes.json();
                        id_pel = newP.id;
                    }
                }
            }

            if (id_pel) {
                setCustomer({
                    id_pelanggan: id_pel,
                    nama: user.nama || '',
                    email: user.email || '',
                    telepon: user.no_hp || ''
                });

                // Update localStorage with the discovered ID to avoid future syncs
                const updatedUser = { ...user, id_pelanggan: id_pel };
                localStorage.setItem('admin', JSON.stringify(updatedUser));

                fetchData(id_pel);
            } else {
                setLoading(false);
            }
        } catch (err) {
            console.error("Profile Sync Error:", err);
            setLoading(false);
        }
    };

    const fetchData = async (id_pel) => {
        try {
            const resB = await fetch('/api/bengkel');
            const dataB = await resB.json();
            const foundB = dataB.find(b => b.id_bengkel === parseInt(id));
            setBengkel(foundB);

            if (id_pel) {
                const resM = await fetch(`/api/motor?id_pelanggan=${id_pel}`);
                const dataM = await resM.json();
                setMotors(dataM);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleSaveMotor = async (e) => {
        e.preventDefault();
        if (!customer.id_pelanggan) {
            setToast({ show: true, message: 'ID Pelanggan tidak ditemukan. Silakan login ulang.', type: 'error' });
            return;
        }

        setSubmitting(true);
        try {
            const body = {
                ...motorFormData,
                id_pelanggan: customer.id_pelanggan
            };
            const res = await fetch('/api/motor', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const result = await res.json();

            if (res.ok) {
                setToast({ show: true, message: 'Motor berhasil ditambahkan!', type: 'success' });
                setIsAddMotorOpen(false);
                setMotorFormData({
                    merk_motor: '', tipe_motor: '', tahun: '',
                    no_polisi: '', kilometer: '', masa_berlaku_stnk: ''
                });

                // Fetch latest data and auto-select the new motor
                await fetchData(customer.id_pelanggan);
                setSelectedMotor(result.id);

                setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
            } else {
                throw new Error(result.error || "Gagal menyimpan data motor");
            }
        } catch (err) {
            console.error("Save Motor Error:", err);
            setToast({ show: true, message: err.message, type: 'error' });
            setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000);
        } finally {
            setSubmitting(false);
        }
    };

    const handleProsesBooking = async () => {
        setSubmitting(true);
        try {
            const res = await fetch('/api/servis', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_motor: selectedMotor,
                    tanggal_servis: new Date().toISOString().split('T')[0],
                    keluhan: `Layanan: ${selectedServices.join(', ')}. Tipe: ${serviceType}`,
                    status_servis: 'Proses'
                })
            });

            if (res.ok) {
                setToast({ show: true, message: 'Booking berhasil diproses!', type: 'success' });
                setCurrentStep(4); // Move to Success Page
                window.scrollTo({ top: 0, behavior: 'smooth' });
                setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
            } else {
                const errData = await res.json();
                throw new Error(errData.error || "Gagal memproses booking");
            }
        } catch (err) {
            setToast({ show: true, message: err.message, type: 'error' });
            setTimeout(() => setToast({ show: false, message: '', type: 'error' }), 3000);
        } finally {
            setSubmitting(false);
        }
    }

    const getSelectedMotorData = () => {
        return motors.find(m => m.id_motor.toString() === selectedMotor.toString());
    };

    if (loading) return <div style={{ padding: '100px', textAlign: 'center', color: 'var(--text-muted)' }}>Memuat halaman booking...</div>;

    const inputStyle = {
        width: '100%',
        padding: '16px',
        borderRadius: '12px',
        border: '1px solid var(--card-border)',
        background: 'rgba(255,255,255,0.03)',
        color: 'white',
        fontSize: '15px',
        outline: 'none',
        transition: 'all 0.3s'
    };

    const modalInputStyle = {
        ...inputStyle,
        background: 'rgba(15, 23, 42, 0.4)',
        padding: '12px 16px',
        fontSize: '14px'
    };

    const labelStyle = {
        fontSize: '14px',
        fontWeight: '600',
        color: 'var(--text-muted)',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        marginBottom: '10px'
    };

    return (
        <div style={{ minHeight: '100vh', padding: '0 0 100px 0' }}>
            <div style={{ maxWidth: '1200px', margin: '0 auto' }}>

                {/* Header Section */}
                {currentStep < 4 && (
                    <div style={{ marginBottom: '40px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '20px' }}>
                            <Link href="/dashboard" style={{ color: 'inherit', textDecoration: 'none' }}>Dashboard</Link>
                            <ChevronRight size={14} />
                            <Link href={`/dashboard/bengkel/${id}`} style={{ color: 'inherit', textDecoration: 'none' }}>Detail Bengkel</Link>
                            <ChevronRight size={14} />
                            <span style={{ color: 'var(--primary)' }}>Booking Servis</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
                            <h1 style={{ fontSize: '32px', fontWeight: '800', color: 'white' }}>
                                {currentStep === 1 ? 'Data Kendaraan' : currentStep === 2 ? 'Pilih Service' : 'Konfirmasi Pesanan'}
                            </h1>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {[1, 2, 3].map((s) => (
                                    <div key={s} style={{
                                        width: '30px', height: '4px', borderRadius: '2px',
                                        background: s <= currentStep ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                                        transition: 'all 0.3s'
                                    }} />
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                <div style={{ display: currentStep === 4 ? 'block' : 'grid', gridTemplateColumns: '1.8fr 1fr', gap: '40px' }}>

                    {/* Left Column: Forms */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>

                        <AnimatePresence mode="wait">
                            {currentStep === 1 ? (
                                <motion.div
                                    key="step1"
                                    initial={{ opacity: 0, x: -20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}
                                >
                                    {/* Data Kendaraan */}
                                    <section className="glass-card" style={{ padding: '30px' }}>
                                        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <Bike size={24} color="var(--primary)" /> Pilih Motor
                                        </h2>

                                        <div style={{ marginBottom: '20px' }}>
                                            <label style={labelStyle}>Pilih Motor Anda</label>
                                            <div style={{ position: 'relative' }}>
                                                <select
                                                    value={selectedMotor}
                                                    onChange={(e) => setSelectedMotor(e.target.value)}
                                                    style={inputStyle}
                                                >
                                                    <option value="" disabled style={{ background: '#1e293b' }}>Pilih motor yang terdaftar...</option>
                                                    {motors.length > 0 ? motors.map(m => (
                                                        <option key={m.id_motor} value={m.id_motor} style={{ background: '#1e293b' }}>
                                                            {m.merk_motor} {m.tipe_motor} - {m.no_polisi}
                                                        </option>
                                                    )) : (
                                                        <option value="" disabled style={{ background: '#1e293b' }}>Belum ada motor terdaftar</option>
                                                    )}
                                                </select>
                                                <ChevronDown size={18} style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '20px' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#f87171', fontSize: '12px', border: '1px dashed rgba(248,113,113,0.3)', padding: '10px', borderRadius: '8px', flex: 1 }}>
                                                * Note : Silahkan klik tombol tambah, jika anda belum memiliki data kendaraan
                                            </div>
                                            <button
                                                onClick={() => setIsAddMotorOpen(true)}
                                                style={{
                                                    padding: '12px 20px', borderRadius: '10px', border: '1px solid var(--primary)',
                                                    background: 'transparent', color: 'var(--primary)', fontSize: '14px', fontWeight: '700', cursor: 'pointer'
                                                }}
                                            >
                                                tambah data motor
                                            </button>
                                        </div>
                                    </section>

                                    {/* Data Pemesan */}
                                    <section className="glass-card" style={{ padding: '30px' }}>
                                        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <User size={24} color="var(--primary)" /> Data Pemesan
                                        </h2>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                            <div>
                                                <label style={labelStyle}><User size={14} /> Nama Lengkap</label>
                                                <input
                                                    type="text"
                                                    value={customer.nama}
                                                    onChange={(e) => setCustomer({ ...customer, nama: e.target.value })}
                                                    style={inputStyle}
                                                    placeholder="Masukkan nama lengkap"
                                                />
                                            </div>
                                            <div>
                                                <label style={labelStyle}><Mail size={14} /> Email</label>
                                                <input
                                                    type="email"
                                                    value={customer.email}
                                                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                                                    style={inputStyle}
                                                    placeholder="Masukkan email"
                                                />
                                            </div>
                                        </div>

                                        <div style={{ width: '100%' }}>
                                            <label style={labelStyle}><Phone size={14} /> Nomor WhatsApp</label>
                                            <input
                                                type="text"
                                                value={customer.telepon}
                                                onChange={(e) => setCustomer({ ...customer, telepon: e.target.value })}
                                                style={inputStyle}
                                                placeholder="Contoh: 08123456789"
                                            />
                                        </div>
                                    </section>
                                </motion.div>
                            ) : currentStep === 2 ? (
                                <motion.div
                                    key="step2"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}
                                >
                                    {/* Pilih Service */}
                                    <section className="glass-card" style={{ padding: '30px' }}>
                                        <h2 style={{ fontSize: '20px', fontWeight: '700', marginBottom: '25px', display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <Wrench size={24} color="var(--primary)" /> Pilih Service
                                        </h2>

                                        <div style={{ marginBottom: '25px' }}>
                                            <label style={labelStyle}>Pilih Jenis Service</label>
                                            <div style={{ position: 'relative' }}>
                                                <select
                                                    value={serviceType}
                                                    onChange={(e) => setServiceType(e.target.value)}
                                                    style={inputStyle}
                                                >
                                                    <option style={{ background: '#1e293b' }}>Service Umum</option>
                                                    <option style={{ background: '#1e293b' }}>Service Berat</option>
                                                    <option style={{ background: '#1e293b' }}>Klaim Garansi</option>
                                                </select>
                                                <ChevronDown size={18} style={{ position: 'absolute', right: '15px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)', pointerEvents: 'none' }} />
                                            </div>
                                        </div>

                                        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '15px', color: 'white' }}>Service</h3>
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                            {availableServices.map((service) => {
                                                const isSelected = selectedServices.includes(service);
                                                return (
                                                    <div
                                                        key={service}
                                                        onClick={() => {
                                                            if (isSelected) {
                                                                setSelectedServices(selectedServices.filter(s => s !== service));
                                                            } else {
                                                                setSelectedServices([...selectedServices, service]);
                                                            }
                                                        }}
                                                        style={{
                                                            padding: '16px 20px',
                                                            borderRadius: '12px',
                                                            border: `1px solid ${isSelected ? 'rgba(242, 63, 63, 0.4)' : 'var(--card-border)'}`,
                                                            background: isSelected ? 'rgba(242, 63, 63, 0.05)' : 'rgba(255,255,255,0.02)',
                                                            cursor: 'pointer',
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            gap: '15px',
                                                            transition: 'all 0.2s ease',
                                                        }}
                                                    >
                                                        <div style={{
                                                            width: '24px',
                                                            height: '24px',
                                                            borderRadius: '50%',
                                                            border: `2px solid ${isSelected ? 'var(--primary)' : 'var(--card-border)'}`,
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            justifyContent: 'center',
                                                            background: isSelected ? 'rgba(242, 63, 63, 0.1)' : 'transparent'
                                                        }}>
                                                            {isSelected && <div style={{ width: '12px', height: '12px', borderRadius: '50%', background: 'var(--primary)' }} />}
                                                        </div>
                                                        <span style={{
                                                            fontSize: '15px',
                                                            fontWeight: isSelected ? '700' : '500',
                                                            color: isSelected ? 'white' : 'var(--text-muted)'
                                                        }}>
                                                            {service}
                                                        </span>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </section>
                                </motion.div>
                            ) : currentStep === 3 ? (
                                <motion.div
                                    key="step3"
                                    initial={{ opacity: 0, scale: 0.98 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}
                                >
                                    {/* Final Confirmation Page */}
                                    <section className="glass-card" style={{ padding: '40px' }}>
                                        <div style={{ textAlign: 'center', marginBottom: '40px' }}>
                                            <div style={{
                                                width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(242, 63, 63, 0.1)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px',
                                                border: '2px solid var(--primary)'
                                            }}>
                                                <ClipboardCheck size={40} color="var(--primary)" />
                                            </div>
                                            <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'white', marginBottom: '8px' }}>Ringkasan Booking</h2>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Mohon periksa kembali detail pesanan Anda sebelum memproses.</p>
                                        </div>

                                        <div style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
                                            {/* Kendaraan Box */}
                                            <div style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                                                <h4 style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px' }}>Informasi Kendaraan</h4>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                                    <div style={{ width: '50px', height: '50px', borderRadius: '12px', background: 'rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                        <Bike size={24} color="white" />
                                                    </div>
                                                    <div>
                                                        <div style={{ color: 'white', fontWeight: '700', fontSize: '16px' }}>{getSelectedMotorData()?.merk_motor} {getSelectedMotorData()?.tipe_motor}</div>
                                                        <div style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Nomor Plat: <span style={{ color: 'white' }}>{getSelectedMotorData()?.no_polisi}</span></div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Layanan Box */}
                                            <div style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                                                <h4 style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px' }}>Layanan & Tipe</h4>
                                                <div style={{ marginBottom: '15px' }}>
                                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '5px' }}>Jenis Service:</div>
                                                    <div style={{ color: 'white', fontWeight: '700' }}>{serviceType}</div>
                                                </div>
                                                <div>
                                                    <div style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '10px' }}>Layanan Terpilih:</div>
                                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                                                        {selectedServices.map(s => (
                                                            <div key={s} style={{
                                                                padding: '6px 12px', background: 'rgba(242, 63, 63, 0.1)', color: 'var(--primary)',
                                                                borderRadius: '8px', fontSize: '12px', fontWeight: '700', border: '1px solid rgba(242, 63, 63, 0.2)'
                                                            }}>
                                                                {s}
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Pemesan Box */}
                                            <div style={{ padding: '20px', background: 'rgba(255,255,255,0.02)', borderRadius: '16px', border: '1px solid var(--card-border)' }}>
                                                <h4 style={{ fontSize: '12px', color: 'var(--primary)', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '15px' }}>Informasi Pemesan</h4>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Nama:</span>
                                                        <span style={{ color: 'white', fontWeight: '600', fontSize: '13px' }}>{customer.nama}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>WhatsApp:</span>
                                                        <span style={{ color: 'white', fontWeight: '600', fontSize: '13px' }}>{customer.telepon}</span>
                                                    </div>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                        <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Email:</span>
                                                        <span style={{ color: 'white', fontWeight: '600', fontSize: '13px' }}>{customer.email}</span>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </section>
                                </motion.div>
                            ) : (
                                <motion.div
                                    key="step4"
                                    initial={{ opacity: 0, y: 30 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    style={{ maxWidth: '800px', margin: '0 auto' }}
                                >
                                    {/* Final Success Page (Mockup Style) */}
                                    <div className="glass-card" style={{ overflow: 'hidden', padding: 0 }}>
                                        {/* Colored Header (Matching Image Mockup) */}
                                        <div style={{ background: 'linear-gradient(90deg, #f23f3f, #c71d1d)', height: '100px', width: '100%', position: 'relative' }}>
                                            <div style={{ position: 'absolute', top: '100%', left: '50%', transform: 'translate(-50%, -50%)', background: 'white', padding: '5px', borderRadius: '50%' }}>
                                                <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: '#22c55e', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <CheckCircle size={50} color="white" />
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ padding: '60px 40px 40px', textAlign: 'center' }}>
                                            <h2 style={{ fontSize: '24px', fontWeight: '800', color: 'white', marginBottom: '10px', marginTop: '10px' }}>{serviceType}</h2>

                                            <div style={{ maxWidth: '600px', margin: '0 auto' }}>
                                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px', marginBottom: '40px' }}>
                                                    <div style={{ padding: '20px', background: 'rgba(255,255,255,0.03)', borderRadius: '20px', border: '1px solid var(--card-border)', width: '100%' }}>
                                                        <h3 style={{ fontSize: '22px', fontWeight: '800', color: 'var(--primary)', marginBottom: '8px' }}>{bengkel?.nama_bengkel}</h3>
                                                        <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.6' }}>{bengkel?.alamat}, {bengkel?.kota}</p>
                                                    </div>

                                                    <div style={{ textAlign: 'left', width: '100%', padding: '0 20px' }}>
                                                        <p style={{ color: 'white', fontSize: '15px', fontWeight: '600', marginBottom: '12px' }}>Silahkan tunjukkan halaman ini kepada pihak bengkel.</p>
                                                        <p style={{ color: 'var(--text-muted)', fontSize: '13px' }}>Untuk informasi lebih lanjut (jasa bengkel atau home service), silahkan hubungi :</p>
                                                    </div>

                                                    <div style={{ display: 'flex', gap: '15px', width: '100%', padding: '0 20px' }}>
                                                        <button
                                                            onClick={() => window.open(`https://wa.me/${bengkel?.no_telp?.replace(/\D/g, '')}`, '_blank')}
                                                            style={{
                                                                flex: 1, padding: '16px', background: 'var(--primary)', color: 'white',
                                                                border: 'none', borderRadius: '12px', fontWeight: '800', fontSize: '15px',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                                                cursor: 'pointer'
                                                            }}
                                                        >
                                                            <Phone size={18} /> Hubungi bengkel
                                                        </button>
                                                        <Link
                                                            href="/dashboard/servis"
                                                            style={{
                                                                flex: 1, padding: '16px', background: 'rgba(255,255,255,0.05)', color: 'white',
                                                                border: '1px solid var(--card-border)', borderRadius: '12px', fontWeight: '700', fontSize: '15px',
                                                                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px',
                                                                textDecoration: 'none'
                                                            }}
                                                        >
                                                            <ClipboardCheck size={18} /> Lihat Riwayat
                                                        </Link>
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ borderTop: '1px solid var(--card-border)', paddingTop: '30px', marginTop: '20px' }}>
                                                <Link href="/dashboard" style={{ color: 'var(--primary)', fontSize: '14px', fontWeight: '700', textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                                                    <Home size={16} /> Kembali ke Beranda
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    <div style={{ marginTop: '30px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '12px' }}>
                                        Booking Servis Online, Tanpa Ribet
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>

                    {/* Right Column: Workshop Card */}
                    {currentStep < 4 && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.2 }}
                        >
                            {bengkel && (
                                <div className="glass-card" style={{ padding: '0', overflow: 'hidden', position: 'sticky', top: '20px' }}>
                                    <div style={{ height: '180px', position: 'relative' }}>
                                        <img src={bengkel.gambar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent, rgba(15,23,42,0.9))' }} />
                                        <div style={{ position: 'absolute', bottom: '20px', left: '20px' }}>
                                            <div style={{
                                                padding: '4px 12px', background: 'var(--primary)', color: '#0f172a',
                                                borderRadius: '6px', fontSize: '10px', fontWeight: '900', marginBottom: '8px',
                                                display: 'inline-block'
                                            }}>
                                                {bengkel.merk.toUpperCase()} OFFICIAL
                                            </div>
                                            <h3 style={{ margin: 0, fontSize: '20px', color: 'white', fontWeight: '700' }}>{bengkel.nama_bengkel}</h3>
                                        </div>
                                    </div>

                                    <div style={{ padding: '25px' }}>
                                        <div style={{ display: 'flex', gap: '10px', color: 'var(--text-muted)', fontSize: '13px', marginBottom: '20px', lineHeight: '1.5' }}>
                                            <MapPin size={18} style={{ flexShrink: 0, color: 'var(--primary)' }} />
                                            {bengkel.alamat}, {bengkel.kota}
                                        </div>

                                        <div style={{ padding: '15px', background: 'rgba(255,255,255,0.02)', borderRadius: '12px', border: '1px solid var(--card-border)', marginBottom: '25px' }}>
                                            <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '4px' }}>Waktu Kedatangan</div>
                                            <div style={{ color: 'white', fontWeight: '700', fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                <Calendar size={16} color="var(--primary)" />
                                                {type === 'now' ? 'Sekarang / Hari Ini' : 'Dua Hari Kedepan'}
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => window.open(`https://wa.me/${bengkel?.no_telp?.replace(/\D/g, '')}`, '_blank')}
                                            style={{
                                                width: '100%', padding: '14px', borderRadius: '12px', border: '1px solid var(--primary)',
                                                color: 'var(--primary)', fontWeight: '700', fontSize: '14px', background: 'transparent',
                                                cursor: 'pointer', transition: 'all 0.3s'
                                            }}
                                        >
                                            Hubungi
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                </div>
            </div>

            {/* Action Bar */}
            {currentStep < 4 && (
                <div style={{
                    marginTop: '40px',
                    background: 'rgba(30, 41, 59, 0.5)',
                    backdropFilter: 'blur(20px)',
                    border: '1px solid var(--card-border)',
                    borderRadius: '20px',
                    padding: '16px 30px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    position: 'sticky',
                    bottom: '20px',
                    zIndex: 100,
                    boxShadow: '0 -10px 30px rgba(0,0,0,0.3)'
                }}>
                    <button
                        onClick={() => {
                            if (currentStep === 1) router.push(`/dashboard/bengkel/${id}`);
                            else setCurrentStep(currentStep - 1);
                        }}
                        style={{
                            background: 'none', border: 'none', color: 'white', fontWeight: '600', fontSize: '14px',
                            display: 'flex', alignItems: 'center', gap: '8px', opacity: 0.8, cursor: 'pointer'
                        }}
                    >
                        <ArrowLeft size={16} /> Sebelumnya
                    </button>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        {currentStep === 1 && !selectedMotor && (
                            <span style={{ fontSize: '12px', color: '#f87171', fontWeight: '500' }}>
                                Silahkan pilih motor dahulu
                            </span>
                        )}
                        {currentStep === 2 && selectedServices.length === 0 && (
                            <span style={{ fontSize: '12px', color: '#f87171', fontWeight: '500' }}>
                                Pilih minimal satu layanan
                            </span>
                        )}
                        <button
                            onClick={() => {
                                if (currentStep < 3) {
                                    if (currentStep === 1 && !selectedMotor) return;
                                    if (currentStep === 2 && selectedServices.length === 0) return;
                                    setCurrentStep(currentStep + 1);
                                } else {
                                    handleProsesBooking();
                                }
                            }}
                            disabled={submitting || (currentStep === 1 && !selectedMotor) || (currentStep === 2 && selectedServices.length === 0)}
                            style={{
                                padding: '10px 50px',
                                background: (submitting || (currentStep === 1 && !selectedMotor) || (currentStep === 2 && selectedServices.length === 0)) ? 'rgba(255,255,255,0.05)' : 'rgba(242, 63, 63, 0.4)',
                                color: (submitting || (currentStep === 1 && !selectedMotor) || (currentStep === 2 && selectedServices.length === 0)) ? 'rgba(255,255,255,0.2)' : 'white',
                                borderRadius: '10px', border: '2px solid rgba(242, 63, 63, 0.8)', fontWeight: '700',
                                fontSize: '15px', cursor: 'pointer',
                                transition: 'all 0.3s'
                            }}
                        >
                            {submitting ? 'Memproses...' : (currentStep === 3 ? 'KONFIRMASI SEKARANG' : 'lanjut')}
                        </button>
                    </div>
                </div>
            )}

            {/* Add Motor Modal */}
            <AnimatePresence>
                {isAddMotorOpen && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                        padding: '20px', backdropFilter: 'blur(10px)'
                    }}>
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="glass-card"
                            style={{
                                width: '100%', maxWidth: '600px', padding: '40px', position: 'relative'
                            }}
                        >
                            <button
                                onClick={() => setIsAddMotorOpen(false)}
                                style={{ position: 'absolute', top: '25px', right: '25px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                            >
                                <X size={24} />
                            </button>

                            <h2 style={{ fontSize: '24px', fontWeight: '800', textAlign: 'center', marginBottom: '35px', color: 'white' }}>
                                Tambah data kendaraan
                            </h2>

                            <form onSubmit={handleSaveMotor}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    <div>
                                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 'bold' }}>Merk Motor</label>
                                        <select
                                            required
                                            value={motorFormData.merk_motor}
                                            onChange={(e) => setMotorFormData({ ...motorFormData, merk_motor: e.target.value })}
                                            style={modalInputStyle}
                                        >
                                            <option value="" disabled style={{ background: '#1e293b' }}>Pilih merek motor</option>
                                            <option value="Honda" style={{ background: '#1e293b' }}>Honda</option>
                                            <option value="Yamaha" style={{ background: '#1e293b' }}>Yamaha</option>
                                            <option value="Suzuki" style={{ background: '#1e293b' }}>Suzuki</option>
                                            <option value="Kawasaki" style={{ background: '#1e293b' }}>Kawasaki</option>
                                        </select>
                                    </div>
                                    <div style={{ position: 'relative' }}>
                                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 'bold' }}>Model Motor</label>
                                        <input
                                            type="text"
                                            required
                                            placeholder={motorFormData.merk_motor ? "Cari model (misal: Vario)" : "Pilih merk dulu"}
                                            disabled={!motorFormData.merk_motor}
                                            value={motorFormData.tipe_motor}
                                            onFocus={() => setShowModelDropdown(true)}
                                            onChange={(e) => {
                                                setMotorFormData({ ...motorFormData, tipe_motor: e.target.value });
                                                setShowModelDropdown(true);
                                            }}
                                            style={{
                                                ...modalInputStyle,
                                                borderColor: showModelDropdown ? 'var(--primary)' : 'var(--card-border)'
                                            }}
                                        />

                                        <AnimatePresence>
                                            {showModelDropdown && motorFormData.merk_motor && (
                                                <motion.div
                                                    initial={{ opacity: 0, y: -10 }}
                                                    animate={{ opacity: 1, y: 0 }}
                                                    exit={{ opacity: 0, y: -10 }}
                                                    style={{
                                                        position: 'absolute', top: '100%', left: 0, right: 0,
                                                        background: '#1e293b', border: '1px solid var(--card-border)',
                                                        borderRadius: '12px', marginTop: '8px', zIndex: 1100,
                                                        maxHeight: '200px', overflowY: 'auto', boxShadow: '0 10px 25px rgba(0,0,0,0.5)'
                                                    }}
                                                >
                                                    {motorModels[motorFormData.merk_motor]
                                                        .filter(model => model.toLowerCase().includes(motorFormData.tipe_motor.toLowerCase()))
                                                        .map((model, i) => (
                                                            <div
                                                                key={i}
                                                                onClick={() => {
                                                                    setMotorFormData({ ...motorFormData, tipe_motor: model });
                                                                    setShowModelDropdown(false);
                                                                }}
                                                                style={{
                                                                    padding: '12px 16px', cursor: 'pointer', fontSize: '14px',
                                                                    borderBottom: '1px solid rgba(255,255,255,0.05)',
                                                                    background: motorFormData.tipe_motor === model ? 'rgba(242, 63, 63, 0.1)' : 'transparent',
                                                                    color: motorFormData.tipe_motor === model ? 'var(--primary)' : 'white'
                                                                }}
                                                                onMouseOver={(e) => e.target.style.background = 'rgba(255,255,255,0.05)'}
                                                                onMouseOut={(e) => e.target.style.background = motorFormData.tipe_motor === model ? 'rgba(242, 63, 63, 0.1)' : 'transparent'}
                                                            >
                                                                {model}
                                                            </div>
                                                        ))
                                                    }
                                                    {/* Option to keep custom typing if not in list */}
                                                    <div
                                                        onClick={() => setShowModelDropdown(false)}
                                                        style={{ padding: '10px 16px', fontSize: '11px', color: 'var(--text-muted)', textAlign: 'center', background: 'rgba(0,0,0,0.2)' }}
                                                    >
                                                        Tekan Enter atau klik luar untuk model kustom
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    <div>
                                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 'bold' }}>Tahun</label>
                                        <select
                                            required
                                            value={motorFormData.tahun}
                                            onChange={(e) => setMotorFormData({ ...motorFormData, tahun: e.target.value })}
                                            style={modalInputStyle}
                                        >
                                            <option value="" disabled style={{ background: '#1e293b' }}>Pilih tahun</option>
                                            {Array.from({ length: 20 }, (_, i) => new Date().getFullYear() - i).map(y => (
                                                <option key={y} value={y} style={{ background: '#1e293b' }}>{y}</option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 'bold' }}>Nomer Plat</label>
                                        <input
                                            type="text" required placeholder="Masukkan nomor plat"
                                            value={motorFormData.no_polisi}
                                            onChange={(e) => setMotorFormData({ ...motorFormData, no_polisi: e.target.value })}
                                            style={modalInputStyle}
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '40px' }}>
                                    <div>
                                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 'bold' }}>Kilometer</label>
                                        <input
                                            type="number" placeholder="Masukkan kilometer"
                                            value={motorFormData.kilometer}
                                            onChange={(e) => setMotorFormData({ ...motorFormData, kilometer: e.target.value })}
                                            style={modalInputStyle}
                                        />
                                    </div>
                                    <div>
                                        <label style={{ fontSize: '12px', color: 'var(--text-muted)', marginBottom: '8px', display: 'block', fontWeight: 'bold' }}>Masa Berlaku STNK</label>
                                        <input
                                            type="date"
                                            value={motorFormData.masa_berlaku_stnk}
                                            onChange={(e) => setMotorFormData({ ...motorFormData, masa_berlaku_stnk: e.target.value })}
                                            style={{ ...modalInputStyle, colorScheme: 'dark' }}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={submitting}
                                    style={{
                                        width: '100%', padding: '16px', background: 'var(--primary)',
                                        color: 'white', border: 'none', borderRadius: '12px',
                                        fontSize: '16px', fontWeight: '800', cursor: 'pointer',
                                        opacity: submitting ? 0.7 : 1, transition: 'all 0.3s',
                                        boxShadow: '0 10px 20px rgba(242, 63, 63, 0.2)'
                                    }}
                                >
                                    {submitting ? 'Menyimpan...' : 'Simpan'}
                                </button>
                            </form>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            {/* Toast Notification */}
            <AnimatePresence>
                {toast.show && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 20, x: '-50%' }}
                        style={{
                            position: 'fixed', bottom: '40px', left: '50%',
                            background: toast.type === 'success' ? '#10b981' : '#ef4444',
                            color: 'white', padding: '16px 32px', borderRadius: '16px',
                            display: 'flex', alignItems: 'center', gap: '12px',
                            boxShadow: '0 10px 30px rgba(0,0,0,0.3)', zIndex: 2000, fontWeight: '600'
                        }}
                    >
                        {toast.type === 'success' ? <CheckCircle size={20} /> : <XCircle size={20} />}
                        {toast.message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
