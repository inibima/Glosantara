import { useEffect, useRef } from 'react';
import { Animated, Text, View } from 'react-native';
import { MERAH } from '../config';

export default function Cap({ teks, ukuran, miring, turun, animasi = false, jeda = 0 }) {
  const nilai = useRef(new Animated.Value(animasi ? 0 : 1)).current;

  useEffect(() => {
    if (!animasi) return;
    Animated.sequence([
      Animated.delay(jeda),
      Animated.spring(nilai, { toValue: 1, friction: 5, tension: 140, useNativeDriver: true }),
    ]).start();
  }, [animasi, jeda, nilai]);

  const skala = nilai.interpolate({ inputRange: [0, 1], outputRange: [2.4, 1] });
  const buram = nilai.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] });

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: -turun, alignItems: 'center', paddingHorizontal: 6 }}>
      <Animated.View style={{ opacity: buram, transform: [{ scale: skala }] }}>
        <View
          style={{
            transform: [{ rotate: miring }],
            borderWidth: ukuran > 14 ? 3 : 2,
            borderColor: MERAH,
            backgroundColor: 'rgba(232,216,176,0.85)',
            paddingHorizontal: 5,
            paddingVertical: 2,
          }}
        >
          <Text style={{ color: MERAH, fontWeight: 'bold', fontSize: ukuran, textAlign: 'center' }}>
            {teks.toUpperCase()}
          </Text>
        </View>
      </Animated.View>
    </View>
  );
}