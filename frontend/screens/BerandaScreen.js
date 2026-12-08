import { useEffect, useRef } from 'react';
import { Animated, Easing, Pressable, ScrollView, Text, View } from 'react-native';
import usePejabat from '../hooks/usePejabat';
import StateView from '../components/StateView';
import { BG, HIJAU } from '../config';
import { rupiahSingkat } from '../utils';

function Muncul({ jeda = 0, children }) {
  const nilai = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(nilai, {
      toValue: 1,
      duration: 450,
      delay: jeda,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [nilai, jeda]);
  return (
    <Animated.View
      style={{
        opacity: nilai,
        transform: [{ translateY: nilai.interpolate({ inputRange: [0, 1], outputRange: [20, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function Statistik({ angka, label }) {
  return (
    <View style={{ borderWidth: 2, borderColor: HIJAU, padding: 14, marginBottom: 12 }}>
      <Text style={{ fontFamily: 'PirataOne_400Regular', color: HIJAU, fontSize: 34 }}>{angka}</Text>
      <Text style={{ color: '#9DB8A6', fontSize: 12, letterSpacing: 1.5, marginTop: 2 }}>{label}</Text>
    </View>
  );
}

function TombolMasuk({ onPress }) {
  const skala = useRef(new Animated.Value(1)).current;
  const ubah = (ke) =>
    Animated.spring(skala, { toValue: ke, friction: 6, tension: 200, useNativeDriver: true }).start();
  return (
    <Animated.View style={{ transform: [{ scale: skala }], marginTop: 12 }}>
      <Pressable
        onPress={onPress}
        onPressIn={() => ubah(0.96)}
        onPressOut={() => ubah(1)}
        style={{ backgroundColor: HIJAU, padding: 16, alignItems: 'center' }}
      >
        <Text style={{ color: '#000', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 }}>MASUK GALERI</Text>
      </Pressable>
    </Animated.View>
  );
}

export default function BerandaScreen({ navigation }) {
  const { data, loading, error } = usePejabat();
  if (loading || error) return <StateView loading={loading} error={error} />;

  const totalKerugian = data.reduce((jumlah, p) => jumlah + Number(p.kerugian_negara || 0), 0);
  const totalSuap = data.reduce((jumlah, p) => jumlah + Number(p.nilai_suap_gratifikasi || 0), 0);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: BG }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Muncul>
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{ fontFamily: 'MetalMania_400Regular', color: HIJAU, fontSize: 46, lineHeight: 52, marginTop: 8 }}
        >
          GLOSANTARA
        </Text>
        <Text style={{ color: '#C9DACF', fontSize: 14, lineHeight: 22, marginTop: 10, marginBottom: 24 }}>
          Pusat dokumentasi Nusantara. Dimulai dari arsip pejabat Indonesia yang terbukti korupsi, lengkap dengan kasus dan hukumannya.
        </Text>
      </Muncul>

      <Muncul jeda={200}>
        <Statistik angka={`${data.length} pejabat`} label="TERCATAT DI MUSEUM" />
      </Muncul>
      <Muncul jeda={350}>
        <Statistik angka={rupiahSingkat(totalKerugian)} label="TOTAL KERUGIAN NEGARA" />
      </Muncul>
      <Muncul jeda={500}>
        <Statistik angka={rupiahSingkat(totalSuap)} label="TOTAL NILAI SUAP DAN GRATIFIKASI" />
      </Muncul>

      <Muncul jeda={650}>
        <TombolMasuk onPress={() => navigation.navigate('Galeri')} />
      </Muncul>
    </ScrollView>
  );
}