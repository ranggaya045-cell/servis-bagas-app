import mysql from 'mysql2/promise';

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'servis_bagas',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    // SSL Configuration untuk cloud database (Aiven, PlanetScale, dll)
    ssl: process.env.DB_SSL === 'true' ? {
        rejectUnauthorized: false // Accept self-signed certificates
    } : undefined
});

export default pool;
