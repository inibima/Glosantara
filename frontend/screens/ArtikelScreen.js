import { useEffect, useState } from 'react';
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
      <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: 'bold', lineHeight: 24 }}>{artikel.judul}</Text>
      <Text style={{ color: '#9FBFAA', fontSize: 14, marginTop: 8, lineHeight: 20 }} numberOfLines={3}>
        {artikel.ringkasan}
      </Text>
      <Text style={{ color: '#6B8F78', fontSize: 12, marginTop: 10 }}>
        Diperbarui {tanggal(artikel.diperbarui_pada)}
      </Text>
    </Pressable>
  );
}

function Kategori({ kategori, onBuka }) {
  const kosong = !kategori.artikel || kategori.artikel.length === 0;
  return (
    <View style={{ marginBottom: 28 }}>
      <Text style={{ fontFamily: 'MetalMania_400Regular', fontSize: 28, color: HIJAU, marginBottom: 12 }}>
        {kategori.nama.toUpperCase()}
      </Text>
      {kosong ? (
        <View
          style={{
            borderWidth: 2,
            borderColor: '#6B8F78',
            borderStyle: 'dashed',
            paddingVertical: 22,
            alignItems: 'center',
          }}
        >
          <Text style={{ color: '#6B8F78', fontWeight: 'bold', letterSpacing: 2 }}>COMING SOON</Text>
        </View>
      ) : (
        kategori.artikel.map((a) => (
          <KartuArtikel key={a.id} artikel={a} onPress={() => onBuka({ ...a, kategoriNama: kategori.nama })} />
        ))
      )}
    </View>
  );
}

export default function ArtikelScreen({ onKembali }) {
  const { data } = useArtikel();
  const [terbuka, setTerbuka] = useState(null);
  const atas = (StatusBar.currentHeight || 24) + 8;

  // Tombol kembali Android: dari halaman baca balik ke daftar (dari daftar, ditangani App.js ke hub)
  useEffect(() => {
    if (!terbuka) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setTerbuka(null);
      return true;
    });
    return () => sub.remove();
  }, [terbuka]);

  if (terbuka) {
    return <ArtikelDetail artikel={terbuka} onKembali={() => setTerbuka(null)} />;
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
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        {data.map((k) => (
          <Kategori key={k.id} kategori={k} onBuka={setTerbuka} />
        ))}
      </ScrollView>
    </View>
  );
}