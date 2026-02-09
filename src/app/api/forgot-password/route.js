import pool from '@/lib/db';
import { NextResponse } from 'next/server';
import crypto from 'crypto';

export async function POST(request) {
    try {
        const { username, newPassword } = await request.json();
        const md5Password = crypto.createHash('md5').update(newPassword).digest('hex');

        // Check if user exists
        const [existing] = await pool.query('SELECT id_admin FROM admin WHERE username = ?', [username]);
        if (existing.length === 0) {
            return NextResponse.json({
                success: false,
                message: 'Username tidak ditemukan'
            }, { status: 404 });
        }

        // Update password
        await pool.query(
            'UPDATE admin SET password = ? WHERE username = ?',
            [md5Password, username]
        );

        return NextResponse.json({
            success: true,
            message: 'Password berhasil diperbarui'
        });

    } catch (error) {
        console.error(error);
        return NextResponse.json({
            success: false,
            message: 'Internal server error'
        }, { status: 500 });
    }
}
