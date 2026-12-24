import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { BackHandler, Image, Linking, Modal, Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import { BG, HIJAU } from '../config';
import useIstilah from '../hooks/useIstilah';

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

// Bagian yang masuk slide berikutnya (kalau isi tidak muat di satu slide)
const SLIDE_2 = ['analisis', 'sumber', 'revisi'];

function tanggal(iso) {
  if (!iso) return '';
  const [t, b, h] = iso.slice(0, 10).split('-');
  return `${parseInt(h, 10)} ${BULAN[parseInt(b, 10) - 1]} ${t}`;
}

function bukaTautan(url) {
  Linking.openURL(url).catch(() => {});
}

const GAYA_ISI = { color: '#E6F2EA', fontSize: 16, lineHeight: 25 };

// **tebal** dan *miring* diubah jadi teks bersih + daftar rentang gaya
function urai(teks) {
  const hasil = [];
  let bersih = '';
  let pos = 0;
  const re = /\*\*(.+?)\*\*|\*(.+?)\*/g;
  let m;
  while ((m = re.exec(teks)) !== null) {
    bersih += teks.slice(pos, m.index);
    const isiGaya = m[1] !== undefined ? m[1] : m[2];
    hasil.push({
      mulai: bersih.length,
      akhir: bersih.length + isiGaya.length,
      tebal: m[1] !== undefined,
      miring: m[2] !== undefined,
    });
    bersih += isiGaya;
    pos = m.index + m[0].length;
  }
  bersih += teks.slice(pos);
  return { teks: bersih, gaya: hasil };
}

// "## " = sub-judul, "- " = butir daftar, "[GAMBAR-n]" = gambar di tempat itu, selain itu paragraf
function barisBagian(isi) {
  return isi
    .split('\n')
    .map((b) => b.trim())
    .filter((b) => b.length > 0)
    .map((b) => {
      const g = b.match(/^\[(GAMBAR-\d+)\]$/);
      if (g) return { gambarKode: g[1], sub: false, butir: false, teks: '', gaya: [] };
      if (b.startsWith('## ')) return { sub: true, butir: false, teks: b.slice(3), gaya: [] };
      const butir = b.startsWith('- ');
      const u = urai(butir ? b.slice(2) : b);
      return { sub: false, butir, teks: u.teks, gaya: u.gaya };
    });
}

// Cari kemunculan PERTAMA tiap istilah di seluruh artikel (urutan baca), lalu catat rentangnya per blok teks
function bangunPeta(blok, daftar) {
  const dipakai = new Set();
  const peta = {};
  const huruf = /[a-z0-9]/i;
  blok.forEach(({ kunci, teks }) => {
    const bawah = teks.toLowerCase();
    const kandidat = [];
    daftar.forEach((it, idx) => {
      if (dipakai.has(idx)) return;
      let terbaik = null;
      [it.kata, ...(it.alias || [])].filter(Boolean).forEach((k) => {
        const kb = k.toLowerCase();
        let dari = 0;
        while (true) {
          const i = bawah.indexOf(kb, dari);
          if (i === -1) break;
          const sebelum = i > 0 ? bawah[i - 1] : '';
          const sesudah = bawah[i + kb.length] || '';
          if (!huruf.test(sebelum) && !huruf.test(sesudah)) {
            const lebihBaik =
              !terbaik || i < terbaik.mulai || (i === terbaik.mulai && kb.length > terbaik.akhir - terbaik.mulai);
            if (lebihBaik) terbaik = { mulai: i, akhir: i + kb.length, idx };
            break;
          }
          dari = i + 1;
        }
      });
      if (terbaik) kandidat.push(terbaik);
    });
    kandidat.sort((a, b) => a.mulai - b.mulai);
    const hasil = [];
    let batas = 0;
    kandidat.forEach((c) => {
      if (c.mulai >= batas) {
        hasil.push(c);
        batas = c.akhir;
        dipakai.add(c.idx);
      }
    });
    if (hasil.length > 0) peta[kunci] = hasil;
  });
  return peta;
}

// Potongan teks biasa dengan nomor rujukan [n] yang bisa diketuk menuju sumber
function rujukan(teks, sumber, awal) {
  return teks.split(/(\[\d+\])/).map((p, i) => {
    const cocok = p.match(/^\[(\d+)\]$/);
    if (!cocok) return p;
    const s = sumber.find((x) => x.nomor === parseInt(cocok[1], 10));
    if (!s) return p;
    return (
      <Text key={`${awal}-${i}`} onPress={() => bukaTautan(s.url)} style={{ color: HIJAU, fontWeight: 'bold' }}>
        {p}
      </Text>
    );
  });
}

// Teks dengan nomor rujukan [n], istilah yang bisa diketuk, serta gaya tebal dan miring
function Teks({ isi, sumber, gaya, kunci, peta, daftarIstilah, onIstilah, rentangGaya }) {
  const rIst = (peta && kunci && peta[kunci]) || [];
  const rGaya = rentangGaya || [];
  const titik = new Set([0, isi.length]);
  rIst.forEach((r) => {
    titik.add(r.mulai);
    titik.add(r.akhir);
  });
  rGaya.forEach((r) => {
    titik.add(r.mulai);
    titik.add(r.akhir);
  });
  const urut = [...titik].filter((t) => t >= 0 && t <= isi.length).sort((a, b) => a - b);

  const isiTeks = [];
  for (let n = 0; n < urut.length - 1; n += 1) {
    const a = urut[n];
    const b = urut[n + 1];
    if (b <= a) continue;
    const potong = isi.slice(a, b);
    const ist = rIst.find((r) => a >= r.mulai && b <= r.akhir);
    const g = rGaya.filter((r) => a >= r.mulai && b <= r.akhir);
    const gayaSegmen = {};
    if (g.some((x) => x.tebal)) gayaSegmen.fontWeight = 'bold';
    if (g.some((x) => x.miring)) gayaSegmen.fontStyle = 'italic';
    if (ist) {
      gayaSegmen.color = '#CFF7DD';
      gayaSegmen.textDecorationLine = 'underline';
      gayaSegmen.textDecorationStyle = 'dashed';
      gayaSegmen.textDecorationColor = HIJAU;
    }
    isiTeks.push(
      <Text
        key={`s${n}`}
        style={gayaSegmen}
        onPress={ist ? () => onIstilah && onIstilah(daftarIstilah[ist.idx]) : undefined}
      >
        {rujukan(potong, sumber, `s${n}`)}
      </Text>
    );
  }
  return <Text style={gaya}>{isiTeks}</Text>;
}

// Gambar disembunyikan kalau file_url masih kosong
function Gambar({ g, sumber }) {
  if (!g.file_url) return null;
  const [a, b] = g.rasio.split(':').map(Number);
  const kecil = { color: '#6B8F78', fontSize: 12, marginTop: 4 };
  return (
    <View style={{ marginVertical: 14 }}>
      <Image
        source={{ uri: g.file_url }}
        accessibilityLabel={g.teks_alt || g.keterangan || ''}
        style={{ width: '100%', aspectRatio: a / b, backgroundColor: '#0A1F12' }}
        resizeMode="cover"
      />
      {g.keterangan ? (
        <Teks isi={g.keterangan} sumber={sumber} gaya={{ color: '#9FBFAA', fontSize: 13, marginTop: 6, fontStyle: 'italic' }} />
      ) : null}
      {g.kredit || g.lisensi ? <Text style={kecil}>{[g.kredit, g.lisensi].filter(Boolean).join(' · ')}</Text> : null}
    </View>
  );
}

function IsiBagian({ isi, sumber, kunci, peta, daftarIstilah, onIstilah, gambar }) {
  return barisBagian(isi).map((b, i) => {
    if (b.gambarKode) {
      const g = (gambar || []).find((x) => x.kode === b.gambarKode);
      return g ? <Gambar key={i} g={g} sumber={sumber} /> : null;
    }
    if (b.sub) {
      return (
        <Text
          key={i}
          style={{ color: HIJAU, fontSize: 18, fontWeight: 'bold', lineHeight: 26, marginTop: 14, marginBottom: 8 }}
        >
          {b.teks}
        </Text>
      );
    }
    const teks = (
      <Teks
        isi={b.teks} sumber={sumber} gaya={GAYA_ISI} rentangGaya={b.gaya}
        kunci={`${kunci}-${i}`} peta={peta} daftarIstilah={daftarIstilah} onIstilah={onIstilah}
      />
    );
    return b.butir ? (
      <View key={i} style={{ flexDirection: 'row', marginBottom: 8, paddingRight: 8 }}>
        <Text style={{ ...GAYA_ISI, color: HIJAU, marginRight: 10 }}>•</Text>
        <View style={{ flex: 1 }}>{teks}</View>
      </View>
    ) : (
      <View key={i} style={{ marginBottom: 12 }}>{teks}</View>
    );
  });
}

function JudulBagian({ children }) {
  return (
    <Text style={{ fontFamily: 'MetalMania_400Regular', fontSize: 26, color: HIJAU, marginTop: 26, marginBottom: 10 }}>
      {children}
    </Text>
  );
}

// Daftar artikel lain di akhir artikel
function BacaJuga({ daftar, onBuka }) {
  if (!daftar || daftar.length === 0 || !onBuka) return null;
  return (
    <View>
      <JudulBagian>Baca juga</JudulBagian>
      {daftar.map((a) => (
        <Pressable
          key={a.id}
          onPress={() => onBuka(a)}
          style={({ pressed }) => ({
            borderWidth: 2,
            borderColor: HIJAU,
            padding: 14,
            marginBottom: 10,
            backgroundColor: pressed ? 'rgba(0,240,80,0.16)' : 'rgba(0,240,80,0.06)',
          })}
        >
          <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 11 }}>
            {(a.kategoriNama || '').toUpperCase()}
          </Text>
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 'bold', lineHeight: 22, marginTop: 4 }}>
            {a.judul}
          </Text>
          <Text style={{ color: '#9FBFAA', fontSize: 13, marginTop: 6, lineHeight: 19 }} numberOfLines={2}>
            {a.ringkasan}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export default function ArtikelDetail({ artikel, onKembali, bacaJuga, onBukaArtikel }) {
  const scrollRef = useRef(null);
  const posisi = useRef({});
  const tujuan = useRef(null);
  const [halaman, setHalaman] = useState(1);
  const [tinggiLayar, setTinggiLayar] = useState(0);
  const [tinggiSlide1, setTinggiSlide1] = useState(0);
  const [istilahTerbuka, setIstilahTerbuka] = useState(null);
  const daftarIstilah = useIstilah();
  const atas = (StatusBar.currentHeight || 24) + 8;

  const bagian = [...(artikel.bagian || [])].sort((a, b) => a.urutan - b.urutan);
  const sumber = [...(artikel.sumber || [])].sort((a, b) => a.nomor - b.nomor);
  const infobox = [...(artikel.infobox || [])].sort((a, b) => a.urutan - b.urutan);
  const gambar = artikel.gambar || [];
  const sampul = gambar.find((g) => g.posisi === 'sampul');

  // Gambar yang sudah dipasang di tengah teks lewat penanda [GAMBAR-n] tidak ditampilkan lagi di akhir bagian
  const kodeDalamTeks = new Set();
  bagian.forEach((b) =>
    barisBagian(b.isi).forEach((l) => {
      if (l.gambarKode) kodeDalamTeks.add(l.gambarKode);
    })
  );
  const gambarSetelah = (urutan) =>
    gambar.filter(
      (g) => g.posisi === 'setelah_bagian' && g.setelah_bagian === urutan && !kodeDalamTeks.has(g.kode)
    );

  // Hanya catatan revisi bertanda penting (tampilkan = true) yang ditampilkan
  const revisi = [...(artikel.revisi || [])]
    .filter((r) => r.tampilkan === true)
    .sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  // Slide 1: semua bagian kecuali analisis. Analisis Glosantara (opini) wajib ada di slide berikutnya.
  const bagianUtama = bagian.filter((b) => b.jenis !== 'analisis');
  const analisis = bagian.find((b) => b.jenis === 'analisis') || null;

  // Peta istilah: hanya kemunculan pertama per artikel (urutan baca: infobox, ringkasan, bagian, analisis)
  const peta = useMemo(() => {
    const blok = [];
    infobox.forEach((r) => blok.push({ kunci: `i-${r.id}`, teks: r.nilai || '' }));
    blok.push({ kunci: 'ringkasan', teks: artikel.ringkasan || '' });
    bagianUtama.forEach((b) =>
      barisBagian(b.isi).forEach((l, i) => {
        if (!l.sub && !l.gambarKode) blok.push({ kunci: `b-${b.urutan}-${i}`, teks: l.teks });
      })
    );
    if (analisis) {
      barisBagian(analisis.isi).forEach((l, i) => {
        if (!l.sub && !l.gambarKode) blok.push({ kunci: `a-${i}`, teks: l.teks });
      });
    }
    return bangunPeta(blok, daftarIstilah);
  }, [artikel, daftarIstilah]);

  const daftarIsi = [
    ...bagianUtama.map((b) => ({ kunci: `b-${b.urutan}`, judul: b.judul })),
    { kunci: 'analisis', judul: 'Analisis Glosantara (opini)' },
    { kunci: 'sumber', judul: 'Sumber' },
    ...(revisi.length > 0 ? [{ kunci: 'revisi', judul: 'Riwayat revisi' }] : []),
  ];

  // Slide berikutnya dipakai hanya bila isi slide 1 lebih tinggi dari layar
  const terukur = tinggiLayar > 0 && tinggiSlide1 > 0;
  const terpisah = terukur && tinggiSlide1 > tinggiLayar;
  const tampilSlide2 = terukur && (terpisah ? halaman === 2 : true);
  const tampilSlide1 = !(terpisah && halaman === 2);
  const offsetSlide2 = terpisah ? 0 : tinggiSlide1;

  const catat = (kunci, offset = 0) => (e) => {
    posisi.current[kunci] = e.nativeEvent.layout.y + offset;
  };
  const geser = (kunci) => {
    const y = posisi.current[kunci];
    if (y != null && scrollRef.current) scrollRef.current.scrollTo({ y: Math.max(0, y - 8), animated: true });
  };
  const lompat = (kunci) => {
    if (terpisah && halaman === 1 && SLIDE_2.includes(kunci)) {
      tujuan.current = kunci;
      setHalaman(2);
      return;
    }
    if (terpisah && halaman === 2 && !SLIDE_2.includes(kunci)) {
      tujuan.current = kunci;
      setHalaman(1);
      return;
    }
    geser(kunci);
  };

  // Ganti slide: kembali ke atas, atau langsung ke bagian yang dituju dari daftar isi
  useEffect(() => {
    const k = tujuan.current;
    tujuan.current = null;
    if (k) {
      const t = setTimeout(() => geser(k), 120);
      return () => clearTimeout(t);
    }
    if (scrollRef.current) scrollRef.current.scrollTo({ y: 0, animated: false });
  }, [halaman]);

  // Tombol kembali Android: dari slide 2 ke slide 1 dulu
  useEffect(() => {
    if (halaman !== 2) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setHalaman(1);
      return true;
    });
    return () => sub.remove();
  }, [halaman]);

  // Tombol kembali Android: tutup pop-up istilah dulu
  useEffect(() => {
    if (!istilahTerbuka) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setIstilahTerbuka(null);
      return true;
    });
    return () => sub.remove();
  }, [istilahTerbuka]);

  const bukaIstilah = (it) => {
    if (it) setIstilahTerbuka(it);
  };

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <View
        style={{
          paddingTop: atas,
          paddingHorizontal: 16,
          paddingBottom: 12,
          flexDirection: 'row',
          alignItems: 'center',
          borderBottomWidth: 2,
          borderBottomColor: HIJAU,
        }}
      >
        <Pressable onPress={onKembali} hitSlop={12}>
          <Text style={{ color: HIJAU, fontSize: 30, marginRight: 14 }}>‹</Text>
        </Pressable>
        <Text style={{ fontFamily: 'MetalMania_400Regular', fontSize: 26, color: HIJAU }}>ARTIKEL</Text>
      </View>

      <ScrollView
        ref={scrollRef}
        onLayout={(e) => setTinggiLayar(e.nativeEvent.layout.height)}
        contentContainerStyle={{ paddingBottom: 60 }}
      >
        {/* ===== SLIDE 1: isi utama ===== */}
        <View
          onLayout={(e) => {
            const h = e.nativeEvent.layout.height;
            if (h > 0) setTinggiSlide1(h);
          }}
          style={{ padding: 16, display: tampilSlide1 ? 'flex' : 'none' }}
        >
          <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 13 }}>
            {(artikel.kategoriNama || '').toUpperCase()}
          </Text>
          <Text style={{ color: '#FFFFFF', fontSize: 28, fontWeight: 'bold', lineHeight: 36, marginTop: 6 }}>
            {artikel.judul}
          </Text>
          <Text style={{ color: '#6B8F78', fontSize: 12, marginTop: 8, lineHeight: 18 }}>
            Terbit {tanggal(artikel.terbit_pada)} · Diperbarui {tanggal(artikel.diperbarui_pada)} · v{artikel.versi}
          </Text>

          {sampul ? <Gambar g={sampul} sumber={sumber} /> : null}

          {infobox.length > 0 ? (
            <View style={{ borderWidth: 2, borderColor: HIJAU, marginTop: 18 }}>
              {infobox.map((r, i) => (
                <View
                  key={r.id}
                  style={{
                    flexDirection: 'row',
                    padding: 10,
                    borderTopWidth: i === 0 ? 0 : 1,
                    borderTopColor: '#1F4D30',
                  }}
                >
                  <Text style={{ color: HIJAU, fontWeight: 'bold', fontSize: 13, width: '34%', paddingRight: 8 }}>
                    {r.label}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Teks
                      isi={r.nilai} sumber={sumber} gaya={{ color: '#E6F2EA', fontSize: 13, lineHeight: 19 }}
                      kunci={`i-${r.id}`} peta={peta} daftarIstilah={daftarIstilah} onIstilah={bukaIstilah}
                    />
                  </View>
                </View>
              ))}
            </View>
          ) : null}

          <View style={{ borderLeftWidth: 4, borderLeftColor: HIJAU, paddingLeft: 12, marginTop: 20 }}>
            <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 12 }}>RINGKASAN</Text>
            <View style={{ marginTop: 6 }}>
              <Teks
                isi={artikel.ringkasan || ''} sumber={sumber} gaya={GAYA_ISI}
                kunci="ringkasan" peta={peta} daftarIstilah={daftarIstilah} onIstilah={bukaIstilah}
              />
            </View>
          </View>

          <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 12, marginTop: 24 }}>
            DAFTAR ISI
          </Text>
          {daftarIsi.map((d, i) => (
            <Pressable key={d.kunci} onPress={() => lompat(d.kunci)} style={{ paddingVertical: 6 }}>
              <Text style={{ color: '#E6F2EA', fontSize: 15 }}>
                {i + 1}. <Text style={{ color: HIJAU }}>{d.judul}</Text>
              </Text>
            </Pressable>
          ))}

          {bagianUtama.map((b) => (
            <Fragment key={b.urutan}>
              <View onLayout={catat(`b-${b.urutan}`)}>
                <JudulBagian>{b.judul}</JudulBagian>
                <IsiBagian
                  isi={b.isi} sumber={sumber} gambar={gambar}
                  kunci={`b-${b.urutan}`} peta={peta} daftarIstilah={daftarIstilah} onIstilah={bukaIstilah}
                />
              </View>
              {gambarSetelah(b.urutan).map((g) => (
                <Gambar key={g.id} g={g} sumber={sumber} />
              ))}
            </Fragment>
          ))}

          {terpisah && halaman === 1 ? (
            <Pressable
              onPress={() => setHalaman(2)}
              style={{ borderWidth: 2, borderColor: HIJAU, paddingVertical: 14, alignItems: 'center', marginTop: 30 }}
            >
              <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 1 }}>
                LANJUT: ANALISIS, SUMBER ›
              </Text>
            </Pressable>
          ) : null}
        </View>

        {/* ===== SLIDE BERIKUTNYA: analisis, sumber, riwayat revisi, baca juga ===== */}
        {tampilSlide2 ? (
          <View style={{ padding: 16 }}>
            {terpisah ? (
              <Pressable onPress={() => setHalaman(1)} hitSlop={8} style={{ marginBottom: 4 }}>
                <Text style={{ color: HIJAU, fontWeight: 'bold' }}>‹ KEMBALI KE ARTIKEL</Text>
              </Pressable>
            ) : null}

            <View onLayout={catat('analisis', offsetSlide2)}>
              <JudulBagian>Analisis Glosantara (opini)</JudulBagian>
              {analisis ? (
                <Fragment>
                  <View style={{ borderLeftWidth: 4, borderLeftColor: '#E0B040', paddingLeft: 12 }}>
                    <Text style={{ color: '#E0B040', fontSize: 12, fontWeight: 'bold', marginBottom: 6 }}>
                      Bagian ini pandangan Glosantara, bukan temuan riset.
                    </Text>
                    <IsiBagian
                      isi={analisis.isi} sumber={sumber} gambar={gambar}
                      kunci="a" peta={peta} daftarIstilah={daftarIstilah} onIstilah={bukaIstilah}
                    />
                  </View>
                  {gambarSetelah(analisis.urutan).map((g) => (
                    <Gambar key={g.id} g={g} sumber={sumber} />
                  ))}
                </Fragment>
              ) : (
                <View style={{ borderWidth: 2, borderColor: '#6B8F78', borderStyle: 'dashed', paddingVertical: 20, alignItems: 'center' }}>
                  <Text style={{ color: '#6B8F78', fontWeight: 'bold', letterSpacing: 2 }}>COMING SOON</Text>
                </View>
              )}
            </View>

            <View onLayout={catat('sumber', offsetSlide2)}>
              <JudulBagian>Sumber</JudulBagian>
              {sumber.map((s) => (
                <Pressable key={s.id} onPress={() => bukaTautan(s.url)} style={{ paddingVertical: 6 }}>
                  <Text style={{ color: '#E6F2EA', fontSize: 14, lineHeight: 20 }}>
                    {s.nomor}. <Text style={{ color: HIJAU, textDecorationLine: 'underline' }}>{s.judul}</Text>
                  </Text>
                </Pressable>
              ))}
            </View>

            {revisi.length > 0 ? (
              <View onLayout={catat('revisi', offsetSlide2)}>
                <JudulBagian>Riwayat revisi</JudulBagian>
                {revisi.map((r) => (
                  <Text key={r.id} style={{ color: '#9FBFAA', fontSize: 14, lineHeight: 21, marginBottom: 4 }}>
                    v{r.versi} · {tanggal(r.tanggal)} — {r.catatan}
                  </Text>
                ))}
              </View>
            ) : null}

            <BacaJuga daftar={bacaJuga} onBuka={onBukaArtikel} />
          </View>
        ) : null}
      </ScrollView>

      {/* ===== Pop-up definisi istilah ===== */}
      <Modal
        visible={!!istilahTerbuka}
        transparent
        animationType="fade"
        onRequestClose={() => setIstilahTerbuka(null)}
      >
        <Pressable
          onPress={() => setIstilahTerbuka(null)}
          style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.65)', justifyContent: 'center', padding: 24 }}
        >
          <Pressable
            onPress={() => {}}
            style={{ backgroundColor: BG, borderWidth: 2, borderColor: HIJAU, padding: 18 }}
          >
            <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 12 }}>ISTILAH</Text>
            <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginTop: 4 }}>
              {istilahTerbuka ? istilahTerbuka.kata : ''}
            </Text>
            <Text style={{ ...GAYA_ISI, marginTop: 10 }}>
              {istilahTerbuka ? istilahTerbuka.definisi : ''}
            </Text>
            <Pressable
              onPress={() => setIstilahTerbuka(null)}
              style={{ borderWidth: 2, borderColor: HIJAU, paddingVertical: 10, alignItems: 'center', marginTop: 18 }}
            >
              <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 1 }}>TUTUP</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}