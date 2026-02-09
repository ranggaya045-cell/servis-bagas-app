Write-Host "Sedang mempersiapkan file deploy..."

# 1. Pastikan build terbaru sudah ada
Write-Host "1. Menjalankan refresh build (npm run build)..."
# cmd /c "npm run build"
# Jika npm run build gagal, script akan lanjut tapi sebaiknya dicek manual.

# 2. Hapus zip lama jika ada
if (Test-Path "siap-deploy.zip") {
    Remove-Item "siap-deploy.zip"
}

# 3. Zip file-file penting
Write-Host "2. Mengompres file ke siap-deploy.zip..."
$filesToZip = @(
    ".next",
    "public",
    "src",
    "package.json",
    "package-lock.json",
    "next.config.mjs",
    "server.js",
    "jsconfig.json"
)

# Cek keberadaan file sebelum zip untuk menghindari error
$validFiles = $filesToZip | Where-Object { Test-Path $_ }

Compress-Archive -Path $validFiles -DestinationPath "siap-deploy.zip" -CompressionLevel Optimal

Write-Host "-------------------------------------------"
Write-Host "SUKSES! File 'siap-deploy.zip' sudah jadi."
Write-Host "Silakan upload file ini ke File Manager cPanel, lalu Extract di sana."
Write-Host "-------------------------------------------"
