// 🧥 Clase: cómo vestirte en capas para aguantar mucho frío
import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Muneco, Text } from './ui';
import { getPerfilMuneco } from './dibujos';

const mujer = () => getPerfilMuneco().genero === 'mujer';
// El muñeco se va vistiendo capa por capa
const PASOS = [
  {
    t: 'Capa 1 · Base (pegada al cuerpo)',
    d: 'Una camiseta térmica o de manga larga, ajustada. Su trabajo es sacar el sudor de tu piel para que no te enfríes. Lo mejor: lana merino o tela sintética deportiva. Con mucho frío evita el algodón: se moja con el sudor y te da frío.',
    ropa: () => ({ arriba: { tipo: 'termica', hex: '#D9D4C8' }, abajo: { tipo: 'jeans', hex: '#2B3A55' }, zapatos: { tipo: 'botas', hex: '#4A3020' } }),
  },
  {
    t: 'Capa 2 · Media (guarda el calor)',
    d: 'Un suéter de lana, un polar (fleece), una sudadera o un cárdigan. Atrapa el aire caliente de tu cuerpo. Mientras más frío haga, más gruesa esta capa. Debe quedarte un poco suelta: el aire atrapado es lo que calienta.',
    ropa: () => ({ arriba: { tipo: 'sueter-trenzado', hex: '#C8A27A' }, debajo: { tipo: 'termica', hex: '#D9D4C8' }, abajo: { tipo: 'jeans', hex: '#2B3A55' }, zapatos: { tipo: 'botas', hex: '#4A3020' } }),
  },
  {
    t: 'Capa 3 · Exterior (corta el viento y la nieve)',
    d: 'Una parka, una chaqueta acolchada (puffer) o un abrigo de lana. Su trabajo es que el viento, la lluvia y la nieve no lleguen a las otras capas. Si va a nevar, mejor con capucha e impermeable.',
    ropa: () => ({ arriba: { tipo: 'sueter-trenzado', hex: '#C8A27A' }, debajo: { tipo: 'termica', hex: '#D9D4C8' }, abajo: { tipo: 'jeans', hex: '#2B3A55' }, zapatos: { tipo: 'botas', hex: '#4A3020' }, encima: { tipo: 'parka', hex: '#3E4A35' } }),
  },
  {
    t: 'Paso 4 · Cabeza, cuello y manos',
    d: 'Gorro de lana, bufanda y guantes. Las orejas, el cuello y las manos son lo primero que se enfría. Con la bufanda tapas el cuello y, si hace mucho viento, también la nariz.',
    ropa: () => ({ arriba: { tipo: 'sueter-trenzado', hex: '#C8A27A' }, debajo: { tipo: 'termica', hex: '#D9D4C8' }, abajo: { tipo: 'jeans', hex: '#2B3A55' }, zapatos: { tipo: 'botas', hex: '#4A3020' }, encima: { tipo: 'parka', hex: '#3E4A35' }, beanie: '#2B2B2B', bufanda: '#8C2F2F', guantes: '#2B2B2B' }),
  },
  {
    t: 'Paso 5 · Piernas y pies',
    d: 'Con mucho frío, ponte unos pantalones térmicos (como leggings) debajo del jean o del pantalón. Medias de lana gruesas y botas impermeables con suela que no resbale. Los pies fríos te hacen sentir frío en todo el cuerpo.',
    ropa: () => ({ arriba: { tipo: 'sueter-trenzado', hex: '#C8A27A' }, debajo: { tipo: 'termica', hex: '#D9D4C8' }, abajo: { tipo: 'jeans', hex: '#2B3A55' }, zapatos: { tipo: 'botas-nieve', hex: '#3A2A20' }, encima: { tipo: 'parka', hex: '#3E4A35' }, beanie: '#2B2B2B', bufanda: '#8C2F2F', guantes: '#2B2B2B' }),
  },
];

