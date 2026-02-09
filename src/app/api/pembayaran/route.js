import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const [rows] = await pool.query(`
      SELECT p.*, s.tanggal_servis, m.no_polisi, pl.nama_pelanggan 
      FROM pembayaran p
      JOIN servis s ON p.id_servis = s.id_servis
      JOIN motor m ON s.id_motor = m.id_motor
      JOIN pelanggan pl ON m.id_pelanggan = pl.id_pelanggan
      ORDER BY p.tanggal_bayar DESC
    `);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
export async function POST(request) {
    try {
        const { id_servis, total_bayar, metode_pembayaran, tanggal_bayar, bukti_pembayaran } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO pembayaran (id_servis, total_bayar, metode_pembayaran, tanggal_bayar, bukti_pembayaran, status_pembayaran) VALUES (?, ?, ?, ?, ?, ?)',
            [id_servis, total_bayar, metode_pembayaran, tanggal_bayar, bukti_pembayaran, 'Pending']
        );
        return NextResponse.json({ id: result.insertId });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(request) {
    try {
        const { id_pembayaran, status_pembayaran } = await request.json();
        await pool.query(
            'UPDATE pembayaran SET status_pembayaran = ? WHERE id_pembayaran = ?',
            [status_pembayaran, id_pembayaran]
        );
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
