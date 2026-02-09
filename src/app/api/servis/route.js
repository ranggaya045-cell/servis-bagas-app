import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const [rows] = await pool.query(`
      SELECT s.*, m.no_polisi, p.nama_pelanggan, p.id_pelanggan, mk.nama_mekanik 
      FROM servis s
      JOIN motor m ON s.id_motor = m.id_motor
      JOIN pelanggan p ON m.id_pelanggan = p.id_pelanggan
      LEFT JOIN mekanik mk ON s.id_mekanik = mk.id_mekanik
      ORDER BY s.tanggal_servis DESC
    `);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { id_motor, id_mekanik, tanggal_servis, keluhan, status_servis } = await request.json();
        const mekId = id_mekanik === "" ? null : id_mekanik;
        const [result] = await pool.query(
            'INSERT INTO servis (id_motor, id_mekanik, tanggal_servis, keluhan, status_servis) VALUES (?, ?, ?, ?, ?)',
            [id_motor, mekId, tanggal_servis, keluhan, status_servis || 'Proses']
        );
        return NextResponse.json({ id: result.insertId, id_motor, id_mekanik, tanggal_servis, keluhan, status_servis });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
export async function PATCH(request) {
    try {
        const { id_servis, id_mekanik, status_servis, tanggal_servis, keluhan } = await request.json();
        const [result] = await pool.query(
            'UPDATE servis SET id_mekanik = ?, status_servis = ?, tanggal_servis = ?, keluhan = ? WHERE id_servis = ?',
            [id_mekanik, status_servis, tanggal_servis, keluhan, id_servis]
        );
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const { id_servis } = await request.json();
        await pool.query('DELETE FROM servis WHERE id_servis = ?', [id_servis]);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
