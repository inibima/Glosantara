import { useEffect, useState } from 'react';
import { SUPABASE_KEY, SUPABASE_URL } from '../config';
import BAWAAN from '../data/kategori.json';

const ALAMAT =
  `${SUPABASE_URL}/rest/v1/kategori` +
  '?select=id,slug,nama,urutan,induk_id,artikel(id,slug,judul,ringkasan,terbit_pada,diperbarui_pada,versi,unggulan,' +
  'infobox:artikel_infobox(*),bagian:artikel_bagian(*),gambar:artikel_gambar(*),' +
  'sumber:artikel_sumber(*),revisi:artikel_revisi(*))';

const urut = (daftar) => [...daftar].sort((a, b) => a.urutan - b.urutan);

// Data segar dari Supabase disimpan di memori supaya layar-layar tidak mengunduh ulang
let terbaru = null;
let sedangMuat = null;

function ambilTerbaru() {
  if (terbaru) return Promise.resolve(terbaru);
  if (sedangMuat) return sedangMuat;
  sedangMuat = fetch(ALAMAT, { headers: { apikey: SUPABASE_KEY } })
    .then(async (res) => {
      if (!res.ok) throw new Error(`Gagal memuat artikel (kode ${res.status})`);
      const json = await res.json();
      if (!Array.isArray(json)) throw new Error('Format data tidak dikenali');
      terbaru = urut(json);
      return terbaru;
    })
    .finally(() => {
      sedangMuat = null;
    });
  return sedangMuat;
}

// Tampil langsung dengan data bawaan, lalu diperbarui dari Supabase.
// Kalau pembaruan gagal, data bawaan tetap dipakai tanpa pesan error.
// Daftar yang dikembalikan datar: kategori dan sub-kategori (induk_id terisi) bercampur.
export default function useArtikel() {
  const [data, setData] = useState(terbaru || urut(BAWAAN));

  useEffect(() => {
    let aktif = true;
    ambilTerbaru()
      .then((json) => {
        if (aktif) setData(json);
      })
      .catch(() => {});
    return () => {
      aktif = false;
    };
  }, []);

  return { data };
}