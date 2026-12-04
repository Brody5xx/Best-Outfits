import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Press, Button } from '../ui';
import { QUIZ, SEASONS, quizResult } from '../data';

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

  const choose = (a) => {
    Haptics.selectionAsync().catch(() => {});
    const next = [...answers.slice(0, step), a];
    setAnswers(next);
    if (step + 1 === QUIZ.length) {
      const r = quizResult(next);
      AsyncStorage.setItem('test:resultado', r).catch(() => {});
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
          {key === 'otono' ? (
            <Text style={[T.body, { marginTop: 16, color: C.good, fontWeight: '600' }]}>¡Coincide con tu guía! Toda tu paleta y tus outfits están en la pestaña Paleta.</Text>
          ) : (
            <Text style={[T.body, { marginTop: 16 }]}>
              Te salió diferente a Otoño Profundo. Revisa las venas otra vez con luz natural: si de verdad se ven azules, pídeme y ajusto la app a esta estación.
            </Text>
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
              <Text style={{ fontSize: 16, color: C.ink, fontWeight: '600' }}>{a.t}</Text>
            </Press>
          </FadeIn>
        ))}
      </FadeIn>
      {step > 0 ? <Button title="← Atrás" kind="light" onPress={() => setStep(step - 1)} style={{ marginTop: 6 }} /> : null}
    </ScrollView>
  );
}
