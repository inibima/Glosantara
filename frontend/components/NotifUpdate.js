import { useEffect, useState } from 'react';
import { Linking, Modal, Pressable, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { BG, HIJAU, SUPABASE_KEY, SUPABASE_URL } from '../config';

// Versi yang sedang terpasang (dari app.json: android.versionCode)
const KODE_SEKARANG = Constants.expoConfig?.android?.versionCode ?? 1;

// Saat aplikasi dibuka: cek versi terbaru di Supabase. Kalau ada yang lebih baru, tampilkan kotak update.
// Kalau tidak ada internet atau gagal, diam saja.
export default function NotifUpdate() {
  const [versi, setVersi] = useState(null);
  const [tampil, setTampil] = useState(false);

  useEffect(() => {
    let batal = false;
    (async () => {
      try {
        const r = await fetch(
          `${SUPABASE_URL}/rest/v1/versi_aplikasi?select=kode_terbaru,nama_terbaru,url_unduh,catatan,wajib&id=eq.1`,
          { headers: { apikey: SUPABASE_KEY } }
        );
        if (!r.ok) return;
        const d = await r.json();
        const v = Array.isArray(d) ? d[0] : null;
        if (!batal && v && v.kode_terbaru > KODE_SEKARANG) {
          setVersi(v);
          setTampil(true);
        }
      } catch (e) {
        // abaikan
      }
    })();
    return () => {
      batal = true;
    };
  }, []);

  if (!versi) return null;

  const unduh = () => Linking.openURL(versi.url_unduh).catch(() => {});

  return (
    <Modal
      visible={tampil}
      transparent
      animationType="fade"
      onRequestClose={() => {
        if (!versi.wajib) setTampil(false);
      }}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.75)', justifyContent: 'center', padding: 24 }}>
        <View style={{ backgroundColor: BG, borderWidth: 2, borderColor: HIJAU, padding: 20 }}>
          <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 2, fontSize: 12 }}>
            {versi.wajib ? 'UPDATE WAJIB' : 'VERSI BARU TERSEDIA'}
          </Text>
          <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: 'bold', marginTop: 6 }}>
            Glosantara {versi.nama_terbaru}
          </Text>
          {versi.catatan ? (
            <Text style={{ color: '#E6F2EA', fontSize: 15, lineHeight: 22, marginTop: 10 }}>{versi.catatan}</Text>
          ) : null}
          <Pressable
            onPress={unduh}
            style={{ backgroundColor: HIJAU, paddingVertical: 12, alignItems: 'center', marginTop: 18 }}
          >
            <Text style={{ color: BG, fontWeight: 'bold', letterSpacing: 1 }}>UNDUH</Text>
          </Pressable>
          {!versi.wajib ? (
            <Pressable
              onPress={() => setTampil(false)}
              style={{ borderWidth: 2, borderColor: HIJAU, paddingVertical: 10, alignItems: 'center', marginTop: 10 }}
            >
              <Text style={{ color: HIJAU, fontWeight: 'bold', letterSpacing: 1 }}>NANTI</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    </Modal>
  );
}