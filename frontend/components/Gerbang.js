import { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Easing, Pressable, Text, View } from 'react-native';
import { BG, HIJAU } from '../config';

const LEBAR = Dimensions.get('window').width;

export default function Gerbang({ onSelesai }) {
  const judul = useRef(new Animated.Value(0)).current;
  const kedip = useRef(new Animated.Value(0.3)).current;
  const buka = useRef(new Animated.Value(0)).current;
  const [sudahBuka, setSudahBuka] = useState(false);

  useEffect(() => {
    Animated.timing(judul, {
      toValue: 1,
      duration: 900,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
    const kedipan = Animated.loop(
      Animated.sequence([
        Animated.timing(kedip, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(kedip, { toValue: 0.3, duration: 900, useNativeDriver: true }),
      ])
    );
    kedipan.start();
    return () => kedipan.stop();
  }, [judul, kedip]);

  const masuk = () => {
    if (sudahBuka) return;
    setSudahBuka(true);
    Animated.timing(buka, {
      toValue: 1,
      duration: 1000,
      easing: Easing.inOut(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) onSelesai();
    });
  };

  const geserKiri = buka.interpolate({ inputRange: [0, 1], outputRange: [0, -LEBAR / 2] });
  const geserKanan = buka.interpolate({ inputRange: [0, 1], outputRange: [0, LEBAR / 2] });
  const pudarTeks = buka.interpolate({ inputRange: [0, 0.35], outputRange: [1, 0], extrapolate: 'clamp' });
  const opasitasTeks = Animated.multiply(judul, pudarTeks);

  const pintu = (sisi, geser) => (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        bottom: 0,
        [sisi]: 0,
        width: LEBAR / 2,
        backgroundColor: BG,
        borderColor: HIJAU,
        [sisi === 'left' ? 'borderRightWidth' : 'borderLeftWidth']: 3,
        transform: [{ translateX: geser }],
      }}
    >
      <View style={{ flex: 1, margin: 22, borderWidth: 1, borderColor: HIJAU, opacity: 0.35 }} />
    </Animated.View>
  );

  return (
    <Pressable
      onPress={masuk}
      style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
    >
      {pintu('left', geserKiri)}
      {pintu('right', geserKanan)}

      <Animated.View
        pointerEvents="none"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          alignItems: 'center',
          justifyContent: 'center',
          paddingHorizontal: 24,
          opacity: opasitasTeks,
          transform: [{ scale: judul.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }],
        }}
      >
        <Text
          numberOfLines={1}
          adjustsFontSizeToFit
          style={{
            fontFamily: 'MetalMania_400Regular',
            fontSize: 52,
            color: HIJAU,
            textShadowColor: HIJAU,
            textShadowRadius: 18,
            textShadowOffset: { width: 0, height: 0 },
          }}
        >
          GLOSANTARA
        </Text>
        <Animated.Text
          style={{ color: HIJAU, fontSize: 13, fontWeight: 'bold', letterSpacing: 3, marginTop: 56, opacity: kedip }}
        >
          KETUK UNTUK MASUK
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}