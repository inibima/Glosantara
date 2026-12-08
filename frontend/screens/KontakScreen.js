import { useRef } from 'react';
import { Alert, Animated, Linking, Pressable, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { BG, HIJAU, KONTAK } from '../config';

const IKON = [
  { kata: 'tiktok', ikon: 'logo-tiktok' },
  { kata: 'youtube', ikon: 'logo-youtube' },
  { kata: 'facebook', ikon: 'logo-facebook' },
  { kata: 'instagram', ikon: 'logo-instagram' },
  { kata: 'whatsapp', ikon: 'logo-whatsapp' },
  { kata: 'mail', ikon: 'mail' },
];

const cariIkon = (nama) => {
  const n = nama.toLowerCase();
  const cocok = IKON.find((i) => n.includes(i.kata));
  return cocok ? cocok.ikon : 'link';
};

const buka = (url) => {
  if (!url || !(url.startsWith('http') || url.startsWith('mailto:'))) {
    Alert.alert('Tautan belum diisi', 'Isi tautan di config.js pada bagian KONTAK.');
    return;
  }
  Linking.openURL(url);
};

function BarisKontak({ item }) {
  const nilai = useRef(new Animated.Value(0)).current;
  const ubah = (ke) =>
    Animated.spring(nilai, { toValue: ke, friction: 7, tension: 220, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        marginBottom: 12,
        transform: [{ scale: nilai.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] }) }],
      }}
    >
      <Pressable
        onPress={() => buka(item.url)}
        onPressIn={() => ubah(1)}
        onPressOut={() => ubah(0)}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          borderWidth: 2,
          borderColor: HIJAU,
          paddingVertical: 14,
          paddingHorizontal: 16,
        }}
      >
        <Ionicons name={cariIkon(item.nama)} size={28} color={HIJAU} />
        <Text style={{ flex: 1, color: HIJAU, fontSize: 16, fontWeight: 'bold', marginLeft: 14 }}>
          {item.nama}
        </Text>
        <Ionicons name="chevron-forward" size={20} color={HIJAU} />
      </Pressable>
    </Animated.View>
  );
}

export default function KontakScreen() {
  return (
    <View style={{ flex: 1, backgroundColor: BG, padding: 16 }}>
      <Text style={{ color: '#C9DACF', fontSize: 14, lineHeight: 22, marginBottom: 20 }}>
        Ada koreksi data atau masukan? Hubungi Glosantara lewat:
      </Text>
      {KONTAK.map((k) => (
        <BarisKontak key={k.nama} item={k} />
      ))}
    </View>
  );
}