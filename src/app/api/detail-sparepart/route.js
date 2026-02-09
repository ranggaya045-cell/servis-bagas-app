import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const id_servis = searchParams.get('id_servis');

    try {
        let query = `
            SELECT ds.*, sp.nama_sparepart, sp.harga as unit_harga, m.no_polisi, s.tanggal_servis
            FROM detail_sparepart ds
            JOIN sparepart sp ON ds.id_sparepart = sp.id_sparepart
            JOIN servis s ON ds.id_servis = s.id_servis
            JOIN motor m ON s.id_motor = m.id_motor
        `;
        let params = [];

        if (id_servis) {
            query += " WHERE ds.id_servis = ?";
            params.push(id_servis);
        }

        const [rows] = await pool.query(query, params);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { id_servis, id_sparepart, jumlah, subtotal } = await request.json();

        // Update stock
        await pool.query('UPDATE sparepart SET stok = stok - ? WHERE id_sparepart = ?', [jumlah, id_sparepart]);

        const [result] = await pool.query(
            'INSERT INTO detail_sparepart (id_servis, id_sparepart, jumlah, subtotal) VALUES (?, ?, ?, ?)',
            [id_servis, id_sparepart, jumlah, subtotal]
        );
        return NextResponse.json({ id: result.insertId });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id = searchParams.get('id');
        const id_sparepart = searchParams.get('id_sparepart');
        const jumlah = searchParams.get('jumlah');

        // Restore stock
        if (id_sparepart && jumlah) {
            await pool.query('UPDATE sparepart SET stok = stok + ? WHERE id_sparepart = ?', [jumlah, id_sparepart]);
        }

        await pool.query('DELETE FROM detail_sparepart WHERE id_detail_sparepart = ?', [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
