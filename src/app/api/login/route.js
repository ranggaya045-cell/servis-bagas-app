import pool from '@/lib/db';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request) {
    try {
        const { username, password } = await request.json();
        const md5Password = crypto.createHash('md5').update(password).digest('hex');

        const [rows] = await pool.query(
            'SELECT id_admin, nama, role FROM admin WHERE username = ? AND password = ? LIMIT 1',
            [username, md5Password]
        );

        if (rows.length === 1) {
            // In a real app, you'd set a session cookie or JWT here
            return NextResponse.json({
                success: true,
                user: rows[0]
            });
        }

        return NextResponse.json({
            success: false,
            message: 'Username atau password salah'
        }, { status: 401 });

    } catch (error) {
        console.error(error);
        return NextResponse.json({
            success: false,
            message: 'Internal server error'
        }, { status: 500 });
    }
}
