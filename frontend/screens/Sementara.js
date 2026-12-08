import { Text, View } from 'react-native';
import { BG, HIJAU } from '../config';

function Halaman({ judul, isi }) {
  return (
    <View style={{ flex: 1, backgroundColor: BG, padding: 16, justifyContent: 'center', alignItems: 'center' }}>
      <Text style={{ fontFamily: 'MetalMania_400Regular', color: HIJAU, fontSize: 32 }}>{judul}</Text>
      <Text style={{ color: '#9DB8A6', marginTop: 8, textAlign: 'center' }}>{isi}</Text>
    </View>
  );
}

export const DaftarScreen = () => <Halaman judul="DAFTAR" isi="Halaman ini akan berisi daftar dengan filter." />;