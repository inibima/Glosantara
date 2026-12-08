import { useEffect, useRef } from 'react';
import { Animated, Easing, Linking, Pressable, ScrollView, StatusBar, Text, View } from 'react-native';
import Cap from './Cap';
import Foto from './Foto';
import { BG, HIJAU, KERTAS, TINTA } from '../config';
import { rupiah, tanggal, teksCap } from '../utils';

const CAP_TURUN = 10;
const WARNA_LINK = '#0A5C2A'; // hijau tua, terbaca di atas kertas

function Baris({ label, nilai }) {
  if (!nilai) return null;
  return (
    <View style={{ marginTop: 10 }}>
      <Text style={{ color: TINTA, fontSize: 11, letterSpacing: 1.5 }}>{label}</Text>
      <Text style={{ color: TINTA, fontSize: 14, marginTop: 2 }}>{nilai}</Text>
    </View>
  );
}

function Bagian({ judul, children }) {
  return (
    <View style={{ marginTop: 14, borderTopWidth: 1, borderColor: TINTA, paddingTop: 10 }}>
      <Text style={{ color: TINTA, fontSize: 11, letterSpacing: 1.5 }}>{judul}</Text>
      {children}
    </View>
  );
}

// Memunculkan isi dengan memudar dan naik pelan, setelah jeda tertentu
function Muncul({ jeda = 0, children }) {
  const nilai = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(nilai, {
      toValue: 1,
      duration: 400,
      delay: jeda,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [nilai, jeda]);
  return (
    <Animated.View
      style={{
        opacity: nilai,
        transform: [{ translateY: nilai.interpolate({ inputRange: [0, 1], outputRange: [14, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

export default function PosterBesar({ item, onClose }) {
  const atas = (StatusBar.currentHeight || 0) + 12;
  const punyaKerugian = item.kerugian_negara != null;
  const label = punyaKerugian ? 'KERUGIAN NEGARA' : 'NILAI SUAP / GRATIFIKASI';
  const nilai = punyaKerugian ? item.kerugian_negara : item.nilai_suap_gratifikasi;
  const tahun =
    item.tahun_kejadian_mulai === item.tahun_kejadian_selesai
      ? String(item.tahun_kejadian_mulai)
      : `${item.tahun_kejadian_mulai} - ${item.tahun_kejadian_selesai}`;
  const daftarPasal = item.pasal || [];
  const daftarSumber = item.sumber || [];
  const usia = item.tahun_lahir ? new Date().getFullYear() - item.tahun_lahir : null;
  const tahunLahir = item.tahun_lahir ? `${item.tahun_lahir} (sekitar ${usia} tahun)` : null;
  const punyaPutusan = item.tautan_putusan && item.tautan_putusan.startsWith('http');

  // Animasi masuk poster: naik, memudar, dan sedikit membesar
  const masuk = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(masuk, {
      toValue: 1,
      duration: 450,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [masuk]);

  return (
    <View style={{ flex: 1, backgroundColor: BG, paddingTop: atas }}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      <View style={{ alignItems: 'flex-end', paddingHorizontal: 16, marginBottom: 10 }}>
        <Pressable onPress={onClose} style={{ borderWidth: 2, borderColor: HIJAU, paddingHorizontal: 14, paddingVertical: 6 }}>
          <Text style={{ color: HIJAU, fontWeight: 'bold' }}>TUTUP</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 40 }}>
        <Animated.View
          style={{
            backgroundColor: KERTAS,
            borderWidth: 4,
            borderColor: TINTA,
            padding: 14,
            opacity: masuk,
            transform: [
              { translateY: masuk.interpolate({ inputRange: [0, 1], outputRange: [40, 0] }) },
              { scale: masuk.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] }) },
            ],
          }}
        >
          <Text style={{ fontFamily: 'MetalMania_400Regular', fontSize: 26, color: TINTA, textAlign: 'center' }}>
            TERPIDANA KORUPSI
          </Text>

          <View style={{ height: 200, zIndex: 2, borderWidth: 3, borderColor: TINTA, marginTop: 10, marginBottom: 30, backgroundColor: '#D6C494' }}>
            <Foto uri={item.foto_url} teksKosong="FOTO BELUM TERSEDIA" ukuranTeks={12} />
           <Cap teks={teksCap(item)} ukuran={20} miring="-12deg" turun={CAP_TURUN} animasi jeda={600} />
          </View>

          <Text style={{ fontFamily: 'PirataOne_400Regular', fontSize: 34, lineHeight: 38, color: TINTA, textAlign: 'center' }}>
            {item.nama_lengkap.toUpperCase()}
          </Text>
          {item.foto_kredit ? (
            <Text style={{ color: TINTA, fontSize: 10, fontStyle: 'italic', textAlign: 'center', marginTop: 4, marginBottom: 8 }}>
              {item.foto_kredit}
            </Text>
          ) : null}

          <Muncul jeda={200}>
            <View style={{ borderTopWidth: 2, borderBottomWidth: 2, borderColor: TINTA, paddingVertical: 6, alignItems: 'center' }}>
              <Text style={{ color: TINTA, fontSize: 11, letterSpacing: 2 }}>{label}</Text>
              <Text style={{ fontFamily: 'PirataOne_400Regular', fontSize: 28, color: TINTA }}>
                {nilai != null ? rupiah(nilai) : '-'}
              </Text>
            </View>
          </Muncul>

          <Muncul jeda={350}>
            <Baris label="JABATAN SAAT KASUS" nilai={item.jabatan_saat_kasus} />
            <Baris label="PARTAI" nilai={item.partai} />
            <Baris label="TAHUN LAHIR" nilai={tahunLahir} />
            <Baris label="STATUS HUKUM" nilai={item.status_hukum} />
            <Baris label="VONIS" nilai={item.vonis_hukuman} />
            <Baris label="DENDA" nilai={item.denda != null ? rupiah(item.denda) : null} />
            <Baris label="CATATAN VONIS" nilai={item.catatan_vonis} />
            <Baris label="KASUS" nilai={item.jenis_kasus} />
            <Baris label="INSTANSI" nilai={item.instansi} />
            <Baris label="LEMBAGA PENEGAK" nilai={item.lembaga_penegak} />
            <Baris label="TAHUN KEJADIAN" nilai={tahun} />
            <Baris label="DITETAPKAN TERSANGKA" nilai={tanggal(item.tanggal_penetapan_tersangka)} />
            <Baris label="MODUS OPERANDI" nilai={item.modus_operandi} />
          </Muncul>

          {daftarPasal.length > 0 && (
            <Muncul jeda={500}>
              <Bagian judul="PASAL YANG DIKENAKAN">
                {daftarPasal.map((p, i) => (
                  <Text key={i} style={{ color: TINTA, fontSize: 13, lineHeight: 19, marginTop: 6 }}>
                    {i + 1}. {p.nama_pasal}
                  </Text>
                ))}
              </Bagian>
            </Muncul>
          )}

          {daftarSumber.length > 0 && (
            <Muncul jeda={650}>
              <Bagian judul="SUMBER BERITA">
                {daftarSumber.map((s, i) => (
                  <Pressable
                    key={i}
                    onPress={() => Linking.openURL(s.url_berita).catch(() => {})}
                    style={{ marginTop: 8 }}
                  >
                    <Text style={{ color: WARNA_LINK, fontSize: 14, fontWeight: 'bold', textDecorationLine: 'underline' }}>
                      {s.nama_media}
                    </Text>
                    <Text style={{ color: TINTA, fontSize: 12 }}>{tanggal(s.tanggal_terbit)}</Text>
                  </Pressable>
                ))}
              </Bagian>
            </Muncul>
          )}

          {punyaPutusan && (
            <Muncul jeda={800}>
              <Bagian judul="PUTUSAN RESMI">
                <Pressable
                  onPress={() => Linking.openURL(item.tautan_putusan).catch(() => {})}
                  style={{ marginTop: 8 }}
                >
                  <Text style={{ color: WARNA_LINK, fontSize: 14, fontWeight: 'bold', textDecorationLine: 'underline' }}>
                    Lihat putusan resmi
                  </Text>
                </Pressable>
              </Bagian>
            </Muncul>
          )}
        </Animated.View>
      </ScrollView>
    </View>
  );
}