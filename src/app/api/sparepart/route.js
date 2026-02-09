import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM sparepart');
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { nama_sparepart, stok, harga } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO sparepart (nama_sparepart, stok, harga) VALUES (?, ?, ?)',
            [nama_sparepart, stok, harga]
        );
        return NextResponse.json({ id: result.insertId, nama_sparepart, stok, harga });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
