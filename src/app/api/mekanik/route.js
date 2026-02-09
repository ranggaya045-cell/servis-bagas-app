import pool from '@/lib/db';
import { NextResponse } from 'next/server';

// GET all mechanics
export async function GET() {
    try {
        const [rows] = await pool.query('SELECT * FROM mekanik');
        return NextResponse.json(rows);
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST for initial sync or manual add from code
export async function POST(request) {
    try {
        const { nama_mekanik, no_hp, keahlian } = await request.json();
        const [result] = await pool.query(
            'INSERT INTO mekanik (nama_mekanik, no_hp, keahlian) VALUES (?, ?, ?)',
            [nama_mekanik, no_hp, keahlian]
        );
        return NextResponse.json({ id: result.insertId, nama_mekanik, no_hp, keahlian });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// PATCH for updating expertise
export async function PATCH(request) {
    try {
        const { id_mekanik, nama_mekanik, no_hp, keahlian } = await request.json();
        await pool.query(
            'UPDATE mekanik SET nama_mekanik=?, no_hp=?, keahlian=? WHERE id_mekanik=?',
            [nama_mekanik, no_hp, keahlian, id_mekanik]
        );
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// DELETE
export async function DELETE(request) {
    try {
        const { id_mekanik } = await request.json();
        await pool.query('DELETE FROM mekanik WHERE id_mekanik=?', [id_mekanik]);
        return NextResponse.json({ success: true });
    } catch (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
