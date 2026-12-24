import { useEffect, useMemo, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import useArtikel from '../hooks/useArtikel';
import ArtikelDetail from './ArtikelDetail';
import { BG, HIJAU } from '../config';

const BULAN = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

function tanggal(iso) {
  if (!iso) return '';
  const [t, b, h] = iso.slice(0, 10).split('-');
  return `${parseInt(h, 10)} ${BULAN[parseInt(b, 10) - 1]} ${t}`;
}

// Chip pilihan kategori
function Chip({ label, aktif, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={{
        borderWidth: 2,
        borderColor: HIJAU,
        backgroundColor: aktif ? HIJAU : 'transparent',
        paddingHorizontal: 14,
        paddingVertical: 7,
        marginRight: 8,
      }}
    >
      <Text style={{ color: aktif ? BG : HIJAU, fontWeight: 'bold', letterSpacing: 1, fontSize: 13 }}>
        {label.toUpperCase()}
      </Text>
    </Pressable>
  );
}

// Kartu biasa di daftar
function KartuArtikel({ artikel, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        borderWidth: 2,
        borderColor: HIJAU,
        padding: 16,
        marginBottom: 12,
        backgroundColor: pressed ? 'rgba(0,240,80,0.16)' : 'rgba(0,240,80,0.06)',
      })}
    >
      <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 11 }}>
        {(artikel.kategoriNama || '').toUpperCase()}
      </Text>
      <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', lineHeight: 24, marginTop: 4 }}>
        {artikel.judul}
      </Text>
      <Text style={{ color: '#9FBFAA', fontSize: 14, marginTop: 8, lineHeight: 20 }} numberOfLines={3}>
        {artikel.ringkasan}
      </Text>
      <Text style={{ color: '#6B8F78', fontSize: 12, marginTop: 10 }}>
        Diperbarui {tanggal(artikel.diperbarui_pada)}
      </Text>
    </Pressable>
  );
}

// Kartu besar untuk artikel unggulan
function KartuUnggulan({ artikel, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        borderWidth: 3,
        borderColor: HIJAU,
        padding: 18,
        marginBottom: 20,
        backgroundColor: pressed ? 'rgba(0,240,80,0.20)' : 'rgba(0,240,80,0.10)',
      })}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ backgroundColor: HIJAU, paddingHorizontal: 8, paddingVertical: 3, marginRight: 10 }}>
          <Text style={{ color: BG, fontWeight: 'bold', letterSpacing: 2, fontSize: 11 }}>UNGGULAN</Text>
        </View>
        <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 11 }}>
          {(artikel.kategoriNama || '').toUpperCase()}
        </Text>
      </View>
      <Text style={{ color: '#FFFFFF', fontSize: 24, fontWeight: 'bold', lineHeight: 31, marginTop: 10 }}>
        {artikel.judul}
      </Text>
      <Text style={{ color: '#C5DDCD', fontSize: 15, marginTop: 10, lineHeight: 22 }} numberOfLines={4}>
        {artikel.ringkasan}
      </Text>
      <Text style={{ color: '#6B8F78', fontSize: 12, marginTop: 12 }}>
        Diperbarui {tanggal(artikel.diperbarui_pada)}
      </Text>
    </Pressable>
  );
}

function ComingSoon() {
  return (
    <View
      style={{
        borderWidth: 2,
        borderColor: '#6B8F78',
        borderStyle: 'dashed',
        paddingVertical: 26,
        alignItems: 'center',
      }}
    >
      <Text style={{ color: '#6B8F78', fontWeight: 'bold', letterSpacing: 2 }}>COMING SOON</Text>
    </View>
  );
}

export default function ArtikelScreen({ onKembali }) {
  const { data } = useArtikel();
  const [terbuka, setTerbuka] = useState(null);
  const [pilih, setPilih] = useState('semua');
  const atas = (StatusBar.currentHeight || 24) + 8;

  // Semua artikel dijadikan satu daftar, terbaru di atas
  const semua = useMemo(() => {
    const daftar = [];
    (data || []).forEach((k) => {
      (k.artikel || []).forEach((a) => daftar.push({ ...a, kategoriNama: k.nama, kategoriId: k.id }));
    });
    daftar.sort((a, b) => (b.terbit_pada || '').localeCompare(a.terbit_pada || ''));
    return daftar;
  }, [data]);

  const terlihat = pilih === 'semua' ? semua : semua.filter((a) => a.kategoriId === pilih);
  const unggulan = terlihat.find((a) => a.unggulan === true) || null;
  const lainnya = terlihat.filter((a) => !unggulan || a.id !== unggulan.id);

  // Tombol kembali Android: dari halaman baca balik ke daftar (dari daftar, ditangani App.js ke hub)
  useEffect(() => {
    if (!terbuka) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTerbuka(null);
      return true;
    });
    return () => sub.remove();
  }, [terbuka]);

  if (terbuka) {
    // Daftar "Baca juga": artikel lain, terbaru dulu, paling banyak 3
    const bacaJuga = semua.filter((a) => a.id !== terbuka.id).slice(0, 3);
    return (
      <ArtikelDetail
        key={terbuka.id}
        artikel={terbuka}
        bacaJuga={bacaJuga}
        onBukaArtikel={setTerbuka}
        onKembali={() => setTerbuka(null)}
      />
    );
  }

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

      {/* Chip kategori */}
      <View style={{ paddingVertical: 12 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16 }}>
          <Chip label="Semua" aktif={pilih === 'semua'} onPress={() => setPilih('semua')} />
          {(data || []).map((k) => (
            <Chip key={k.id} label={k.nama} aktif={pilih === k.id} onPress={() => setPilih(k.id)} />
          ))}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={{ padding: 16, paddingTop: 4, paddingBottom: 40 }}>
        {terlihat.length === 0 ? (
          <ComingSoon />
        ) : (
          <>
            {unggulan ? <KartuUnggulan artikel={unggulan} onPress={() => setTerbuka(unggulan)} /> : null}
            {lainnya.map((a) => (
              <KartuArtikel key={a.id} artikel={a} onPress={() => setTerbuka(a)} />
            ))}
          </>
        )}
      </ScrollView>
    </View>
  );
}