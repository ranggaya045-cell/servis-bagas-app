import Midtrans from 'midtrans-client';
import { NextResponse } from 'next/server';

export async function POST(request) {
    try {
        const { id_servis, total_bayar, nama_pelanggan, email } = await request.json();

        // Initialize Midtrans Snap client
        const snap = new Midtrans.Snap({
            isProduction: false, // Set to true for production
            serverKey: 'SB-Mid-server-zY8Z-f-2X9x3Y4V5W6G7H8I9', // Use Sandbox Server Key for testing
            clientKey: 'SB-Mid-client-J1K2L3M4N5O6P7Q8'
        });

        const parameter = {
            transaction_details: {
                order_id: `SERVIS-${id_servis}-${Date.now()}`,
                gross_amount: total_bayar
            },
            customer_details: {
                first_name: nama_pelanggan,
                email: email || 'customer@example.com'
            },
            callbacks: {
                finish: `${process.env.NEXT_URL || 'http://localhost:3000'}/dashboard/servis/${id_servis}`
            }
        };

        const transaction = await snap.createTransaction(parameter);
        return NextResponse.json(transaction);
    } catch (error) {
        console.error('Midtrans Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
