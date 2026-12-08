const pool = require('./db');

async function tes() {
  try {
    const hasil = await pool.query('SELECT NOW()');
    console.log('Koneksi berhasil:', hasil.rows[0]);
  } catch (err) {
    console.error('Koneksi gagal:', err.message);
  } finally {
    await pool.end();
  }
}

tes();