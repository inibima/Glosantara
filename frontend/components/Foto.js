import { useState } from 'react';
import { Image, Text, View } from 'react-native';
import fotoLokal from '../assets/foto';
import { API_URL, TINTA } from '../config';

const API_BASE = API_URL.replace(/\/api\/pejabat$/, '');

// Menentukan sumber gambar:
// 1) nama berkas di assets/foto (misalnya 'setya-novanto'): dibaca dari dalam aplikasi, bisa offline
// 2) tautan Wikimedia: lewat backend
// 3) tautan lain: langsung
function cariSumber(nilai) {
  if (!nilai) return null;
  if (fotoLokal[nilai]) return fotoLokal[nilai];
  if (nilai.startsWith('https://commons.wikimedia.org/') || nilai.startsWith('https://upload.wikimedia.org/')) {
    return { uri: `${API_BASE}/api/foto?url=${encodeURIComponent(nilai)}` };
  }
  if (nilai.startsWith('http')) return { uri: nilai };
  return null;
}

export default function Foto({ uri, teksKosong, ukuranTeks }) {
  const [gagal, setGagal] = useState(false);
  const [landscape, setLandscape] = useState(false);
  const sumber = cariSumber(uri);

  if (!sumber || gagal) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 4 }}>
        <Text style={{ fontSize: ukuranTeks, color: TINTA, textAlign: 'center' }}>{teksKosong}</Text>
      </View>
    );
  }

  return (
    <View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        overflow: 'hidden',
      }}
    >
      <Image
        source={sumber}
        onError={() => setGagal(true)}
        onLoad={(e) => {
          const s = e.nativeEvent && e.nativeEvent.source;
          if (s && s.width && s.height) setLandscape(s.width / s.height >= 1.15);
        }}
        resizeMode={landscape ? 'cover' : 'contain'}
        style={{ width: '100%', height: '100%' }}
      />
    </View>
  );
}