/**
 * Script Test Koneksi Database MySQL
 * Jalankan: node test-db-connection.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Baca environment variables dari .env.local
function loadEnv() {
    const envPath = path.join(__dirname, '.env.local');

    if (!fs.existsSync(envPath)) {
        console.error('❌ File .env.local tidak ditemukan!');
        process.exit(1);
    }

    const envContent = fs.readFileSync(envPath, 'utf-8');
    const envVars = {};

    envContent.split('\n').forEach(line => {
        const trimmed = line.trim();
        if (trimmed && !trimmed.startsWith('#')) {
            const [key, ...valueParts] = trimmed.split('=');
            if (key && valueParts.length > 0) {
                envVars[key.trim()] = valueParts.join('=').trim();
            }
        }
    });

    return envVars;
}

async function testConnection() {
    console.log('🔍 Memulai test koneksi database...\n');

    const env = loadEnv();

    const config = {
        host: env.DB_HOST,
        port: parseInt(env.DB_PORT || '3306'),
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
    };

    console.log('📋 Konfigurasi Database:');
    console.log(`   Host: ${config.host}`);
    console.log(`   Port: ${config.port}`);
    console.log(`   User: ${config.user}`);
    console.log(`   Password: ${'*'.repeat(config.password?.length || 0)}`);
    console.log(`   Database: ${config.database}\n`);

    let connection;

    try {
        // Test 1: Koneksi ke server
        console.log('⏳ Test 1: Mencoba koneksi ke MySQL server...');
        connection = await mysql.createConnection(config);
        console.log('✅ Berhasil terhubung ke MySQL server!\n');

        // Test 2: Ping database
        console.log('⏳ Test 2: Ping database...');
        await connection.ping();
        console.log('✅ Database merespon dengan baik!\n');

        // Test 3: Cek versi MySQL
        console.log('⏳ Test 3: Mengambil informasi database...');
        const [versionResult] = await connection.query('SELECT VERSION() as version');
        console.log(`✅ MySQL Version: ${versionResult[0].version}\n`);

        // Test 4: List semua tabel
        console.log('⏳ Test 4: Mengambil daftar tabel...');
        const [tables] = await connection.query('SHOW TABLES');

        if (tables.length > 0) {
            console.log(`✅ Ditemukan ${tables.length} tabel:\n`);
            tables.forEach((table, index) => {
                const tableName = Object.values(table)[0];
                console.log(`   ${index + 1}. ${tableName}`);
            });
            console.log('');
        } else {
            console.log('⚠️  Database kosong (belum ada tabel)\n');
        }

        // Test 5: Cek status koneksi
        console.log('⏳ Test 5: Cek status koneksi...');
        const [statusResult] = await connection.query('SELECT 1 + 1 AS result');
        console.log(`✅ Query test berhasil, hasil: ${statusResult[0].result}\n`);

        // Summary
        console.log('═══════════════════════════════════════');
        console.log('🎉 SEMUA TEST BERHASIL!');
        console.log('═══════════════════════════════════════');
        console.log('Database siap digunakan untuk aplikasi.');
        console.log('');

    } catch (error) {
        console.error('\n❌ ERROR: Gagal terhubung ke database!\n');
        console.error('Detail Error:');
        console.error(`   Code: ${error.code}`);
        console.error(`   Message: ${error.message}`);

        // Troubleshooting hints
        console.error('\n💡 Kemungkinan Penyebab:');
        if (error.code === 'ENOTFOUND' || error.code === 'ETIMEDOUT') {
            console.error('   • Host database tidak dapat dijangkau');
            console.error('   • Periksa koneksi internet atau firewall');
        } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error('   • Username atau password salah');
            console.error('   • Periksa kredensial di .env.local');
        } else if (error.code === 'ER_BAD_DB_ERROR') {
            console.error('   • Nama database tidak ditemukan');
            console.error('   • Database mungkin belum dibuat');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('   • MySQL server tidak berjalan atau port salah');
            console.error('   • Periksa apakah MySQL service aktif');
        }
        console.error('');

        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('🔌 Koneksi ditutup.\n');
        }
    }
}

// Jalankan test
testConnection().catch(console.error);
