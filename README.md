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

- Expo SDK 58, React Native 0.88, React Navigation (tab bawah dan drawer)
- Supabase: PostgreSQL dengan Row Level Security (publik hanya bisa membaca) dan Storage untuk gambar artikel
- EAS Build untuk membuat APK
- Backend: Node.js dengan PostgreSQL

## Struktur folder

- `frontend/`: aplikasi Expo
  - `screens/`: layar (hub, museum, artikel, detail artikel)
  - `hooks/`: pengambilan data (`usePejabat`, `useArtikel`, `useIstilah`)
  - `data/`: salinan bawaan untuk mode offline (`pejabat.json`, `kategori.json`, `istilah.json`)
  - `config.js`: alamat Supabase dan kunci publishable
- `backend/`: server Node.js pendukung (`server.js`, `db.js`)

## Menjalankan aplikasi (frontend)

Prasyarat: Node.js dan aplikasi Expo Go di HP (atau emulator Android).

```bash
cd frontend
npm install
npx expo start
```

Pindai kode QR yang muncul memakai Expo Go. Isi `SUPABASE_URL` dan `SUPABASE_KEY` di `frontend/config.js`, hanya dengan kunci **publishable**. Kunci secret (service_role) dan password database tidak boleh masuk ke repo ini.

## Menjalankan backend

```bash
cd backend
npm install
node server.js
```

Backend membaca pengaturan database dari berkas `.env` (contohnya `DB_PASSWORD`; lihat `db.js` untuk nama variabel lengkap). Berkas `.env` tidak boleh di-commit.

## Membuat APK

```bash
cd frontend
eas build --platform android --profile preview
```

Sebelum build, unduh ulang `data/pejabat.json`, `data/kategori.json`, dan `data/istilah.json` dari Supabase, lalu naikkan `versionCode` di `app.json`.

## Prinsip konten

- Museum hanya memuat perkara yang sudah inkracht, memakai fakta sesuai putusan, tanpa identitas korban dan tanpa anak di bawah umur.
- Artikel memisahkan temuan riset (bernomor rujukan) dari pandangan penulis (diberi penanda "menurut kami").

## Lisensi

Hak cipta © 2026 Glosantara. Semua hak dilindungi. Kode dan konten repositori ini tidak boleh disalin, diubah, atau didistribusikan ulang tanpa izin tertulis.

## Kontak

Kreator: Glosantara (TikTok, Facebook, YouTube).