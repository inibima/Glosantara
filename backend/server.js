require('dotenv').config();
const express = require('express');
const https = require('https');
const pool = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;
const USER_AGENT = 'GlosantaraApp/1.0 (aplikasi edukasi; dibuat oleh Glosantara)';

const QUERY_PEJABAT = `
  SELECT pk.*,
    COALESCE((
      SELECT json_agg(json_build_object('nama_pasal', pd.nama_pasal, 'jenis_pasal', pd.jenis_pasal) ORDER BY pd.nama_pasal)
      FROM pasal_dikenakan pd WHERE pd.kasus_id = pk.id
    ), '[]'::json) AS pasal,
    COALESCE((
      SELECT json_agg(json_build_object('nama_media', sb.nama_media, 'url_berita', sb.url_berita, 'tanggal_terbit', sb.tanggal_terbit) ORDER BY sb.tanggal_terbit)
      FROM sumber_berita sb WHERE sb.kasus_id = pk.id
    ), '[]'::json) AS sumber
  FROM pejabat_kasus pk
  ORDER BY pk.nama_lengkap ASC
`;

app.get('/api/pejabat', async (req, res) => {
  try {
    const hasil = await pool.query(QUERY_PEJABAT);
    res.json(hasil.rows);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
});

app.get('/api/pengaturan', async (req, res) => {
  try {
    const hasil = await pool.query('SELECT kunci, nilai FROM pengaturan');
    const pengaturan = {};
    hasil.rows.forEach((baris) => {
      pengaturan[baris.kunci] = baris.nilai === 'true';
    });
    res.json(pengaturan);
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ error: 'Gagal mengambil pengaturan' });
  }
});

// Meneruskan foto dari Wikimedia Commons dengan User-Agent yang benar,
// karena Wikimedia menolak permintaan langsung dari aplikasi mobile (403).
function teruskanFoto(url, res, sisaRedirect = 3) {
  https
    .get(url, { headers: { 'User-Agent': USER_AGENT } }, (wikiRes) => {
      if ([301, 302, 303, 307, 308].includes(wikiRes.statusCode) && wikiRes.headers.location && sisaRedirect > 0) {
        teruskanFoto(wikiRes.headers.location, res, sisaRedirect - 1);
        return;
      }
      if (wikiRes.statusCode !== 200) {
        res.status(502).end();
        return;
      }
      res.setHeader('Content-Type', wikiRes.headers['content-type'] || 'image/jpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      wikiRes.pipe(res);
    })
    .on('error', () => res.status(502).end());
}

app.get('/api/foto', (req, res) => {
  const url = req.query.url;
  const diizinkan = typeof url === 'string' && /^https:\/\/(commons|upload)\.wikimedia\.org\//.test(url);
  if (!diizinkan) {
    res.status(400).end();
    return;
  }
  teruskanFoto(url, res);
});

app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});