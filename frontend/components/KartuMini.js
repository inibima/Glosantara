import { useRef } from 'react';
import { Animated, Pressable, Text, View } from 'react-native';
import Cap from './Cap';
import Foto from './Foto';
import { KERTAS, TINTA } from '../config';
import { teksCap } from '../utils';

const CAP_TURUN = 4; // seberapa jauh cap keluar dari tepi bawah foto (0 = di dalam foto)
const TINGGI_NAMA = 40; // tinggi tetap area nama (muat dua baris), supaya semua kartu sama tinggi

export default function KartuMini({ item, lebar, onPress }) {
  const tekan = useRef(new Animated.Value(0)).current;

  const ubahTekan = (ke) =>
    Animated.spring(tekan, { toValue: ke, friction: 7, tension: 220, useNativeDriver: true }).start();

  return (
    <Animated.View
      style={{
        width: lebar,
        transform: [{ scale: tekan.interpolate({ inputRange: [0, 1], outputRange: [1, 0.94] }) }],
      }}
    >
      <Pressable
        onPress={onPress}
        onPressIn={() => ubahTekan(1)}
        onPressOut={() => ubahTekan(0)}
        style={{ width: lebar, backgroundColor: KERTAS, borderWidth: 2, borderColor: TINTA, padding: 5 }}
      >
        <View style={{ height: lebar * 0.95, zIndex: 2, borderWidth: 1, borderColor: TINTA, backgroundColor: '#D6C494' }}>
          <Foto uri={item.foto_url} teksKosong="FOTO" ukuranTeks={10} />
          <Cap teks={teksCap(item)} ukuran={11} miring="-15deg" turun={CAP_TURUN} />
        </View>
        <View style={{ height: TINGGI_NAMA, justifyContent: 'center', marginTop: 18, marginBottom: 2 }}>
          <Text
            numberOfLines={2}
            style={{ fontFamily: 'PirataOne_400Regular', fontSize: 17, lineHeight: 19, color: TINTA, textAlign: 'center' }}
          >
            {item.nama_lengkap.toUpperCase()}
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
}