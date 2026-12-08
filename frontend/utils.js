const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

export const rupiah = (n) => 'Rp ' + Number(n).toFixed(0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');

// versi ringkas untuk angka besar: Rp 2,31 triliun
export const rupiahSingkat = (n) => {
  const x = Number(n);
  if (x >= 1e12) return `Rp ${(x / 1e12).toFixed(2).replace('.', ',')} triliun`;
  if (x >= 1e9) return `Rp ${(x / 1e9).toFixed(2).replace('.', ',')} miliar`;
  if (x >= 1e6) return `Rp ${(x / 1e6).toFixed(2).replace('.', ',')} juta`;
  return rupiah(x);
};

export const tanggal = (iso) => {
  if (!iso) return null;
  const d = new Date(new Date(iso).getTime() + 7 * 3600 * 1000);
  return `${d.getUTCDate()} ${BULAN[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
};

// teks cap: pakai vonis_singkat, kalau kosong pakai status_hukum
export const teksCap = (item) => item.vonis_singkat || item.status_hukum || '';