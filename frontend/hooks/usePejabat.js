import { useEffect, useState } from 'react';
import { SUPABASE_KEY, SUPABASE_URL } from '../config';
import BAWAAN from '../data/pejabat.json';

const ALAMAT =
  `https://xwzdxffthnqmheqnkvnv.supabase.co/rest/v1/pejabat_kasus` +
  '?select=*,pasal:pasal_dikenakan(*),sumber:sumber_berita(*)' +
  '&order=nama_lengkap.asc&sumber_berita.order=tanggal_terbit.desc';

// Data segar dari Supabase disimpan di memori supaya layar-layar tidak mengunduh ulang
let terbaru = null;
let sedangMuat = null;

function ambilTerbaru() {
  if (terbaru) return Promise.resolve(terbaru);
  if (sedangMuat) return sedangMuat;
  sedangMuat = fetch(ALAMAT, { headers: { apikey: SUPABASE_KEY } })
    .then(async (res) => {
      if (!res.ok) throw new Error(`Gagal memuat data (kode ${res.status})`);
      const json = await res.json();
      if (!Array.isArray(json)) throw new Error('Format data tidak dikenali');
      terbaru = json;
      return json;
    })
    .finally(() => {
      sedangMuat = null;
    });
  return sedangMuat;
}

// Tampil langsung dengan data bawaan di aplikasi, lalu diperbarui dari Supabase.
// Kalau pembaruan gagal (misalnya DNS atau sinyal bermasalah), data bawaan tetap dipakai.
export default function usePejabat() {
  const [data, setData] = useState(terbaru || BAWAAN);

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

  return { data, loading: false, error: null };
}