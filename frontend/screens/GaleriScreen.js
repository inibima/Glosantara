import { useState } from 'react';
import { FlatList, Modal, View, useWindowDimensions } from 'react-native';
import usePejabat from '../hooks/usePejabat';
import StateView from '../components/StateView';
import KartuMini from '../components/KartuMini';
import PosterBesar from '../components/PosterBesar';
import { BG } from '../config';

const KOLOM = 3;
const JARAK = 8;

export default function GaleriScreen() {
  const { width } = useWindowDimensions();
  const { data, loading, error } = usePejabat();
  const [dipilih, setDipilih] = useState(null);

  const lebar = (width - 32 - JARAK * (KOLOM - 1)) / KOLOM;

  if (loading || error) return <StateView loading={loading} error={error} />;

  return (
    <View style={{ flex: 1, backgroundColor: BG, paddingTop: 12, paddingHorizontal: 16 }}>
      <FlatList
        key={KOLOM}
        data={data}
        numColumns={KOLOM}
        columnWrapperStyle={{ gap: JARAK, marginBottom: JARAK }}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <KartuMini item={item} lebar={lebar} onPress={() => setDipilih(item)} />}
        showsVerticalScrollIndicator={false}
      />

      <Modal visible={dipilih !== null} animationType="slide" onRequestClose={() => setDipilih(null)}>
        {dipilih && <PosterBesar item={dipilih} onClose={() => setDipilih(null)} />}
      </Modal>
    </View>
  );
}