import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM jasa_servis');
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { nama_jasa, harga } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO jasa_servis (nama_jasa, harga) VALUES (?, ?)',
            [nama_jasa, harga]
        );
        return NextResponse.json({ id: result.insertId, nama_jasa, harga });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
