import pool from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request) {
    try {
        const { searchParams } = new URL(request.url);
        const id_pelanggan = searchParams.get('id_pelanggan');

        let query = `
            SELECT m.*, p.nama_pelanggan 
            FROM motor m 
            LEFT JOIN pelanggan p ON m.id_pelanggan = p.id_pelanggan
        `;
        let params = [];

        if (id_pelanggan) {
            query += ' WHERE m.id_pelanggan = ?';
            params.push(id_pelanggan);
        }

        const [rows] = await pool.query(query, params);
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const { id_pelanggan, no_polisi, merk_motor, tipe_motor, tahun, kilometer, masa_berlaku_stnk } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO motor (id_pelanggan, no_polisi, merk_motor, tipe_motor, tahun, kilometer, masa_berlaku_stnk) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [id_pelanggan, no_polisi, merk_motor, tipe_motor, tahun, kilometer || null, masa_berlaku_stnk || null]
        );
        return NextResponse.json({ id: result.insertId, id_pelanggan, no_polisi, merk_motor, tipe_motor, tahun, kilometer, masa_berlaku_stnk });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
export async function PATCH(request) {
    try {
        const { id_motor, id_pelanggan, no_polisi, merk_motor, tipe_motor, tahun, kilometer, masa_berlaku_stnk } = await request.json();
        await pool.query(
            'UPDATE motor SET id_pelanggan = ?, no_polisi = ?, merk_motor = ?, tipe_motor = ?, tahun = ?, kilometer = ?, masa_berlaku_stnk = ? WHERE id_motor = ?',
            [id_pelanggan, no_polisi, merk_motor, tipe_motor, tahun, kilometer || null, masa_berlaku_stnk || null, id_motor]
        );
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

export async function DELETE(request) {
    try {
        const { id_motor } = await request.json();
        await pool.query('DELETE FROM motor WHERE id_motor = ?', [id_motor]);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
