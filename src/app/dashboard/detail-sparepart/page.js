"use client";
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Box, Search, Package } from 'lucide-react';

export default function DetailSparepartPage() {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await fetch('/api/detail-sparepart');
                const json = await res.json();
                setData(json);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const filtered = data.filter(d =>
        (d.no_polisi?.toLowerCase() || '').includes(search.toLowerCase()) ||
        (d.nama_sparepart?.toLowerCase() || '').includes(search.toLowerCase())
    );

    return (
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
            <h1 style={{ fontSize: '32px', marginBottom: '40px' }}>Detail Sparepart Servis</h1>

            <div className="glass-card" style={{ padding: '0', overflow: 'hidden' }}>
                <div style={{ padding: '20px', borderBottom: '1px solid var(--card-border)' }}>
                    <div style={{ position: 'relative', width: '300px' }}>
                        <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                        <input
                            type="text" className="input-field" placeholder="Cari No. Polisi atau Sparepart..."
                            style={{ paddingLeft: '40px' }}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                    <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.02)', textAlign: 'left' }}>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>MOTOR / TANGGAL</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>SPAREPART</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>JUMLAH</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>HARGA</th>
                            <th style={{ padding: '20px', color: 'var(--text-muted)', fontSize: '14px' }}>SUBTOTAL</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '100px', color: 'var(--text-muted)' }}>Memuat data...</td></tr>
                        ) : filtered.map((d, index) => (
                            <motion.tr
                                key={d.id_detail_sparepart}
                                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: index * 0.05 }}
                                style={{ borderTop: '1px solid var(--card-border)' }}
                            >
                                <td style={{ padding: '20px' }}>
                                    <div style={{ fontWeight: '600', color: 'white' }}>{d.no_polisi || 'N/A'}</div>
                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                                        {d.tanggal_servis ? new Date(d.tanggal_servis).toLocaleDateString('id-ID') : '-'}
                                    </div>
                                </td>
                                <td style={{ padding: '20px', color: 'rgba(255,255,255,0.8)' }}>{d.nama_sparepart}</td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{ padding: '4px 8px', borderRadius: '6px', background: 'rgba(255,255,255,0.05)', fontSize: '13px' }}>
                                        {d.jumlah} unit
                                    </span>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '14px' }}>
                                        Rp {Number(d.unit_harga).toLocaleString('id-ID')}
                                    </div>
                                </td>
                                <td style={{ padding: '20px' }}>
                                    <span style={{ fontWeight: '800', color: 'var(--primary)', fontSize: '15px' }}>
                                        Rp {Number(d.subtotal).toLocaleString('id-ID')}
                                    </span>
                                </td>
                            </motion.tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
