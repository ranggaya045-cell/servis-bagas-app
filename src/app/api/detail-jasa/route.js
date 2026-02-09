import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    const { searchParams } = new URL(request.url);
    const id_servis = searchParams.get('id_servis');

    try {
        let query = `
            SELECT dj.*, js.nama_jasa, js.harga, m.no_polisi
            FROM detail_jasa dj
            JOIN jasa_servis js ON dj.id_jasa = js.id_jasa
            JOIN servis s ON dj.id_servis = s.id_servis
            JOIN motor m ON s.id_motor = m.id_motor
        `;
        let params = [];

        if (id_servis) {
            query += " WHERE dj.id_servis = ?";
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
        const { id_servis, id_jasa, subtotal } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO detail_jasa (id_servis, id_jasa, subtotal) VALUES (?, ?, ?)',
            [id_servis, id_jasa, subtotal]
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
        await pool.query('DELETE FROM detail_jasa WHERE id_detail_jasa = ?', [id]);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
