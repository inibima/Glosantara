// Membuat assets/foto/index.js otomatis dari isi folder assets/foto.
// Jalankan setiap kali menambah atau menghapus foto: node scripts/buat-indeks-foto.js
const fs = require("fs");
const path = require("path");

const folder = path.join(__dirname, "..", "assets", "foto");
const ekstensiBoleh = [".jpg", ".jpeg", ".png", ".webp"];
const polaNama = /^[a-z0-9_-]+$/;

if (!fs.existsSync(folder)) {
  fs.mkdirSync(folder, { recursive: true });
}

const dipakai = [];

fs.readdirSync(folder).forEach((nama) => {
  const ekstensi = path.extname(nama).toLowerCase();
  if (!ekstensiBoleh.includes(ekstensi)) return;
  const dasar = path.basename(nama, path.extname(nama));
  if (!polaNama.test(dasar)) {
    console.log(
      `DILEWATI (pakai huruf kecil, angka, dan tanda hubung saja): ${nama}`,
    );
    return;
  }
  dipakai.push({ dasar, nama });
});

const baris = dipakai.map((f) => `  '${f.dasar}': require('./${f.nama}'),`);
const isi =
  "// File ini dibuat otomatis oleh scripts/buat-indeks-foto.js. Jangan diedit manual.\n" +
  "export default {\n" +
  baris.join("\n") +
  (baris.length ? "\n" : "") +
  "};\n";

fs.writeFileSync(path.join(folder, "index.js"), isi);
console.log(`Selesai: ${dipakai.length} foto terdaftar.`);
