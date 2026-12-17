# Glosantara

Aplikasi mobile (React Native + Expo) dengan dua ruang:

- **Museum**: arsip tokoh dan pejabat yang merugikan negara, hanya dari perkara yang sudah berkekuatan hukum tetap (inkracht).
- **Artikel**: artikel riset berformat tetap, dengan sumber bernomor, bagian "Yang Masih Diperdebatkan", dan "Analisis Glosantara (opini)" yang dipisahkan dari temuan riset.

## Fitur

- Hub pilihan ruang (Museum atau Artikel) setelah gerbang pembuka.
- Offline-first: data tampil dulu dari salinan bawaan, lalu diperbarui dari Supabase di latar belakang. Kalau gagal, aplikasi tetap jalan.
- Artikel: infobox, ringkasan, daftar isi yang bisa diketuk, nomor rujukan `[n]` yang membuka sumber, gambar dengan keterangan dan kredit, slide lanjutan untuk analisis dan sumber.
- Pop-up istilah: istilah ditandai pada kemunculan pertama per artikel, diketuk untuk definisi singkat.
- Gambar artikel dari Supabase Storage.

## Teknologi

- Expo SDK 58, React Native 0.88, React Navigation
- Supabase (PostgreSQL dengan Row Level Security, hanya baca untuk publik, plus Storage)
- EAS Build untuk membuat APK

## Struktur

- `frontend/`: aplikasi Expo (layar, komponen, hook, data bawaan)
- `backend/`: server Node.js pendukung

## Menjalankan untuk pengembangan

```bash
cd frontend
npm install
npx expo start
```

Isi `SUPABASE_URL` dan `SUPABASE_KEY` di `frontend/config.js`. Gunakan **hanya kunci publishable**. Kunci secret (service_role) dan password database tidak boleh masuk ke repo ini.

## Membuat APK

```bash
cd frontend
eas build --platform android --profile preview
```

Sebelum build, unduh ulang salinan bawaan (`data/pejabat.json`, `data/kategori.json`, `data/istilah.json`) dari Supabase, dan naikkan `versionCode` di `app.json`.

## Prinsip konten

- Museum hanya memuat perkara yang sudah inkracht, memakai fakta sesuai putusan, tanpa identitas korban dan tanpa anak di bawah umur.
- Artikel memisahkan temuan riset (bernomor rujukan) dari pandangan penulis (diberi penanda "menurut kami").

## Lisensi

Hak cipta © 2026 Glosantara. Semua hak dilindungi. Kode dan konten repositori ini tidak boleh disalin, diubah, atau didistribusikan ulang tanpa izin tertulis.

## Kontak

Kreator: Glosantara (TikTok, Facebook, YouTube).