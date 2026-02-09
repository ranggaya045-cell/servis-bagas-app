"use client";
import { useEffect, useState } from 'react';
import { CreditCard, Search, DollarSign, Download, Eye, CheckCircle, Check, X } from 'lucide-react';

export default function PembayaranPage() {
    const [user, setUser] = useState(null);
    const [pembayaran, setPembayaran] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [mounted, setMounted] = useState(false);
    const [modalConfirm, setModalConfirm] = useState({ show: false, data: null });

    useEffect(() => {
        setMounted(true);
        const savedUser = localStorage.getItem('admin');
        if (savedUser) setUser(JSON.parse(savedUser));
        fetchPembayaran();
    }, []);

    const fetchPembayaran = async () => {
        try {
            const res = await fetch('/api/pembayaran');
            const data = await res.json();
            setPembayaran(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmPayment = (p) => {
        setModalConfirm({ show: true, data: p });
    };

    const executeConfirm = async () => {
        const p = modalConfirm.data;
        if (!p) return;

        try {
            // Confirm Payment
            await fetch('/api/pembayaran', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id_pembayaran: p.id_pembayaran, status_pembayaran: 'Terkonfirmasi' })
            });

            // Update Service to Selesai
            await fetch('/api/servis', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    id_servis: p.id_servis,
                    status_servis: 'Selesai',
                    id_mekanik: p.id_mekanik || null,
                    tanggal_servis: p.tanggal_servis ? p.tanggal_servis.split('T')[0] : new Date().toISOString().split('T')[0]
                })
            });

            setModalConfirm({ show: false, data: null });
            fetchPembayaran();
        } catch (err) {
            console.error(err);
            alert("Gagal mengonfirmasi pembayaran.");
        }
    };

    const generatePDF = async (p) => {
        try {
            const { default: jsPDF } = await import('jspdf');
            const { default: autoTable } = await import('jspdf-autotable');


            const resJ = await fetch(`/api/detail-jasa?id_servis=${p.id_servis}`);
            const resS = await fetch(`/api/detail-sparepart?id_servis=${p.id_servis}`);
            const jasa = await resJ.json();
            const sparepart = await resS.json();

            const doc = new jsPDF();

            // Header
            doc.setFontSize(22);
            doc.text("NOTA SERVIS - BENGKEL BAGAS", 105, 20, { align: 'center' });
            doc.setFontSize(10);
            doc.text("Jl. Simo, Surabaya", 105, 28, { align: 'center' });
            doc.text("Telp: 0812-3456-7890", 105, 33, { align: 'center' });
            doc.line(20, 40, 190, 40);

            // Info
            doc.setFontSize(12);
            doc.text(`No. Invoice: #INV-${p.id_pembayaran}`, 20, 50);
            doc.text(`Tanggal: ${new Date(p.tanggal_bayar).toLocaleDateString('id-ID')}`, 20, 57);
            doc.text(`Meterial: ${p.metode_pembayaran}`, 20, 64);

            doc.text(`Pelanggan: ${p.nama_pelanggan}`, 120, 50);
            doc.text(`No. Polisi: ${p.no_polisi}`, 120, 57);

            // Table
            const tableData = [];
            jasa.forEach(j => tableData.push([j.nama_jasa, "-", 1, `Rp ${j.subtotal.toLocaleString('id-ID')}`]));
            sparepart.forEach(s => tableData.push([s.nama_sparepart, `Rp ${s.harga.toLocaleString('id-ID')}`, s.jumlah, `Rp ${s.subtotal.toLocaleString('id-ID')}`]));

            autoTable(doc, {
                startY: 75,
                head: [['Deskripsi', 'Harga Satuan', 'Qty', 'Subtotal']],
                body: tableData,
                theme: 'grid',
                headStyles: { fillColor: [79, 70, 229] }
            });

            const finalY = doc.lastAutoTable.finalY + 15;
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(`TOTAL BAYAR: Rp ${Number(p.total_bayar).toLocaleString('id-ID')}`, 190, finalY, { align: 'right' });

            doc.setFontSize(10);
            doc.setFont('helvetica', 'italic');
            doc.text("Terima kasih telah melakukan servis di Bengkel Bagas!", 105, finalY + 20, { align: 'center' });

            doc.save(`Invoice-${p.nama_pelanggan}-${p.id_pembayaran}.pdf`);
        } catch (err) {
            console.error(err);
            alert("Terjadi kesalahan saat membuat PDF.");
        }
    };

    const role = user?.role || 'Pelanggan';
    const filtered = pembayaran.filter(p => {
        const matchesSearch = p.nama_pelanggan.toLowerCase().includes(search.toLowerCase()) ||
            p.no_polisi.toLowerCase().includes(search.toLowerCase());

        if (role === 'Pelanggan') {
            return matchesSearch && p.nama_pelanggan === user?.nama;
        }
        return matchesSearch;
    });

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                <h1 style={{ fontSize: '32px' }}>{role === 'Pelanggan' ? 'Riwayat Pembayaran Saya' : 'Riwayat Pembayaran'}</h1>
            </div>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                {role === 'Admin' && (
                    <div style={{ padding: '20px', borderBottom: '1px solid var(--card-border)' }}>
                        <div style={{ position: 'relative', width: '300px' }}>
                            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                            <input
                                type="text" className="input-field" placeholder="Cari Pelanggan atau Plat Nomor..."
                                style={{ paddingLeft: '40px' }}
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                        </div>
                    </div>
                )}

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>TANGGAL BAYAR</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>PELANGGAN / MOTOR</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>METODE</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>STATUS</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>BUKTI</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>TOTAL</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px', textAlign: 'right' }}>AKSI</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                        ) : filtered.length === 0 ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Belum ada data pembayaran</td></tr>
                        ) : filtered.map((p, index) => (
                            <tr
                                key={p.id_pembayaran}
                                style={{ borderTop: '1px solid var(--card-border)' }}
                            >
                                <td style={{ padding: '20px' }}>
                                    <div style={{ fontSize: '14px' }}>{new Date(p.tanggal_bayar).toLocaleDateString('id-ID')}</div>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <div style={{ fontWeight: '600' }}>{p.nama_pelanggan}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{p.no_polisi}</div>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{
                                        padding: '4px 10px', borderRadius: '20px', fontSize: '12px',
                                        background: 'rgba(255,255,255,0.05)', color: 'white'
                                    }}>
                                        {p.metode_pembayaran}
                                    </span>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{
                                        padding: '4px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 'bold',
                                        background: p.status_pembayaran === 'Terkonfirmasi' ? 'rgba(34,197,94,0.1)' : 'rgba(249,115,22,0.1)',
                                        color: p.status_pembayaran === 'Terkonfirmasi' ? 'var(--success)' : 'var(--accent)'
                                    }}>
                                        {p.status_pembayaran?.toUpperCase() || 'PENDING'}
                                    </span>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    {p.bukti_pembayaran ? (
                                        <a
                                            href={p.bukti_pembayaran}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '6px',
                                                color: 'var(--primary)',
                                                fontSize: '13px',
                                                textDecoration: 'none'
                                            }}
                                        >
                                            <Eye size={14} /> Bukti
                                        </a>
                                    ) : (
                                        <span style={{ fontSize: '13px', color: 'var(--text-muted)' }}>-</span>
                                    )}
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '15px' }}>
                                        Rp {Number(p.total_bayar).toLocaleString('id-ID')}
                                    </span>
                                </td>
                                <td style={{ padding: '20px', textAlign: 'right' }}>
                                    <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', position: 'relative', zIndex: 999 }}>
                                        {role === 'Admin' && p.status_pembayaran !== 'Terkonfirmasi' ? (
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    console.log('Confirmed click for:', p.id_pembayaran);
                                                    setModalConfirm({ show: true, data: p });
                                                }}
                                                className="btn-primary"
                                                style={{
                                                    padding: '8px 12px', fontSize: '12px', background: 'var(--success)', borderColor: 'var(--success)', cursor: 'pointer', pointerEvents: 'auto'
                                                }}
                                            >
                                                <CheckCircle size={14} /> Konfirm
                                            </button>
                                        ) : (
                                            p.status_pembayaran === 'Terkonfirmasi' && (
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--success)', fontSize: '12px', marginRight: '8px' }}>
                                                    <Check size={16} /> Terbayar
                                                </div>
                                            )
                                        )}
                                        <button
                                            type="button"
                                            onClick={() => generatePDF(p)}
                                            style={{
                                                background: 'var(--glass)', border: 'none', color: 'var(--primary)',
                                                padding: '8px 12px', borderRadius: '8px', cursor: 'pointer',
                                                display: 'inline-flex', alignItems: 'center', gap: '6px', pointerEvents: 'auto'
                                            }}
                                            title="Download Invoice"
                                        >
                                            <Download size={14} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Modal - Rendered directly to avoid Portal/Animation issues */}
            {modalConfirm.show && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center',
                    zIndex: 9999999, padding: '20px', backdropFilter: 'blur(5px)'
                }}>
                    <div
                        className="glass-card animate-fade-in"
                        style={{ width: '100%', maxWidth: '400px', padding: '40px', textAlign: 'center', position: 'relative' }}
                    >
                        <button
                            onClick={() => setModalConfirm({ show: false, data: null })}
                            style={{ position: 'absolute', top: '20px', right: '20px', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
                        >
                            <X size={20} />
                        </button>

                        <div style={{ width: '80px', height: '80px', borderRadius: '50%', background: 'rgba(34, 197, 94, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px' }}>
                            <CheckCircle size={40} color="var(--success)" />
                        </div>

                        <h2 style={{ marginBottom: '16px' }}>Konfirmasi Pembayaran</h2>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '32px', lineHeight: '1.6' }}>
                            Apakah Anda ingin mengonfirmasi pembayaran dari <b>{modalConfirm.data?.nama_pelanggan}</b> senilai <b>Rp {Number(modalConfirm.data?.total_bayar).toLocaleString('id-ID')}</b>?
                        </p>

                        <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                                type="button"
                                className="btn-primary"
                                style={{ flex: 1, background: 'rgba(255,255,255,0.05)', color: 'white', cursor: 'pointer' }}
                                onClick={() => setModalConfirm({ show: false, data: null })}
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                className="btn-primary"
                                style={{ flex: 1, cursor: 'pointer' }}
                                onClick={executeConfirm}
                            >
                                Ya, Konfirmasi
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
