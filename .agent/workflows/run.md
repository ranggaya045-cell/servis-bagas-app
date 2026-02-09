---
description: Cara menjalankan aplikasi Servis Bagas
---

Ikuti langkah-langkah berikut untuk menjalankan aplikasi ini:

1. **Jalankan XAMPP Control Panel**:
   - Pastikan **MySQL** sudah dalam status **Running**. Ini diperlukan karena aplikasi menggunakan database `servis_bagas`.

2. **Buka Terminal di VS Code**:
   - Kamu bisa menekan `Ctrl + \`` (backtick) untuk membuka terminal.

3. **Jalankan perintah development**:
   // turbo
   ```bash
   npm run dev
   ```

4. **Buka di Browser**:
   - Tunggu sampai terminal muncul tulisan `ready - started server on 0.0.0.0:3000`.
   - Buka link ini: [http://localhost:3000](http://localhost:3000)

---
**Tips**:
- Jika database belum ada, pastikan kamu sudah mengimpor file SQL-nya ke phpMyAdmin.
- Jika port 3000 sudah terpakai, Next.js akan otomatis menggunakan port lain (misal 3001).
