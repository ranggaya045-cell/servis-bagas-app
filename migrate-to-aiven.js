/**
 * Script Migration Database ke Aiven MySQL
 * Jalankan: node migrate-to-aiven.js
 */

const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

// Warna untuk console output
const colors = {
    reset: '\x1b[0m',
    bright: '\x1b[1m',
    red: '\x1b[31m',
    green: '\x1b[32m',
    yellow: '\x1b[33m',
    blue: '\x1b[34m',
    cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
    console.log(`${colors[color]}${message}${colors.reset}`);
}

// Baca environment variables
function loadEnv() {
    const envPath = path.join(__dirname, '.env.local');

    if (!fs.existsSync(envPath)) {
        log('❌ File .env.local tidak ditemukan!', 'red');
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

// Parse SQL file menjadi statements individual
function parseSQLFile(filePath) {
    log(`\n📖 Membaca file SQL: ${path.basename(filePath)}`, 'cyan');

    if (!fs.existsSync(filePath)) {
        log(`❌ File tidak ditemukan: ${filePath}`, 'red');
        process.exit(1);
    }

    let sql = fs.readFileSync(filePath, 'utf-8');

    // Hapus comments
    sql = sql.replace(/--.*$/gm, ''); // Single line comments
    sql = sql.replace(/\/\*[\s\S]*?\*\//g, ''); // Multi-line comments

    // Split berdasarkan semicolon, tapi hati-hati dengan semicolon dalam string
    const statements = [];
    let currentStatement = '';
    let inString = false;
    let stringChar = '';

    for (let i = 0; i < sql.length; i++) {
        const char = sql[i];
        const prevChar = i > 0 ? sql[i - 1] : '';

        // Detect string boundaries
        if ((char === '"' || char === "'") && prevChar !== '\\') {
            if (!inString) {
                inString = true;
                stringChar = char;
            } else if (char === stringChar) {
                inString = false;
            }
        }

        currentStatement += char;

        // Split on semicolon when not in string
        if (char === ';' && !inString) {
            const trimmed = currentStatement.trim();
            if (trimmed.length > 0) {
                statements.push(trimmed);
            }
            currentStatement = '';
        }
    }

    // Add last statement if exists
    const trimmedLast = currentStatement.trim();
    if (trimmedLast.length > 0) {
        statements.push(trimmedLast);
    }

    log(`✅ Ditemukan ${statements.length} SQL statements`, 'green');
    return statements;
}

// Execute migration
async function migrate() {
    log('\n╔═══════════════════════════════════════════════╗', 'bright');
    log('║   MIGRATION DATABASE KE AIVEN MYSQL          ║', 'bright');
    log('╚═══════════════════════════════════════════════╝', 'bright');

    const env = loadEnv();
    const sqlFile = path.join(__dirname, 'servis_bagas.sql');

    // Konfigurasi database
    const config = {
        host: env.DB_HOST,
        port: parseInt(env.DB_PORT || '3306'),
        user: env.DB_USER,
        password: env.DB_PASSWORD,
        database: env.DB_NAME,
        ssl: env.DB_SSL === 'true' ? {
            rejectUnauthorized: false // Accept self-signed certificates
        } : undefined,
        multipleStatements: true, // Allow multiple statements
    };

    log('\n📋 Target Database:', 'cyan');
    log(`   Host: ${config.host}`);
    log(`   Port: ${config.port}`);
    log(`   Database: ${config.database}`);
    log(`   SSL: ${config.ssl ? 'Enabled ✅' : 'Disabled'}`);

    let connection;

    try {
        // Connect to database
        log('\n⏳ Menghubungkan ke Aiven MySQL...', 'yellow');
        connection = await mysql.createConnection(config);
        log('✅ Koneksi berhasil!', 'green');

        // Parse SQL file
        const statements = parseSQLFile(sqlFile);

        // Konfirmasi
        log('\n⚠️  PERINGATAN:', 'yellow');
        log('   Script ini akan menjalankan semua SQL statements ke database.', 'yellow');
        log('   Pastikan database target sudah benar!\n', 'yellow');

        // Execute statements
        log('🚀 Memulai migration...', 'cyan');
        log('═'.repeat(50), 'cyan');

        let successCount = 0;
        let errorCount = 0;
        const errors = [];

        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            const statementPreview = statement.length > 60
                ? statement.substring(0, 60) + '...'
                : statement;

            try {
                process.stdout.write(`\r[${i + 1}/${statements.length}] Executing... ${statementPreview.substring(0, 40)}...`);

                await connection.query(statement);
                successCount++;

            } catch (error) {
                errorCount++;
                errors.push({
                    statement: statementPreview,
                    error: error.message,
                    code: error.code
                });

                // Beberapa error bisa diabaikan (seperti table already exists)
                if (error.code === 'ER_TABLE_EXISTS_ERROR' ||
                    error.code === 'ER_DUP_KEYNAME') {
                    // Ignore, continue
                } else {
                    // Log error tapi tetap lanjut
                    console.log(''); // New line
                    log(`   ⚠️  Warning: ${error.code} - ${error.message.substring(0, 80)}`, 'yellow');
                }
            }
        }

        console.log(''); // New line after progress
        log('═'.repeat(50), 'cyan');

        // Summary
        log('\n📊 HASIL MIGRATION:', 'bright');
        log(`   ✅ Berhasil: ${successCount} statements`, 'green');
        log(`   ⚠️  Warnings: ${errorCount} statements`, errorCount > 0 ? 'yellow' : 'green');

        // Verify tables
        log('\n🔍 Verifikasi tabel yang berhasil di-import:', 'cyan');
        const [tables] = await connection.query('SHOW TABLES');

        if (tables.length > 0) {
            log(`✅ Ditemukan ${tables.length} tabel:\n`, 'green');

            for (const table of tables) {
                const tableName = Object.values(table)[0];
                const [rows] = await connection.query(`SELECT COUNT(*) as count FROM \`${tableName}\``);
                const rowCount = rows[0].count;
                log(`   📁 ${tableName.padEnd(30)} → ${rowCount} rows`, 'cyan');
            }
        } else {
            log('⚠️  Tidak ada tabel yang ditemukan!', 'yellow');
        }

        // Show errors if any
        if (errors.length > 0 && errorCount > 0) {
            log('\n⚠️  Detail Warnings/Errors:', 'yellow');
            errors.slice(0, 5).forEach((err, idx) => {
                log(`\n   ${idx + 1}. ${err.code}`, 'yellow');
                log(`      Statement: ${err.statement}`, 'reset');
                log(`      Error: ${err.error}`, 'reset');
            });

            if (errors.length > 5) {
                log(`\n   ... dan ${errors.length - 5} warning lainnya`, 'yellow');
            }
        }

        log('\n╔═══════════════════════════════════════════════╗', 'green');
        log('║        🎉 MIGRATION SELESAI!                 ║', 'green');
        log('╚═══════════════════════════════════════════════╝', 'green');
        log('\n✅ Database Aiven siap digunakan untuk aplikasi Next.js!', 'green');
        log('✅ Deploy ke Vercel sekarang sudah bisa dilakukan!\n', 'green');

    } catch (error) {
        log('\n❌ MIGRATION GAGAL!', 'red');
        log(`\nError: ${error.message}`, 'red');
        if (error.code) {
            log(`Code: ${error.code}`, 'red');
        }
        process.exit(1);

    } finally {
        if (connection) {
            await connection.end();
            log('🔌 Koneksi database ditutup.\n', 'cyan');
        }
    }
}

// Run migration
migrate().catch(console.error);
