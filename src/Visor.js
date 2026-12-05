// 🔍 Visor de fotos a pantalla completa: se abre desde cualquier pantalla con verImagen(...)
// Pellizca con dos dedos para acercar, arrastra para moverte, toca dos veces para acercar/alejar.
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, Modal, PanResponder, Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Prenda } from './ui';

const oyentes = new Set();
// foto: { uri } o una prenda { tipo, hex, hex2, alto, suela }; titulo y sub opcionales
export function verImagen(foto, titulo = '', sub = '') {
  oyentes.forEach((f) => f({ foto, titulo, sub }));
}

const dist = (t) => Math.hypot(t[0].pageX - t[1].pageX, t[0].pageY - t[1].pageY);

export function Visor({ top = 0 }) {
  const [v, setV] = useState(null);
  const op = useRef(new Animated.Value(0)).current;
  const escala = useRef(new Animated.Value(1)).current;
  const tx = useRef(new Animated.Value(0)).current;
  const ty = useRef(new Animated.Value(0)).current;
  const est = useRef({ s: 1, x: 0, y: 0, d0: 0, s0: 1, x0: 0, y0: 0, ultimoToque: 0 }).current;

  const reset = (anim = true) => {
    est.s = 1; est.x = 0; est.y = 0;
    if (anim) Animated.parallel([Animated.spring(escala, { toValue: 1, useNativeDriver: true }), Animated.spring(tx, { toValue: 0, useNativeDriver: true }), Animated.spring(ty, { toValue: 0, useNativeDriver: true })]).start();
    else { escala.setValue(1); tx.setValue(0); ty.setValue(0); }
  };

  useEffect(() => {
    const f = (x) => {
      setV(x); reset(false);
      op.setValue(0);
      Animated.timing(op, { toValue: 1, duration: 200, useNativeDriver: true }).start();
      Haptics.selectionAsync().catch(() => {});
    };
    oyentes.add(f);
    return () => oyentes.delete(f);
  }, []);

  const cerrar = () => Animated.timing(op, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => setV(null));

  const pan = useRef(PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (e) => {
      const t = e.nativeEvent.touches;
      est.s0 = est.s; est.x0 = est.x; est.y0 = est.y;
      est.d0 = t.length >= 2 ? dist(t) : 0;
    },
    onPanResponderMove: (e, g) => {
      const t = e.nativeEvent.touches;
      if (t.length >= 2) {
        if (!est.d0) { est.d0 = dist(t); est.s0 = est.s; }
        est.s = Math.max(1, Math.min(5, est.s0 * (dist(t) / est.d0)));
        escala.setValue(est.s);
      } else if (est.s > 1) {
        est.x = est.x0 + g.dx; est.y = est.y0 + g.dy;
        tx.setValue(est.x); ty.setValue(est.y);
      }
    },
    onPanResponderRelease: (e, g) => {
      const corto = Math.abs(g.dx) < 8 && Math.abs(g.dy) < 8;
      if (corto) {
        const ahora = Date.now();
        if (ahora - est.ultimoToque < 300) {
          if (est.s > 1) reset();
          else { est.s = 2.5; Animated.spring(escala, { toValue: 2.5, useNativeDriver: true }).start(); }
          est.ultimoToque = 0;
          return;
        }
        est.ultimoToque = ahora;
      }
      if (est.s <= 1.02) reset();
      est.d0 = 0;
    },
  })).current;

  if (!v) return null;
  const W = Dimensions.get('window').width;
  const H = Dimensions.get('window').height;
  const tam = Math.min(W - 24, H * 0.7);
  return (
    <Modal visible transparent animationType="none" statusBarTranslucent onRequestClose={cerrar}>
    <Animated.View style={{ flex: 1, backgroundColor: 'rgba(10,8,6,0.96)', opacity: op }}>
      <View {...pan.panHandlers} style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <Animated.View style={{ transform: [{ translateX: tx }, { translateY: ty }, { scale: escala }] }}>
          {v.foto.uri ? (
            <Image source={{ uri: v.foto.uri }} style={{ width: W, height: H * 0.75 }} resizeMode="contain" />
          ) : (
            <View style={{ width: tam, height: tam, borderRadius: 24, backgroundColor: '#F7F2E8', alignItems: 'center', justifyContent: 'center' }}>
              <Prenda tipo={v.foto.tipo} hex={v.foto.hex} hex2={v.foto.hex2} alto={v.foto.alto} suela={v.foto.suela} size={tam * 0.9} />
            </View>
          )}
        </Animated.View>
      </View>
      <View pointerEvents="box-none" style={{ position: 'absolute', top: Math.max(top, 30) + 10, left: 16, right: 16, flexDirection: 'row', alignItems: 'flex-start' }}>
        <View style={{ flex: 1, paddingRight: 10 }}>
          {v.titulo ? <Text style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '700' }}>{v.titulo}</Text> : null}
          {v.sub ? <Text style={{ color: '#CBBBA4', fontSize: 14 }}>{v.sub}</Text> : null}
        </View>
        <Pressable onPress={cerrar} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#FFFFFF', fontSize: 22, fontWeight: '700' }}>✕</Text>
        </Pressable>
      </View>
      <Text pointerEvents="none" style={{ position: 'absolute', bottom: 40, left: 0, right: 0, textAlign: 'center', color: '#CBBBA4', fontSize: 13 }}>
        Pellizca para acercar · Toca dos veces para zoom
      </Text>
    </Animated.View>
    </Modal>
  );
}
