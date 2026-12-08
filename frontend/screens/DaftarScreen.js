import { useMemo, useRef, useState } from 'react';
import { Animated, FlatList, Modal, Pressable, Text, TextInput, View } from 'react-native';
import usePejabat from '../hooks/usePejabat';
import StateView from '../components/StateView';
import PosterBesar from '../components/PosterBesar';
import { BG, HIJAU } from '../config';
import { teksCap } from '../utils';

const MERAH_TERANG = '#FF4D4D'; // merah yang terbaca di latar gelap
const URUTAN = ['A-Z', 'Nilai terbesar'];

const nilaiPejabat = (p) => Number(p.kerugian_negara || p.nilai_suap_gratifikasi || 0);

// Pembungkus yang mengecil sedikit saat ditekan
function Tekan({ onPress, style, skalaTekan = 0.94, children }) {
  const nilai = useRef(new Animated.Value(0)).current;
  const ubah = (ke) =>
    Animated.spring(nilai, { toValue: ke, friction: 7, tension: 220, useNativeDriver: true }).start();
  return (
    <Animated.View
      style={{ transform: [{ scale: nilai.interpolate({ inputRange: [0, 1], outputRange: [1, skalaTekan] }) }] }}
    >
      <Pressable onPress={onPress} onPressIn={() => ubah(1)} onPressOut={() => ubah(0)} style={style}>
        {children}
      </Pressable>
    </Animated.View>
  );
}

function Chip({ label, aktif, onPress }) {
  return (
    <View style={{ marginRight: 8, marginBottom: 8 }}>
      <Tekan
        onPress={onPress}
        style={{
          borderWidth: 1.5,
          borderColor: HIJAU,
          backgroundColor: aktif ? HIJAU : 'transparent',
          paddingHorizontal: 12,
          paddingVertical: 6,
        }}
      >
        <Text style={{ color: aktif ? '#000' : HIJAU, fontWeight: 'bold', fontSize: 12 }}>{label}</Text>
      </Tekan>
    </View>
  );
}

function BarisChip({ judul, daftar, pilihan, onPilih }) {
  return (
    <>
      <Text style={{ color: '#9DB8A6', fontSize: 11, letterSpacing: 1.5, marginBottom: 6 }}>{judul}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
        {daftar.map((d) => (
          <Chip key={d} label={d} aktif={pilihan === d} onPress={() => onPilih(d)} />
        ))}
      </View>
    </>
  );
}

export default function DaftarScreen() {
  const { data, loading, error } = usePejabat();
  const [cari, setCari] = useState('');
  const [status, setStatus] = useState('Semua');
  const [partai, setPartai] = useState('Semua');
  const [lembaga, setLembaga] = useState('Semua');
  const [urut, setUrut] = useState('A-Z');
  const [dipilih, setDipilih] = useState(null);

  const daftarStatus = useMemo(() => ['Semua', ...new Set(data.map((p) => p.status_hukum).filter(Boolean))], [data]);
  const daftarPartai = useMemo(() => ['Semua', ...new Set(data.map((p) => p.partai).filter(Boolean))], [data]);
  const daftarLembaga = useMemo(() => ['Semua', ...new Set(data.map((p) => p.lembaga_penegak).filter(Boolean))], [data]);

  const adaFilter =
    status !== 'Semua' || partai !== 'Semua' || lembaga !== 'Semua' || urut !== 'A-Z' || cari !== '';
  const aturUlang = () => {
    setCari('');
    setStatus('Semua');
    setPartai('Semua');
    setLembaga('Semua');
    setUrut('A-Z');
  };

  const hasil = useMemo(() => {
    const kata = cari.trim().toLowerCase();
    const disaring = data.filter((p) => {
      const cocokStatus = status === 'Semua' || p.status_hukum === status;
      const cocokPartai = partai === 'Semua' || p.partai === partai;
      const cocokLembaga = lembaga === 'Semua' || p.lembaga_penegak === lembaga;
      const cocokCari =
        kata === '' ||
        [p.nama_lengkap, p.jabatan_saat_kasus, p.jenis_kasus, p.partai].some((t) =>
          (t || '').toLowerCase().includes(kata)
        );
      return cocokStatus && cocokPartai && cocokLembaga && cocokCari;
    });
    return disaring.sort((a, b) =>
      urut === 'A-Z' ? a.nama_lengkap.localeCompare(b.nama_lengkap) : nilaiPejabat(b) - nilaiPejabat(a)
    );
  }, [data, cari, status, partai, lembaga, urut]);

  if (loading || error) return <StateView loading={loading} error={error} />;

  return (
    <View style={{ flex: 1, backgroundColor: BG, paddingHorizontal: 16, paddingTop: 12 }}>
      <TextInput
        value={cari}
        onChangeText={setCari}
        placeholder="Cari nama, jabatan, partai, atau kasus"
        placeholderTextColor="#6B8F78"
        style={{ borderWidth: 2, borderColor: HIJAU, color: '#FFFFFF', paddingHorizontal: 12, paddingVertical: 8, fontSize: 15, marginBottom: 12 }}
      />

      <BarisChip judul="STATUS HUKUM" daftar={daftarStatus} pilihan={status} onPilih={setStatus} />
      <BarisChip judul="PARTAI" daftar={daftarPartai} pilihan={partai} onPilih={setPartai} />
      <BarisChip judul="LEMBAGA PENEGAK" daftar={daftarLembaga} pilihan={lembaga} onPilih={setLembaga} />
      <BarisChip judul="URUTKAN" daftar={URUTAN} pilihan={urut} onPilih={setUrut} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <Text style={{ color: '#6B8F78', fontSize: 12 }}>
          {hasil.length} dari {data.length} pejabat
        </Text>
        {adaFilter && (
          <Tekan onPress={aturUlang} skalaTekan={0.92} style={{ paddingVertical: 4, paddingHorizontal: 6 }}>
            <Text style={{ color: HIJAU, fontSize: 12, fontWeight: 'bold', letterSpacing: 1 }}>ATUR ULANG</Text>
          </Tekan>
        )}
      </View>

      <FlatList
        data={hasil}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={{ color: '#C9DACF', marginTop: 20, textAlign: 'center' }}>
            Tidak ada hasil untuk pencarian ini.
          </Text>
        }
        renderItem={({ item }) => (
          <Tekan
            onPress={() => setDipilih(item)}
            skalaTekan={0.97}
            style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderColor: '#12301D' }}
          >
            <View style={{ flex: 1, paddingRight: 10 }}>
              <Text style={{ color: '#FFFFFF', fontSize: 17, fontWeight: 'bold' }}>{item.nama_lengkap}</Text>
              <Text numberOfLines={1} style={{ color: '#9DB8A6', fontSize: 13 }}>{item.jabatan_saat_kasus}</Text>
            </View>
            <View style={{ borderWidth: 2, borderColor: MERAH_TERANG, paddingHorizontal: 6, paddingVertical: 2, transform: [{ rotate: '-6deg' }] }}>
              <Text style={{ color: MERAH_TERANG, fontWeight: 'bold', fontSize: 11 }}>
                {teksCap(item).toUpperCase()}
              </Text>
            </View>
          </Tekan>
        )}
      />

      <Modal visible={dipilih !== null} animationType="slide" onRequestClose={() => setDipilih(null)}>
        {dipilih && <PosterBesar item={dipilih} onClose={() => setDipilih(null)} />}
      </Modal>
    </View>
  );
}