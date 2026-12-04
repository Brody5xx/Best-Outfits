import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, Text, View, StyleSheet, BackHandler } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { C } from './src/theme';
import Aprende from './src/screens/Aprende';
import Paleta from './src/screens/Paleta';
import Outfits from './src/screens/Outfits';
import Analizar from './src/screens/Analizar';
import Armario from './src/screens/Armario';
import Test from './src/screens/Test';

const TABS = [
  { key: 'aprende', label: 'Aprende', icon: '📚', Screen: Aprende },
  { key: 'paleta', label: 'Paleta', icon: '🎨', Screen: Paleta },
  { key: 'outfits', label: 'Outfits', icon: '👔', Screen: Outfits },
  { key: 'ia', label: 'IA', icon: '✨', Screen: Analizar },
  { key: 'armario', label: 'Armario', icon: '🧺', Screen: Armario },
  { key: 'test', label: 'Test', icon: '🧪', Screen: Test },
];

function Main() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState(0);
  const [w, setW] = useState(0);
  const slide = useRef(new Animated.Value(0)).current;
  const fade = useRef(new Animated.Value(1)).current;

  const go = (i) => {
    if (i === tab) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.spring(slide, { toValue: i, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
    fade.setValue(0);
    setTab(i);
    Animated.timing(fade, { toValue: 1, duration: 260, easing: Easing.out(Easing.cubic), useNativeDriver: true }).start();
  };

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (tab !== 0) { go(0); return true; }
      return false;
    });
    return () => sub.remove();
  }, [tab]);

  const Screen = TABS[tab].Screen;
  const tw = w / TABS.length;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, paddingTop: insets.top }}>
      <StatusBar style="dark" />
      <Animated.View style={{ flex: 1, opacity: fade, transform: [{ translateY: fade.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] }}>
        <Screen goTo={(k) => go(TABS.findIndex((t) => t.key === k))} />
      </Animated.View>
      <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 8) }]} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {w > 0 ? (
          <Animated.View style={[styles.pill, { width: tw - 12, transform: [{ translateX: Animated.add(6, Animated.multiply(slide, tw)) }] }]} />
        ) : null}
        {TABS.map((t, i) => (
          <Pressable key={t.key} style={styles.tab} onPress={() => go(i)}>
            <Text style={{ fontSize: 19 }}>{t.icon}</Text>
            <Text style={[styles.tabText, i === tab && { color: C.bg }]}>{t.label}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 8 },
  pill: { position: 'absolute', top: 6, left: 0, height: 54, borderRadius: 16, backgroundColor: C.ink },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', height: 50 },
  tabText: { fontSize: 10, fontWeight: '700', color: C.muted, marginTop: 2 },
});
