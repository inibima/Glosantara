import { ScrollView, Text, View } from 'react-native';
import { BG, HIJAU } from '../config';

function Bagian({ judul, children }) {
  return (
    <View style={{ marginBottom: 22 }}>
      <Text style={{ color: HIJAU, fontSize: 16, fontWeight: 'bold', marginBottom: 6 }}>{judul}</Text>
      {children}
    </View>
  );
}

const teks = { color: '#C9DACF', fontSize: 14, lineHeight: 22 };

export default function TentangScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: BG }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Bagian judul="Apa itu Glosantara?">
        <Text style={teks}>
          Glosantara (Glosarium Nusantara) adalah pusat dokumentasi, pengetahuan, istilah, tokoh, sejarah, dan
          peristiwa Nusantara. Saat ini aplikasi berisi arsip digital pejabat Indonesia yang terbukti melakukan
          korupsi, lengkap dengan kasus, vonis, dan sumber beritanya, agar publik mudah mengingat dan mempelajari
          kasus-kasus yang sudah terjadi.
        </Text>
      </Bagian>

      <Bagian judul="Prinsip data arsip korupsi">
        <Text style={teks}>
          • Hanya kasus yang sudah berkekuatan hukum tetap (inkracht) yang ditampilkan.{'\n'}
          • Setiap entri dicantumkan sumbernya.{'\n'}
          • Data dapat berubah, misalnya karena peninjauan kembali (PK) atau remisi, dan akan diperbarui.
        </Text>
      </Bagian>

      <Bagian judul="Sumber data">
        <Text style={teks}>
          Putusan pengadilan, keterangan resmi KPK, dan pemberitaan media nasional.
        </Text>
      </Bagian>

      <Bagian judul="Catatan">
        <Text style={teks}>
          Informasi di aplikasi ini bersifat edukatif dan bukan pengganti dokumen putusan resmi. Jika ada data yang
          keliru, silakan hubungi lewat halaman Kontak.
        </Text>
      </Bagian>

      <Text style={{ color: '#6B8F78', fontSize: 12 }}>Dibuat oleh Glosantara</Text>
    </ScrollView>
  );
}