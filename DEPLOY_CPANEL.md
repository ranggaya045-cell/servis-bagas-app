# Panduan Hosting Servis Bagas App di cPanel

Karena aplikasi ini menggunakan **Next.js (SSG/SSR)** dan database **MySQL** (via `mysql2`), aplikasi ini **membutuhkan Node.js environment**. Hosting cPanel biasa (hanya PHP) tidak akan bisa menjalankan fitur API dan Database aplikasi ini kecuali cPanel tersebut memiliki fitur **"Setup Node.js App"** (CloudLinux).

## Prasyarat
1. Pastikan hosting cPanel Anda mendukung **Node.js** (biasanya ada menu "Setup Node.js App" atau "Node.js Selector").
2. Pastikan Anda memiliki akses ke **MySQL Database** di cPanel.

## Langkah 1: Persiapan Database
1. Login ke cPanel.
2. Buka **MySQL Database Wizard**.
3. Buat database baru (misal: `username_servisbagas`).
4. Buat user database baru dan passwordnya.
5. Tambahkan user ke database dan berikan hak akses penuh (All Privileges).
6. Buka **phpMyAdmin** di cvPanel, lalu import file `servis_bagas.sql` (atau struktur database lokal Anda) ke database yang baru dibuat.

## Langkah 2: Persiapan File
Saya sudah menambahkan file `server.js` dan menyesuaikan `src/lib/db.js` agar siap deploy.

1. **Build Aplikasi Locally (Disarankan)**
   Membangun aplikasi di komputer sendiri lebih aman daripada di server shared hosting yang RAM-nya terbatas.
   Jalankan perintah ini di terminal VS Code Anda:
   ```bash
   npm run build
   ```
   Ini akan membuat folder `.next` yang berisi aplikasi versi production.
   **Pastikan tidak ada error saat build.**

## Langkah 3: Upload ke cPanel
1. **Buat file ZIP** dari file project Anda agar upload lebih cepat.
   - Anda bisa menggunakan script yang saya buatkan. Jalankan file `buat_zip.ps1` (klik kanan > Run with PowerShell) atau jalankan perintah ini di terminal:
     ```powershell
     ./buat_zip.ps1
     ```
   - Atau zip manual folder/file ini: `.next`, `public`, `src`, `package.json`, `package-lock.json`, `server.js`, `next.config.mjs`.
   - **PENTING**: Jangan ikutkan folder `node_modules` ke dalam ZIP (file ini terlalu besar dan akan error jika beda OS).

2. Masuk ke **File Manager** di cPanel.
3. Buat folder baru (misal: `servis-app`) di luar `public_html`.
4. Upload file `siap-deploy.zip` ke dalam folder tersebut.
5. Klik kanan file zip tersebut di cPanel > **Extract**.

## Langkah 4: Konfigurasi Node.js di cPanel
1. Cari menu **"Setup Node.js App"** di cPanel.
2. Klik **Create Application**.
3. Isi form:
   - **Node.js Version**: Pilih versi 18 atau 20 (sesuai yang Anda pakai).
   - **Application Mode**: Production.
   - **Application Root**: Masukkan nama folder tadi (misal: `servis-app`).
   - **Application URL**: Pilih domain/subdomain Anda.
   - **Application Startup File**: Ketik `server.js`.
4. Klik **Create**.

## Langkah 5: Install Dependencies
1. Setelah app dibuat, scroll ke bawah, ada tombol **Connect to Cloudflare** dll? Tidak, cari tombol **Run NPM Install**.
2. Jika ada tombol "Run NPM Install", klik dan tunggu selesai.
3. Jika tidak ada, salin "Command for entering to virtual environment" (misal: `source /home/user/nodevenv/...`), paste di **Terminal** cPanel, lalu jalankan `npm install`.

## Langkah 6: Konfigurasi Environment Variable
Di halaman "Setup Node.js App" tadi, cari bagian **Environment Variables**. Tambahkan variabel berikut sesuai database cPanel Anda (Langkah 1):

| Name | Value |
|------|-------|
| `DB_HOST` | `localhost` |
| `DB_USER` | `username_database_user` |
| `DB_PASSWORD` | `password_user_tadi` |
| `DB_NAME` | `username_nama_database` |
| `NODE_ENV` | `production` |

## Langkah 7: Restart
1. Klik tombol **Restart Application**.
2. Akses domain Anda.

---

### Jika Error 503 / 500
- Cek log error di cPanel (folder `stderr.log` di dalam folder aplikasi).
- Pastikan port database benar (biasanya default 3306 aman).
- Pastikan versi Node.js di cPanel sama atau lebih baru dari yang di `package.json`.
