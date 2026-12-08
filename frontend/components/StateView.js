import { ActivityIndicator, StatusBar, Text, View } from 'react-native';
import { BG, HIJAU, MERAH } from '../config';

export default function StateView({ loading, error }) {
  return (
    <View style={{ flex: 1, backgroundColor: BG, justifyContent: 'center', padding: 20 }}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />
      {loading ? (
        <ActivityIndicator size="large" color={HIJAU} />
      ) : (
        <Text style={{ color: MERAH, fontSize: 16 }}>Gagal mengambil data: {error}</Text>
      )}
    </View>
  );
}