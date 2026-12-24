import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, BackHandler, Pressable, StatusBar, View } from 'react-native';
import { NavigationContainer, DarkTheme } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import {
  createDrawerNavigator,
  DrawerContentScrollView,
  DrawerItemList,
  DrawerItem,
} from '@react-navigation/drawer';
import { useFonts, PirataOne_400Regular } from '@expo-google-fonts/pirata-one';
import { MetalMania_400Regular } from '@expo-google-fonts/metal-mania';
import BerandaScreen from './screens/BerandaScreen';
import GaleriScreen from './screens/GaleriScreen';
import DaftarScreen from './screens/DaftarScreen';
import TentangScreen from './screens/TentangScreen';
import KontakScreen from './screens/KontakScreen';
import DonasiScreen from './screens/DonasiScreen';
import KreditScreen from './screens/KreditScreen';
import HubScreen from './screens/HubScreen';
import ArtikelScreen from './screens/ArtikelScreen';
import Gerbang from './components/Gerbang';
import NotifUpdate from './components/NotifUpdate';
import { BG, HIJAU } from './config';

const Tab = createBottomTabNavigator();
const Drawer = createDrawerNavigator();

const tema = {
  ...DarkTheme,
  colors: { ...DarkTheme.colors, primary: HIJAU, background: BG, card: BG, text: '#FFFFFF', border: HIJAU },
};

// Tombol tab: mengecil saat ditekan, garis hijau tebal di atas tab yang aktif
function TombolTab(props) {
  const { onPress, onLongPress, children, style, accessibilityState } = props;
  const nilai = useRef(new Animated.Value(0)).current;
  const aktif = accessibilityState && accessibilityState.selected;
  const ubah = (ke) =>
    Animated.spring(nilai, { toValue: ke, friction: 7, tension: 220, useNativeDriver: true }).start();

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={() => ubah(1)}
      onPressOut={() => ubah(0)}
      accessibilityRole="button"
      accessibilityState={accessibilityState}
      style={style}
    >
      <View style={{ height: 4, alignSelf: 'stretch', backgroundColor: aktif ? HIJAU : 'transparent' }} />
      <Animated.View
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          transform: [{ scale: nilai.interpolate({ inputRange: [0, 1], outputRange: [1, 0.9] }) }],
        }}
      >
        {children}
      </Animated.View>
    </Pressable>
  );
}

function TabsUtama() {
  return (
    <Tab.Navigator
      initialRouteName="Galeri"
      screenOptions={{
        headerShown: false,
        animation: 'shift',
        tabBarButton: (props) => <TombolTab {...props} />,
        tabBarActiveTintColor: HIJAU,
        tabBarInactiveTintColor: '#6B8F78',
        tabBarStyle: { backgroundColor: BG, borderTopColor: HIJAU, borderTopWidth: 2 },
        tabBarLabelStyle: { fontSize: 14, fontWeight: 'bold', letterSpacing: 1 },
        tabBarIconStyle: { display: 'none' },
      }}
    >
      <Tab.Screen name="Beranda" component={BerandaScreen} />
      <Tab.Screen name="Galeri" component={GaleriScreen} />
      <Tab.Screen name="Daftar" component={DaftarScreen} />
    </Tab.Navigator>
  );
}

// Isi menu samping: daftar menu biasa + tombol untuk kembali ke hub
function IsiDrawer(props) {
  const { onGanti, ...sisa } = props;
  return (
    <DrawerContentScrollView {...sisa}>
      <DrawerItemList {...sisa} />
      <DrawerItem
        label="GANTI RUANG"
        onPress={onGanti}
        labelStyle={{ fontWeight: 'bold', fontSize: 15, letterSpacing: 1, color: HIJAU }}
        style={{ borderRadius: 0, borderWidth: 2, borderColor: HIJAU, marginVertical: 5 }}
      />
    </DrawerContentScrollView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({ PirataOne_400Regular, MetalMania_400Regular });
  const [gerbang, setGerbang] = useState(true);
  const [ruang, setRuang] = useState('hub'); // 'hub' | 'museum' | 'artikel'

  // Tombol kembali Android di ruang Artikel: balik ke hub
  useEffect(() => {
    if (ruang !== 'artikel') return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      setRuang('hub');
      return true;
    });
    return () => sub.remove();
  }, [ruang]);

  if (!fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: BG, justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={HIJAU} />
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      <StatusBar barStyle="light-content" backgroundColor={BG} />

      {ruang === 'hub' && <HubScreen onPilih={setRuang} />}

      {ruang === 'artikel' && <ArtikelScreen onKembali={() => setRuang('hub')} />}

      {ruang === 'museum' && (
        <NavigationContainer theme={tema}>
          <Drawer.Navigator
            drawerContent={(props) => <IsiDrawer {...props} onGanti={() => setRuang('hub')} />}
            screenOptions={{
              drawerType: 'slide',
              overlayColor: 'rgba(0,0,0,0.6)',
              headerStyle: { backgroundColor: BG },
              headerTintColor: HIJAU,
              headerTitleStyle: { fontFamily: 'MetalMania_400Regular', fontSize: 24 },
              drawerStyle: { backgroundColor: BG, width: '75%', borderRightWidth: 2, borderRightColor: HIJAU },
              drawerActiveTintColor: '#000',
              drawerInactiveTintColor: HIJAU,
              drawerActiveBackgroundColor: HIJAU,
              drawerItemStyle: { borderRadius: 0, borderWidth: 2, borderColor: HIJAU, marginVertical: 5 },
              drawerLabelStyle: { fontWeight: 'bold', fontSize: 15, letterSpacing: 1 },
            }}
          >
            <Drawer.Screen name="Utama" component={TabsUtama} options={{ title: 'GLOSANTARA', drawerLabel: 'MUSEUM' }} />
            <Drawer.Screen name="Tentang" component={TentangScreen} options={{ title: 'TENTANG' }} />
            <Drawer.Screen name="Kontak" component={KontakScreen} options={{ title: 'KONTAK' }} />
            <Drawer.Screen name="Donasi" component={DonasiScreen} options={{ title: 'DONASI' }} />
            <Drawer.Screen name="Kredit" component={KreditScreen} options={{ title: 'KREDIT' }} />
          </Drawer.Navigator>
        </NavigationContainer>
      )}

      {gerbang && <Gerbang onSelesai={() => setGerbang(false)} />}

      {!gerbang && <NotifUpdate />}
    </View>
  );
}