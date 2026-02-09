/**
 * Script Migration Database - Simplified Version
 * Import servis_bagas.sql ke Aiven MySQL
 * Jalankan: node import-database.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Baca .env.local
function loadEnv() {
    const envPath = path.join(__dirname, '.env.local');
    const envContent = fs.readFileSync(envPath, 'utf-8');
    const envVars = {};
    envContent.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#') && !trimmed.startsWith('mysql://')) {
            const [key, ...vals] = trimmed.split('=');
            if (key && vals.length) envVars[key.trim()] = vals.join('=').trim();
        }
    });
    return envVars;
}

async function importDatabase() {
    console.log('\n🔄 IMPORT DATABASE KE AIVEN MYSQL\n');

    const env = loadEnv();
    const sqlFile = path.join(__dirname, 'servis_bagas.sql');

    const config = {
        host: env.DB_HOST,
        port: parseInt(env.DB_PORT || '3306'),
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        ssl: { rejectUnauthorized: false },
        multipleStatements: true
    };

    console.log(`📋 Database: ${config.host}:${config.port}/${config.database}`);
    console.log(`📁 File SQL: ${path.basename(sqlFile)}\n`);

    let connection;

    try {
        connection = await mysql.createConnection(config);
        console.log('✅ Koneksi berhasil!\n');

        // Disable primary key requirement untuk import (Aiven MySQL)
        console.log('⚙️  Setting konfigurasi database...');
        await connection.query('SET SESSION sql_require_primary_key = 0');
        await connection.query('SET SESSION foreign_key_checks = 0');
        console.log('✅ Konfigurasi siap\n');

        // Baca file SQL
        const sql = fs.readFileSync(sqlFile, 'utf-8');
        console.log('⏳ Mengimport database...\n');

        // Execute langsung
        await connection.query(sql);

        console.log('✅ Import selesai!\n');

        // Re-enable settings
        await connection.query('SET SESSION foreign_key_checks = 1');
        await connection.query('SET SESSION sql_require_primary_key = 1');

        // Verifikasi
        console.log('🔍 Verifikasi tabel:\n');
        const [tables] = await connection.query('SHOW TABLES');

        for (const table of tables) {
            const tableName = Object.values(table)[0];
            const [rows] = await connection.query(`SELECT COUNT(*) as count FROM \`${tableName}\``);
            console.log(`   ✅ ${tableName.padEnd(25)} → ${rows[0].count} rows`);
        }

        console.log('\n🎉 DATABASE IMPORT BERHASIL!\n');
        console.log('✅ Aplikasi Next.js siap connect ke Aiven');
        console.log('✅ Siap deploy ke Vercel!\n');

    } catch (error) {
        console.error('\n❌ ERROR:', error.message);
        if (error.sql) console.error('SQL:', error.sql.substring(0, 200));
        process.exit(1);
    } finally {
        if (connection) await connection.end();
    }
}

importDatabase();