// Qué ponerte según cuánto frío se siente
const TABLA = [
  { r: '10° a 15°', n: 'Fresco', d: 'Camiseta o camisa + una capa ligera: suéter fino, cárdigan, sobrecamisa o chaqueta ligera.', ropa: { arriba: { tipo: 'oxford', hex: '#C9D6E8' }, abajo: { tipo: 'chino', hex: '#C8B48A' }, zapatos: { tipo: 'chukka', hex: '#6B4226' }, encima: { tipo: 'overshirt', hex: '#4E5B3A' } } },
  { r: '3° a 10°', n: 'Frío', d: 'Base + suéter + un abrigo mediano (peacoat, chaqueta acolchada o abrigo de lana). Bufanda si hay viento.', ropa: { arriba: { tipo: 'sueter', hex: '#2F4A3A' }, debajo: { tipo: 'franelilla', hex: '#FFFFFF' }, abajo: { tipo: 'chino', hex: '#1F2A44' }, zapatos: { tipo: 'botas', hex: '#4A3020' }, encima: { tipo: 'peacoat', hex: '#1F2A44' }, bufanda: '#8C2F2F' } },
  { r: '-5° a 3°', n: 'Mucho frío', d: 'Térmica + suéter grueso + parka o puffer. Gorro, bufanda y guantes. Botas.', ropa: PASOS[3].ropa() },
  { r: 'menos de -5°', n: 'Frío extremo', d: 'Todo lo anterior + pantalón térmico debajo, medias de lana y botas de nieve. Tápate la cara con la bufanda. Sal el menor tiempo posible.', ropa: PASOS[4].ropa() },
];

const CONSEJOS = [
  'Las capas deben quedar un poco sueltas: el aire atrapado entre ellas es lo que te calienta.',
  'Al entrar a un lugar con calefacción, quítate la capa de afuera para no sudar. Si sudas, al salir te da más frío.',
  'Fíjate en la "sensación térmica", no solo en la temperatura: el viento hace sentir mucho más frío. La app usa la sensación térmica para vestirte.',
  'La lana (y la lana merino) calienta aunque se moje un poco. El algodón mojado enfría.',
  'Un abrigo de color neutro (negro, gris, marino, camel u oliva) combina con todo lo que llevas debajo.',
  'Para verte bien con capas: lo de abajo más ajustado y cada capa un poco más larga y suelta que la anterior.',
];

const PREGUNTAS = [
  { p: '¿Qué capa va pegada al cuerpo?', o: ['La térmica', 'El suéter', 'La parka'], c: 0, e: 'La térmica es la base: saca el sudor de la piel.' },
  { p: 'Con mucho frío, ¿qué tela evitas en la capa base?', o: ['Lana merino', 'Algodón', 'Tela deportiva'], c: 1, e: 'El algodón se moja con el sudor y te enfría.' },
  { p: '¿Para qué sirve la capa de afuera?', o: ['Para verse elegante', 'Para cortar el viento y la nieve', 'Para sudar'], c: 1, e: 'La parka o el abrigo protegen a las otras capas del viento, la lluvia y la nieve.' },
  { p: 'Entras a una tienda con calefacción. ¿Qué haces?', o: ['Me quito la capa de afuera', 'Me pongo otra capa', 'Nada'], c: 0, e: 'Así no sudas; si sudas, al salir te da más frío.' },
];

function Pregunta({ q, i }) {
  const [r, setR] = useState(null);
  const a = useRef(new Animated.Value(1)).current;
  const elegir = (k) => {
    if (r != null) return;
    setR(k);
    Haptics.notificationAsync(k === q.c ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {});
    a.setValue(0.9); Animated.spring(a, { toValue: 1, friction: 4, useNativeDriver: true }).start();
  };
  return (
    <FadeIn delay={i * 80} style={[card, { padding: 14, marginTop: 10 }]}>
      <Text style={{ fontWeight: '700', color: C.ink }}>{q.p}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
        {q.o.map((o, k) => <Chip key={o} label={o} active={r === k} onPress={() => elegir(k)} />)}
      </View>
      {r != null ? <Animated.View style={{ transform: [{ scale: a }] }}><Text style={[T.small, { marginTop: 6, color: r === q.c ? C.good : C.bad, fontWeight: '700' }]}>{r === q.c ? '¡Correcto! ' : 'No exactamente. '}<Text style={[T.small, { fontWeight: '400' }]}>{q.e}</Text></Text></Animated.View> : null}
    </FadeIn>
  );
}

