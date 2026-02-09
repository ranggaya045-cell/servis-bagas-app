import pool from '@/lib/db';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request) {
    try {
        const { nama, username, password, role } = await request.json();
        const md5Password = crypto.createHash('md5').update(password).digest('hex');

        // Check if username exists
        const [existing] = await pool.query('SELECT id_admin FROM admin WHERE username = ?', [username]);
        if (existing.length > 0) {
            return NextResponse.json({
                success: false,
                message: 'Username sudah digunakan'
            }, { status: 400 });
        }

        const userRole = role || 'Pelanggan';
        const [result] = await pool.query(
            'INSERT INTO admin (nama, username, password, role) VALUES (?, ?, ?, ?)',
            [nama, username, md5Password, userRole]
        );

        // If Pelanggan, also create record in pelanggan table
        if (userRole === 'Pelanggan') {
            await pool.query(
                'INSERT INTO pelanggan (nama_pelanggan) VALUES (?)',
                [nama]
            );
        }

        return NextResponse.json({
            success: true,
            id: result.insertId
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({
            success: false,
            message: 'Internal server error'
        }, { status: 500 });
    }
}
