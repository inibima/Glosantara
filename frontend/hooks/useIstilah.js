import { useEffect, useState } from 'react';
import { SUPABASE_KEY, SUPABASE_URL } from '../config';
import bawaan from '../data/istilah.json';

// Tampil dulu dari salinan bawaan (offline), lalu diperbarui dari Supabase di latar belakang.
// Kalau gagal, diam saja dan tetap memakai salinan bawaan.
export default function useIstilah() {
  const [daftar, setDaftar] = useState(bawaan);

  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch(`${SUPABASE_URL}/rest/v1/istilah?select=kata,alias,definisi&order=id`, {
          headers: { apikey: SUPABASE_KEY },
        });
        if (!r.ok) return;
        const d = await r.json();
        if (!batal && Array.isArray(d) && d.length > 0) setDaftar(d);
      } catch (e) {
        // abaikan, pakai salinan bawaan
      }
    })();
    return () => {
      batal = true;
    };
  }, []);

  return daftar;
}