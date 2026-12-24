import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from '../theme';
import { FadeIn, Press, Button, Chip, Muneco, Prenda, Text } from '../ui';
import { LECCIONES, COL, AJUSTE, CUIDADO } from '../data';
import { anotar } from '../logros';
import { TIPOS } from '../armario';
import { setPantalla } from '../contexto';
import { FichaPrenda, textoGuias } from '../Clases';
import { TodasLasGuias, textoPracticas } from '../Practicas';
import { tomar, escuchar } from '../BuscadorGlobal';
import { guardar } from '../armario';
import { Icono } from '../Iconos';
import { InterruptorLuz } from '../Liquido';

function Ejemplo({ e, delay, solo }) {
  return (
    <FadeIn delay={delay} style={[card, { flex: 1, padding: 10, alignItems: 'center', borderColor: e.ok ? C.okLine : C.badLine, backgroundColor: e.ok ? C.okBg : C.badBg }]}>
      <View style={{ position: 'absolute', top: 8, right: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: e.ok ? C.good : C.bad, alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
        <Text selectable={false} style={{ color: C.white, fontWeight: '700', fontSize: 16 }}>{e.ok ? '✓' : '✕'}</Text>
      </View>
      <Muneco ropa={e.ropa} height={solo ? 280 : 230} />
      <Text style={{ fontSize: 13, color: C.ink, textAlign: 'center', marginTop: 6, fontWeight: '600' }}>{e.ok ? 'Así sí' : 'Así no'}</Text>
      <Text style={[T.small, { textAlign: 'center', marginTop: 2 }]}>{e.texto}</Text>
    </FadeIn>
  );
}

// Dibujo con etiquetas para la lección 1
function Partes() {
  const etiquetas = [
    { t: 'ARRIBA', s: 'camisa, polo, camiseta', top: 70 },
    { t: 'ABAJO', s: 'pantalón, jeans, shorts', top: 170 },
    { t: 'ZAPATOS', s: 'mocasines, tenis, botas', top: 250 },
  ];
  return (
    <FadeIn style={[card, { flexDirection: 'row', padding: 12, alignItems: 'flex-start' }]}>
      <Muneco ropa={LECCIONES[0].ejemplos[0].ropa} height={290} />
      <View style={{ flex: 1, height: 290 }}>
        {etiquetas.map((e) => (
          <View key={e.t} style={{ position: 'absolute', top: e.top - 20, left: 0, right: 0, flexDirection: 'row', alignItems: 'center' }}>
            <View style={{ width: 18, height: 2, backgroundColor: C.accent }} />
            <View style={{ marginLeft: 6, flex: 1 }}>
              <Text style={{ fontWeight: '700', color: C.accent, fontSize: 15 }}>{e.t}</Text>
              <Text style={T.small}>{e.s}</Text>
            </View>
          </View>
        ))}
      </View>
    </FadeIn>
  );
}

function GuiaAjuste() {
  return (
    <View>
      <Text style={[T.body, { marginBottom: 6 }]}>La ropa barata que te queda bien se ve mejor que la cara que te queda mal. Así debe quedarte cada prenda:</Text>
      {AJUSTE.map((a, k) => (
        <FadeIn key={a.prenda} delay={k * 80} style={[card, { padding: 14, marginTop: 12 }]}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <Prenda tipo={a.tipo} hex={COL.camel.hex} size={44} />
            <Text style={T.h3}>{a.prenda}</Text>
          </View>
          {a.ejemplos.length ? (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              {a.ejemplos.map((e, j) => (
                <View key={j} style={{ flex: 1, alignItems: 'center', borderRadius: 14, padding: 6, backgroundColor: e.ok ? C.okBg : C.badBg }}>
                  <Muneco ropa={e.ropa} height={a.ejemplos.length > 2 ? 160 : 200} />
                  <Text style={{ fontSize: 12, fontWeight: '700', color: e.ok ? C.good : C.bad, textAlign: 'center' }}>{e.ok ? '✓ ' : '✕ '}{e.texto}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {a.puntos.map((p, j) => (
            <View key={j} style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Text style={{ color: C.good, fontWeight: '700' }}>✓</Text>
              <Text style={[T.body, { flex: 1, color: C.ink }]}>{p}</Text>
            </View>
          ))}
        </FadeIn>
      ))}
    </View>
  );
}

function Cuidado() {
  return (
    <View>
      <Text style={[T.body, { marginBottom: 6 }]}>Cuidar la ropa hace que dure años y se vea cara. Así se cuida cada tela:</Text>
      {CUIDADO.map((c, k) => (
        <FadeIn key={c.t} delay={k * 70} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.h3}>{c.i} {c.t}</Text>
          {c.pasos.map((p, j) => (
            <View key={j} style={{ flexDirection: 'row', gap: 10, marginTop: 8 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                <Text selectable={false} style={{ color: C.bg, fontSize: 12, fontWeight: '700' }}>{j + 1}</Text>
              </View>
              <Text style={[T.body, { flex: 1, color: C.ink }]}>{p}</Text>
            </View>
          ))}
        </FadeIn>
      ))}
    </View>
  );
}

export default function Aprende({ abrirAjustes, abrirLogros, abrirBuscar, onLuz }) {
  const [i, setI] = useState(0);
  const [seccion, setSeccion] = useState('clases');
  const [guiaKey, setGuiaKey] = useState(0);
  // 🔎 Lo que pidió el buscador
  useEffect(() => {
    const hacer = async (p) => {
      if (!p) return;
      if (p.tipo === 'clase') { setSeccion('clases'); setI(p.i); }
      else if (p.tipo === 'guia') { await guardar('guias:ultima', p.k).catch(() => {}); setSeccion('capas'); setGuiaKey((x) => x + 1); }
      else if (p.tipo === 'seccion') setSeccion(p.s);
      scroll.current?.scrollTo({ y: 0, animated: true });
    };
    hacer(tomar(['clase', 'guia', 'seccion']));
    return escuchar((p) => { if (['clase', 'guia', 'seccion'].includes(p.tipo)) hacer(tomar(p.tipo)); });
  }, []);
  useEffect(() => { anotar({ clases: { add: i } }); }, [i]);
  useEffect(() => {
    if (seccion === 'ajuste') setPantalla('Aprende › Cómo te debe quedar la ropa', AJUSTE.map((a) => a.prenda + ': ' + a.puntos.join(' ')).join(' | '));
    else if (seccion === 'capas') setPantalla('Aprende › Guías', textoGuias + ' ' + textoPracticas + ' Regla de 3 capas: base térmica pegada al cuerpo (no algodón con mucho frío), capa media que guarda el calor (suéter, polar), capa exterior que corta viento y nieve (parka, puffer, abrigo). Más gorro, bufanda, guantes, pantalón térmico, medias de lana y botas impermeables. Según sensación térmica: 10-15° capa ligera; 3-10° base+suéter+abrigo mediano; -5 a 3° térmica+suéter grueso+parka+gorro, bufanda, guantes; menos de -5° todo + pantalón térmico y botas de nieve.');
    else if (seccion === 'cuidado') setPantalla('Aprende › Cuidado de la ropa', CUIDADO.map((c) => c.t + ': ' + c.pasos.join(' ')).join(' | '));
    else { const L2 = LECCIONES[i]; setPantalla(`Aprende › Clase ${i + 1}: ${L2.titulo}`, `${L2.nino} Ejemplos: ${L2.ejemplos.map((e) => (e.ok ? 'Así sí: ' : 'Así no: ') + e.texto).join(' ')} Pasos: ${L2.pasos.join(' ')}`); }
  }, [i, seccion]);
  const anim = useRef(new Animated.Value(1)).current;
  const scroll = useRef(null);
  const L = LECCIONES[i];

  const ir = (n) => {
    if (n < 0 || n >= LECCIONES.length) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(anim, { toValue: 0, duration: 150, useNativeDriver: true }).start(() => {
      setI(n);
      scroll.current?.scrollTo({ y: 0, animated: false });
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start();
    });
  };

  return (
    <ScrollView ref={scroll} contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
      <FadeIn style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={T.label}>Aprende a vestirte</Text>
        <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
          {onLuz ? <InterruptorLuz onTema={onLuz} /> : null}
          {abrirBuscar ? <Press onPress={abrirBuscar} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', shadowColor: C.sombra, shadowOpacity: 0.16, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}><Icono nombre="buscar" color={C.ink} size={17} /></Press> : null}
          <Press onPress={abrirLogros} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', shadowColor: C.sombra, shadowOpacity: 0.16, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}><Icono nombre="logros" color={C.ink} size={17} /></Press>
          <Press onPress={abrirAjustes} style={{ width: 38, height: 38, borderRadius: 19, backgroundColor: C.card, borderWidth: 1, borderColor: C.line, alignItems: 'center', justifyContent: 'center', shadowColor: C.sombra, shadowOpacity: 0.16, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 2 }}><Icono nombre="ajustes" color={C.ink} size={17} /></Press>
        </View>
      </FadeIn>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 12 }}>
        <Chip label="📚 Clases" active={seccion === 'clases'} onPress={() => setSeccion('clases')} />
        <Chip label="📐 Cómo te debe quedar" active={seccion === 'ajuste'} onPress={() => setSeccion('ajuste')} />
        <Chip label="🧼 Cuidado de la ropa" active={seccion === 'cuidado'} onPress={() => setSeccion('cuidado')} />
        <Chip label="Guías y trucos (14)" active={seccion === 'capas'} onPress={() => setSeccion('capas')} />
      </View>
      {seccion === 'ajuste' ? <GuiaAjuste /> : seccion === 'cuidado' ? <Cuidado /> : seccion === 'capas' ? <TodasLasGuias key={guiaKey} /> : (<>
      <Text style={[T.h1, { marginTop: 4 }]}>Clase {i + 1} de {LECCIONES.length}</Text>

      <View style={{ flexDirection: 'row', gap: 5, marginTop: 12 }}>
        {LECCIONES.map((_, k) => (
          <Press key={k} onPress={() => ir(k)} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: k <= i ? C.accent : C.chip }}><View /></Press>
        ))}
      </View>

      <Animated.View style={{ opacity: anim, transform: [{ translateX: anim.interpolate({ inputRange: [0, 1], outputRange: [24, 0] }) }] }}>
        <Text style={[T.h2, { marginTop: 18 }]}>{L.titulo}</Text>
        <View style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine, flexDirection: 'row', gap: 10 }]}>
          <Text style={{ fontSize: 24 }}>💡</Text>
          <Text style={[T.body, { flex: 1, color: C.ink }]}>{L.nino}</Text>
        </View>

        <View style={{ marginTop: 14 }}>
          {i === 0 ? (
            <Partes />
          ) : (
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {L.ejemplos.map((e, k) => <Ejemplo key={i + '-' + k} e={e} delay={k * 120} solo={L.ejemplos.length === 1} />)}
            </View>
          )}
        </View>

        <Text style={[T.h3, { marginTop: 20 }]}>Paso a paso</Text>
        {L.pasos.map((p, k) => (
          <FadeIn key={i + 'p' + k} delay={200 + k * 80} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
              <Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{k + 1}</Text>
            </View>
            <Text style={[T.body, { flex: 1, color: C.ink }]}>{p.replace(/^\d\.\s*/, '')}</Text>
          </FadeIn>
        ))}
      </Animated.View>

      <View style={{ flexDirection: 'row', gap: 10, marginTop: 24 }}>
        <Button title="← Anterior" kind="light" onPress={() => ir(i - 1)} disabled={i === 0} style={{ flex: 1 }} />
        <Button title={i === LECCIONES.length - 1 ? '¡Terminaste! 🎉' : 'Siguiente →'} onPress={() => ir(i === LECCIONES.length - 1 ? 0 : i + 1)} style={{ flex: 1 }} />
      </View>

      <FadeIn delay={300} style={[card, { padding: 16, marginTop: 24 }]}>
        <Text style={T.h3}>Tu ropa, prenda por prenda</Text>
        <Text style={[T.small, { marginTop: 4 }]}>Todas las prendas que la app conoce. Toca una prenda para ver cómo se usa.</Text>
        <CatalogoPrendas />
      </FadeIn>
      </>)}
    </ScrollView>
  );
}

const TONOS = ['oliva', 'crema', 'marino', 'camel', 'choco', 'bosque', 'terra', 'hueso', 'vino', 'khaki', 'teal', 'carbon'];
function CatalogoPrendas() {
  const cats = Object.keys(TIPOS);
  const [cat, setCat] = useState(cats[0]);
  const [ficha, setFicha] = useState(null);
  return (
    <>
      <FichaPrenda prenda={ficha} onClose={() => setFicha(null)} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10 }}>
        {cats.map((k) => <Chip key={k} label={`${k} (${TIPOS[k].length})`} active={cat === k} onPress={() => { Haptics.selectionAsync(); setCat(k); }} />)}
      </ScrollView>
      <FadeIn key={cat} style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>
        {TIPOS[cat].map(([t, n], i) => (
          <Press key={t} onPress={() => { Haptics.selectionAsync().catch(() => {}); setFicha([t, n, cat]); }} style={{ width: '25%', alignItems: 'center', marginBottom: 10 }}>
            <Prenda tipo={t} hex={(COL[TONOS[i % TONOS.length]] || COL.crema).hex} size={62} />
            <Text selectable={false} style={{ fontSize: 11, color: C.ink, textAlign: 'center' }}>{n}</Text>
          </Press>
        ))}
      </FadeIn>
    </>
  );
}
