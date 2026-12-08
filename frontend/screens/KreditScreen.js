import { ScrollView, Text, View } from 'react-native';
import { BG, DONATUR, HIJAU } from '../config';

function Bagian({ judul, children }) {
  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={{ color: HIJAU, fontSize: 16, fontWeight: 'bold', marginBottom: 10 }}>{judul}</Text>
      {children}
    </View>
  );
}

const teks = { color: '#C9DACF', fontSize: 14, lineHeight: 22 };

export default function KreditScreen() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: BG }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
      <Bagian judul="Terima kasih kepada para donatur">
        {DONATUR.length === 0 ? (
          <Text style={teks}>
            Belum ada donatur. Dukunganmu akan tercatat di sini jika kamu berkenan.
          </Text>
        ) : (
          DONATUR.map((d, i) => (
            <View
              key={`${d.nama}-${i}`}
              style={{ borderLeftWidth: 3, borderColor: HIJAU, paddingLeft: 12, marginBottom: 14 }}
            >
              <Text style={{ color: '#FFFFFF', fontSize: 16, fontWeight: 'bold' }}>{d.nama}</Text>
              {d.pesan ? <Text style={{ ...teks, fontStyle: 'italic' }}>“{d.pesan}”</Text> : null}
            </View>
          ))
        )}
      </Bagian>

      <Bagian judul="Dibuat oleh">
        <Text style={teks}>Glosantara</Text>
      </Bagian>

      <Bagian judul="Sumber data">
        <Text style={teks}>Putusan pengadilan, keterangan resmi KPK, dan pemberitaan media nasional.</Text>
      </Bagian>
    </ScrollView>
  );
}