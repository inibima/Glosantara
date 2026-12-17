import { useEffect, useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import { BG, HIJAU } from '../config';

function Kartu({ judul, deskripsi, onPress, tunda }) {
  const masuk = useRef(new Animated.Value(0)).current;
  const tekan = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(masuk, { toValue: 1, duration: 450, delay: tunda, useNativeDriver: true }).start();
  }, []);

  const ubah = (ke) =>
    Animated.spring(tekan, { toValue: ke, friction: 7, tension: 220, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        opacity: masuk,
        transform: [
          { translateY: masuk.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) },
          { scale: tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.96] }) },
        ],
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => ubah(1)}
        onPressOut={() => ubah(0)}
        style={{ borderWidth: 2, borderColor: HIJAU, padding: 22, marginBottom: 18, backgroundColor: 'rgba(0,240,80,0.06)' }}
      >
        <Text style={{ fontFamily: 'MetalMania_400Regular', fontSize: 34, color: HIJAU, letterSpacing: 1 }}>
          {judul}
        </Text>
        <Text style={{ color: '#9FBFAA', fontSize: 15, marginTop: 8, lineHeight: 21 }}>{deskripsi}</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function HubScreen({ onPilih }) {
  return (
    <View style={{ flex: 1, backgroundColor: BG, justifyContent: 'center', padding: 24 }}>
      <Text style={{ fontFamily: 'MetalMania_400Regular', fontSize: 44, color: HIJAU, textAlign: 'center' }}>
        GLOSANTARA
      </Text>
      <Text style={{ color: '#9FBFAA', fontSize: 16, textAlign: 'center', marginTop: 6, marginBottom: 32 }}>
        Mau masuk ke mana?
      </Text>
      <Kartu
        judul="MUSEUM"
        deskripsi="Daftar tokoh dan perkara yang merugikan negara, lengkap dengan kasus dan hukumannya."
        onPress={() => onPilih('museum')}
        tunda={0}
      />
      <Kartu
        judul="ARTIKEL"
        deskripsi="Bacaan mendalam tentang game, geopolitik, berita dalam negeri, dan ragam topik lainnya."
        onPress={() => onPilih('artikel')}
        tunda={150}
      />
    </View>
  );
}