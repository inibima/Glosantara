import { Image, Pressable, ScrollView, Text, View } from 'react-native';
import { BG, HIJAU } from '../config';
import qr from '../assets/qr';

const teks = { color: '#C9DACF', fontSize: 14, lineHeight: 22 };

export default function DonasiScreen({ navigation }) {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: BG }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Text style={{ color: HIJAU, fontSize: 18, fontWeight: 'bold', marginBottom: 8 }}>Dukung Glosantara</Text>

      {qr ? (
        <>
          <Text style={{ ...teks, marginBottom: 10 }}>
            Donasi bersifat sukarela dan membantu biaya pengembangan aplikasi. Donasi tidak memengaruhi isi data.
          </Text>
          <Text style={{ ...teks, marginBottom: 20 }}>
            Nama donatur ditampilkan di menu Kredit hanya atas persetujuan donatur. Jika ingin anonim, cukup beri tahu saat berdonasi.
          </Text>
          <Text style={{ ...teks, marginBottom: 12 }}>
            Pindai QR di bawah dengan aplikasi e-wallet atau mobile banking:
          </Text>
          <View style={{ alignSelf: 'center', borderWidth: 2, borderColor: HIJAU, padding: 12, backgroundColor: '#FFFFFF' }}>
            <Image source={qr} style={{ width: 240, height: 240 }} resizeMode="contain" />
          </View>
        </>
      ) : (
        <>
          <Text style={{ ...teks, marginBottom: 10 }}>
            Menu donasi belum dibuka. Terima kasih sudah memakai Glosantara.
          </Text>
          <Text style={{ ...teks, marginBottom: 20 }}>
            Cara mendukung yang paling berarti saat ini: bagikan aplikasi ini ke teman dan ikuti kanal Glosantara di
            media sosial.
          </Text>
          <Pressable
            onPress={() => navigation.navigate('Kontak')}
            style={{ backgroundColor: HIJAU, padding: 14, alignItems: 'center' }}
          >
            <Text style={{ color: '#000', fontSize: 16, fontWeight: 'bold', letterSpacing: 1 }}>LIHAT KONTAK</Text>
          </Pressable>
        </>
      )}
    </ScrollView>
  );
}