import { ESTACIONES, FAMILIA_A_ESTACION } from '../estaciones';
import { getEstado } from '../estado';
import { guardarPerfil } from '../perfil';
import React, { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { Animated, Image, ScrollView, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Press, Button, Text } from '../ui';
import { QUIZ, SEASONS, quizResult } from '../data';
import { tomarFoto, achicar } from '../fotos';
import { analizarSelfie, SIN_CLAVE } from '../ia';
import ClaveIA from '../ClaveIA';
import { anotar } from '../logros';
import { setPantalla } from '../contexto';
import { verImagen } from '../Visor';

const KEY_IA = 'test:selfie';

// Panel "No sé": truco + recomendación con una selfie
function NoSe({ step, onUsar }) {
  const q = QUIZ[step];
  const [abierto, setAbierto] = useState(false);
  const [ia, setIa] = useState(null);
  const [foto, setFoto] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [err, setErr] = useState('');
  const [sinClave, setSinClave] = useState(false);
  const alto = useRef(new Animated.Value(0)).current;

  useEffect(() => { AsyncStorage.getItem(KEY_IA).then((t) => { if (t) { const d = JSON.parse(t); setIa(d.ia); setFoto(d.foto); } }).catch(() => {}); }, []);
  useEffect(() => { setAbierto(false); alto.setValue(0); }, [step]);

  const abrir = () => {
    setAbierto(true);
    alto.setValue(0);
    Animated.spring(alto, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start();
  };

  const analizar = async (desde) => {
    const uri = await tomarFoto(desde);
    if (!uri) return;
    setFoto(uri); setCargando(true); setErr('');
    try {
      const img = await achicar(uri, 640, true);
      const r = await analizarSelfie(img.base64);
      setIa(r);
      AsyncStorage.setItem(KEY_IA, JSON.stringify({ ia: r, foto: uri })).catch(() => {});
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      if (e.message === SIN_CLAVE) { setSinClave(true); setErr(''); }
      else setErr(e.message || 'Algo salió mal.');
    } finally {
      setCargando(false);
    }
  };

  if (!abierto) {
    return (
      <Press onPress={abrir} style={[card, { padding: 16, marginBottom: 12, borderStyle: 'dashed', borderColor: C.muted, backgroundColor: 'transparent' }]}>
        <Text selectable={false} style={{ fontSize: 16, color: C.ink, fontWeight: '600' }}>🤷 No sé, ayúdame</Text>
      </Press>
    );
  }
  const rec = ia && ia.r[step];
  return (
    <Animated.View style={[card, { padding: 16, marginBottom: 12, opacity: alto, transform: [{ scale: alto.interpolate({ inputRange: [0, 1], outputRange: [0.95, 1] }) }] }]}>
      <Text style={T.label}>Truco para saberlo</Text>
      <Text style={[T.body, { marginTop: 4 }]}>{q.truco}</Text>

      <View style={{ height: 1, backgroundColor: C.chip, marginVertical: 14 }} />
      <Text style={T.label}>O deja que la IA mire tu foto</Text>
      {foto ? <Press onPress={() => verImagen({ uri: foto }, 'Tu selfie')}><Image source={{ uri: foto }} style={{ width: 96, height: 128, borderRadius: 12, marginTop: 10 }} /></Press> : null}
      {cargando ? (
        <Text style={[T.body, { marginTop: 10 }]}>Mirando tu piel, ojos y cabello…</Text>
      ) : rec ? (
        <FadeIn style={{ marginTop: 10 }}>
          <Text style={T.small}>La IA recomienda:</Text>
          <Text style={[T.h3, { marginTop: 2 }]}>{q.a[rec.o].t}</Text>
          {rec.por ? <Text style={[T.body, { marginTop: 4 }]}>{rec.por}</Text> : null}
          {ia.luz ? <Text style={[T.small, { marginTop: 6 }]}>Sobre la luz: {ia.luz}</Text> : null}
          <Button title="Usar esta respuesta" onPress={() => onUsar(q.a[rec.o])} style={{ marginTop: 12 }} />
        </FadeIn>
      ) : (
        <Text style={[T.small, { marginTop: 6 }]}>Tómate una selfie de frente, junto a una ventana con luz de día, sin filtros. Una sola foto sirve para todas las preguntas.</Text>
      )}
      {err ? <Text style={{ color: C.bad, marginTop: 8, fontWeight: '600' }}>{err}</Text> : null}
      {sinClave ? <ClaveIA onListo={() => setSinClave(false)} /> : null}
      {!cargando ? (
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
          <Button title={rec ? '🤳 Otra selfie' : '🤳 Selfie'} kind={rec ? 'light' : 'dark'} onPress={() => analizar('selfie')} style={{ flex: 1 }} />
          <Button title="🖼️ Galería" kind="light" onPress={() => analizar('galeria')} style={{ flex: 1 }} />
        </View>
      ) : null}
      <Text style={[T.small, { marginTop: 10 }]}>La foto se envía a la IA solo para analizarla.</Text>
    </Animated.View>
  );
}

export default function Test({ goTo }) {
  const [step, setStep] = useState(-1); // -1 inicio, 0..n preguntas, n = resultado
  const [answers, setAnswers] = useState([]);
  const [saved, setSaved] = useState(null);
  const prog = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(0)).current;

  useEffect(() => { AsyncStorage.getItem('test:resultado').then((r) => r && setSaved(r)).catch(() => {}); }, []);
  useEffect(() => {
    Animated.timing(prog, { toValue: Math.max(0, step) / QUIZ.length, duration: 350, useNativeDriver: false }).start();
    if (step === QUIZ.length) {
      pop.setValue(0);
      Animated.spring(pop, { toValue: 1, useNativeDriver: true, speed: 8, bounciness: 12 }).start();
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    }
  }, [step]);

  useEffect(() => {
    if (step >= 0 && step < QUIZ.length) setPantalla(`Test › Pregunta ${step + 1}: ${QUIZ[step].q}`, `Opciones: ${QUIZ[step].a.map((x) => x.t).join(' / ')}. Truco: ${QUIZ[step].truco}`);
    else if (step === QUIZ.length) setPantalla('Test › Resultado', SEASONS[quizResult(answers)].name);
    else setPantalla('Test de colorimetría (inicio)', saved ? 'Último resultado: ' + SEASONS[saved].name : '');
  }, [step]);
  const choose = (a) => {
    Haptics.selectionAsync().catch(() => {});
    const next = [...answers.slice(0, step), a];
    setAnswers(next);
    if (step + 1 === QUIZ.length) {
      const r = quizResult(next);
      AsyncStorage.setItem('test:resultado', r).catch(() => {});
      anotar({ test: 1 });
      setSaved(r);
    }
    setStep(step + 1);
  };

  const restart = () => { setAnswers([]); setStep(0); };

  if (step === -1) {
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <FadeIn>
          <Text style={T.label}>Colorimetría</Text>
          <Text style={T.h1}>Test de tu estación</Text>
          <Text style={[T.body, { marginTop: 10 }]}>
            6 preguntas rápidas para saber qué colores te favorecen. Hazlo frente a una ventana, con luz de día y sin maquillaje ni filtros.
          </Text>
        </FadeIn>
        {saved ? (
          <FadeIn delay={100} style={[card, { padding: 16, marginTop: 18 }]}>
            <Text style={T.label}>Tu último resultado</Text>
            <Text style={[T.h2, { marginTop: 4 }]}>{SEASONS[saved].name}</Text>
            <View style={{ flexDirection: 'row', marginTop: 10, gap: 6 }}>
              {SEASONS[saved].colors.map((c) => <View key={c} style={{ flex: 1, height: 28, borderRadius: 8, backgroundColor: c, borderWidth: 1, borderColor: C.line }} />)}
            </View>
          </FadeIn>
        ) : null}
        <FadeIn delay={180}>
          <Button title={saved ? 'Repetir el test' : 'Empezar el test'} onPress={restart} style={{ marginTop: 20 }} />
        </FadeIn>
      </ScrollView>
    );
  }

  if (step === QUIZ.length) {
    const key = quizResult(answers);
    const s = SEASONS[key];
    return (
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Animated.View style={[card, { padding: 22, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1] }) }] }]}>
          <Text style={T.label}>Tu resultado</Text>
          <Text style={[T.h1, { marginTop: 4 }]}>{s.name}</Text>
          <Text style={[T.body, { marginTop: 8 }]}>{s.desc}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 16, gap: 8 }}>
            {s.colors.map((c, i) => (
              <FadeIn key={c} delay={200 + i * 80}>
                <View style={{ width: 70, height: 70, borderRadius: 35, backgroundColor: c, borderWidth: 2, borderColor: C.line }} />
              </FadeIn>
            ))}
          </View>
          {(ESTACIONES[getEstado().estacion] || {}).familia === s.name.split(' ')[0] ? (
            <Text style={[T.body, { marginTop: 16, color: C.good, fontWeight: '600' }]}>¡Coincide con tu estación ({ESTACIONES[getEstado().estacion].nombre})! Toda tu paleta está en la pestaña Paleta.</Text>
          ) : (
            <>
              <Text style={[T.body, { marginTop: 16 }]}>
                Te salió diferente a tu estación actual ({(ESTACIONES[getEstado().estacion] || {}).nombre}). El test es una guía; el análisis con selfie es más preciso (⚙️ Ajustes → 🎨 Mi colorimetría).
              </Text>
              <Button title={`Usar ${ESTACIONES[FAMILIA_A_ESTACION[key]].nombre} en mi app`} kind="light" onPress={async () => { await guardarPerfil({ estacion: FAMILIA_A_ESTACION[key] }); Alert.alert('✅ Listo', 'Cambié tu estación. Cierra y abre la app para ver todo con tus nuevos colores.'); }} style={{ marginTop: 10 }} />
            </>
          )}
        </Animated.View>
        <Button title="Ver mi paleta" onPress={() => goTo('paleta')} style={{ marginTop: 16 }} />
        <Button title="Repetir el test" kind="light" onPress={restart} style={{ marginTop: 10 }} />
      </ScrollView>
    );
  }

  const q = QUIZ[step];
  return (
    <ScrollView contentContainerStyle={{ padding: 20 }}>
      <Text style={T.label}>Pregunta {step + 1} de {QUIZ.length}</Text>
      <View style={{ height: 8, backgroundColor: C.chip, borderRadius: 4, marginTop: 8, overflow: 'hidden' }}>
        <Animated.View style={{ height: 8, backgroundColor: C.accent, borderRadius: 4, width: prog.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }} />
      </View>
      <FadeIn key={'q' + step}>
        <Text style={[T.h2, { marginTop: 22, marginBottom: 18 }]}>{q.q}</Text>
        {q.a.map((a, i) => (
          <FadeIn key={step + '-' + i} delay={i * 70}>
            <Press onPress={() => choose(a)} style={[card, { padding: 18, marginBottom: 12, borderColor: answers[step] === a ? C.ink : C.line }]}>
              <Text selectable={false} style={{ fontSize: 16, color: C.ink, fontWeight: '600' }}>{a.t}</Text>
            </Press>
          </FadeIn>
        ))}
        <FadeIn delay={q.a.length * 70}>
          <NoSe step={step} onUsar={choose} />
        </FadeIn>
      </FadeIn>
      {step > 0 ? <Button title="← Atrás" kind="light" onPress={() => setStep(step - 1)} style={{ marginTop: 6 }} /> : null}
    </ScrollView>
  );
}
