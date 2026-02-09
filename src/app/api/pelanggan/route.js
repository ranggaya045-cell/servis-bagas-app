import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM pelanggan');
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { nama_pelanggan, no_hp, alamat, email, provinsi, kota, preferensi_servis, id_bengkel } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO pelanggan (nama_pelanggan, no_hp, alamat, email, provinsi, kota, preferensi_servis, id_bengkel) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            [nama_pelanggan, no_hp, alamat, email, provinsi, kota, preferensi_servis, id_bengkel]
        );
        return NextResponse.json({ id: result.insertId, nama_pelanggan, no_hp, alamat, email, provinsi, kota, preferensi_servis, id_bengkel });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function PATCH(request) {
    try {
        const { id_pelanggan, nama_pelanggan, no_hp, alamat, email, provinsi, kota, preferensi_servis, id_bengkel } = await request.json();
        await pool.query(
            'UPDATE pelanggan SET nama_pelanggan = ?, no_hp = ?, alamat = ?, email = ?, provinsi = ?, kota = ?, preferensi_servis = ?, id_bengkel = ? WHERE id_pelanggan = ?',
            [nama_pelanggan, no_hp, alamat, email, provinsi, kota, preferensi_servis, id_bengkel, id_pelanggan]
        );
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}