export function CapasFrio() {
  const [p, setP] = useState(0);
  const [banda, setBanda] = useState(2);
  const a = useRef(new Animated.Value(1)).current;
  const ir = (n) => {
    if (n < 0 || n >= PASOS.length) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(a, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => { setP(n); Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start(); });
  };
  const P = PASOS[p];
  const B = TABLA[banda];
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>Capas para el frío</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.body}>La regla es simple: <Text style={{ fontWeight: '700' }}>3 capas</Text>. Una pegada al cuerpo que saca el sudor, una del medio que guarda el calor y una de afuera que corta el viento. Varias capas finas calientan más que una sola muy gruesa, y te puedes quitar una cuando entras a un lugar caliente.</Text>
      </FadeIn>

      <FadeIn delay={120} style={[card, { padding: 14, marginTop: 14 }]}>
        <View style={{ flexDirection: 'row', gap: 5 }}>{PASOS.map((_, k) => <Press key={k} onPress={() => ir(k)} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k <= p ? C.accent : C.chip }} />)}</View>
        <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
          <View style={{ alignItems: 'center', marginTop: 10 }}><Muneco ropa={P.ropa()} height={300} /></View>
          <Text style={[T.h3, { marginTop: 8 }]}>{P.t}</Text>
          <Text style={[T.body, { marginTop: 4 }]}>{P.d}</Text>
        </Animated.View>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
          <Button title="Anterior" kind="light" disabled={p === 0} onPress={() => ir(p - 1)} style={{ flex: 1 }} />
          <Button title={p === PASOS.length - 1 ? 'Listo' : 'Siguiente capa'} onPress={() => (p === PASOS.length - 1 ? ir(0) : ir(p + 1))} style={{ flex: 1 }} />
        </View>
      </FadeIn>

      <FadeIn delay={180}><Text style={[T.h2, { marginTop: 20 }]}>Qué ponerte según el frío</Text></FadeIn>
      <Text style={[T.small, { marginTop: 2 }]}>Usa la sensación térmica (la que dice "se siente como").</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>{TABLA.map((x, k) => <Chip key={x.r} label={x.r} active={banda === k} onPress={() => setBanda(k)} />)}</View>
      <FadeIn key={banda} style={[card, { padding: 14, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <Muneco ropa={B.ropa} height={210} vivo={false} girable={false} />
        <View style={{ flex: 1 }}>
          <Text style={T.label}>{B.n}</Text>
          <Text style={[T.h3, { marginTop: 2 }]}>{B.r}</Text>
          <Text style={[T.body, { marginTop: 6 }]}>{B.d}</Text>
        </View>
      </FadeIn>

      <FadeIn delay={220}><Text style={[T.h2, { marginTop: 20 }]}>Así sí, así no</Text></FadeIn>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
        <View style={[card, { flex: 1, padding: 10, alignItems: 'center', borderColor: C.badLine, backgroundColor: C.badBg }]}>
          <Muneco ropa={{ arriba: { tipo: 'camiseta', hex: '#F4F1EA' }, abajo: { tipo: 'jeans', hex: '#3B5A85' }, zapatos: { tipo: 'tenis', hex: '#FFFFFF' }, encima: { tipo: 'bomber', hex: '#2B2B2B' } }} height={210} vivo={false} girable={false} />
          <Text style={{ fontWeight: '700', color: C.bad, marginTop: 6 }}>Así no</Text>
          <Text style={[T.small, { textAlign: 'center' }]}>Camiseta de algodón + chaqueta fina y tenis. Sin capa del medio, sin gorro ni guantes.</Text>
        </View>
        <View style={[card, { flex: 1, padding: 10, alignItems: 'center', borderColor: C.okLine, backgroundColor: C.okBg }]}>
          <Muneco ropa={PASOS[3].ropa()} height={210} vivo={false} girable={false} />
          <Text style={{ fontWeight: '700', color: C.good, marginTop: 6 }}>Así sí</Text>
          <Text style={[T.small, { textAlign: 'center' }]}>Térmica + suéter + parka, con gorro, bufanda, guantes y botas.</Text>
        </View>
      </View>

      <FadeIn delay={260}><Text style={[T.h2, { marginTop: 20 }]}>Consejos</Text></FadeIn>
      {CONSEJOS.map((c, k) => (
        <FadeIn key={k} delay={280 + k * 60} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{k + 1}</Text></View>
          <Text style={[T.body, { flex: 1 }]}>{c}</Text>
        </FadeIn>
      ))}

      <FadeIn delay={300}><Text style={[T.h2, { marginTop: 20 }]}>Mini examen</Text></FadeIn>
      {PREGUNTAS.map((q, k) => <Pregunta key={k} q={q} i={k} />)}
      <Text style={[T.small, { marginTop: 14 }]}>En el Armario, "Vísteme" ya arma tus capas con tu propia ropa según el clima de hoy, y te dice cuál va debajo, en medio y afuera.</Text>
    </View>
  );
}
