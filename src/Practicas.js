// 🛠️ Guías prácticas: trabajo afuera en el frío, trucos de estilo, manchas,
// vestirte según tu cuerpo, organizar el clóset y comprar ropa en internet
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, TextInput, View, ActivityIndicator } from 'react-native';
import Svg, { Path, Circle, Rect, Line, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Muneco, Text } from './ui';
import { getPerfilMuneco } from './dibujos';
import { leer, guardar } from './armario';
import { Leccion, AsiSiNo, Consejos, Pregunta, TuKit, GUIAS, ContenidoGuia } from './Clases';
import { ScrollView } from 'react-native';
import { tomarFoto, achicar } from './fotos';
import { leerTablaTallas, leerClave } from './ia';

const V = (a, b, z, extra = {}) => ({ arriba: { tipo: a[0], hex: a[1], ...(a[2] || {}) }, abajo: { tipo: b[0], hex: b[1], ...(b[2] || {}) }, zapatos: { tipo: z[0], hex: z[1] }, ...extra });
const esMujer = () => getPerfilMuneco().genero === 'mujer';

// ---------- Pasos con dibujo animado ----------
function PasosDibujo({ titulo, pasos, Dibujo }) {
  const [p, setP] = useState(0);
  const a = useRef(new Animated.Value(1)).current;
  const pulso = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const l = Animated.loop(Animated.sequence([Animated.timing(pulso, { toValue: 1, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(pulso, { toValue: 0, duration: 900, easing: Easing.inOut(Easing.quad), useNativeDriver: true })]));
    l.start();
    return () => l.stop();
  }, []);
  const ir = (n) => {
    if (n < 0 || n >= pasos.length) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(a, { toValue: 0, duration: 110, useNativeDriver: true }).start(() => { setP(n); Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 7 }).start(); });
  };
  return (
    <FadeIn style={[card, { padding: 14, marginTop: 12 }]}>
      <Text style={T.h3}>{titulo}</Text>
      <View style={{ flexDirection: 'row', gap: 5, marginTop: 8 }}>{pasos.map((_, k) => <Press key={k} onPress={() => ir(k)} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k <= p ? C.accent : C.chip }} />)}</View>
      <Animated.View style={{ alignItems: 'center', marginTop: 10, opacity: a, transform: [{ scale: a.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) }] }}>
        {Dibujo ? <Dibujo paso={p} pulso={pulso} /> : pasos[p].ropa ? <Muneco ropa={pasos[p].ropa()} height={260} /> : null}
        <Text style={[T.label, { marginTop: 8, alignSelf: 'flex-start' }]}>Paso {p + 1} de {pasos.length}</Text>
        <Text style={[T.body, { marginTop: 2, alignSelf: 'flex-start' }]}>{pasos[p].d}</Text>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
        <Button title="Anterior" kind="light" disabled={p === 0} onPress={() => ir(p - 1)} style={{ flex: 1 }} />
        <Button title={p === pasos.length - 1 ? 'Otra vez' : 'Siguiente'} onPress={() => ir(p === pasos.length - 1 ? 0 : p + 1)} style={{ flex: 1 }} />
      </View>
    </FadeIn>
  );
}
const AG = Animated.createAnimatedComponent(G);
// Flecha que se mueve para indicar el movimiento
function Flecha({ d, pulso, color }) {
  return <AG opacity={pulso.interpolate({ inputRange: [0, 1], outputRange: [0.35, 1] })}><Path d={d} stroke={color || C.accent} strokeWidth={2.4} fill="none" strokeLinecap="round" strokeLinejoin="round" /></AG>;
}

// 👔 Nudo de corbata (nudo sencillo)
function DibujoCorbata({ paso, pulso }) {
  const t = '#6E1A2C', ts = '#4A1020', cuello = '#E8E4DC';
  const base = [<Path key="c" d="M30 6 L50 22 L70 6 L74 14 L50 34 L26 14 Z" fill={cuello} stroke="#BDB6AA" strokeWidth={1} />];
  const ancho = (d) => <Path d={d} fill={t} stroke={ts} strokeWidth={1} />;
  const estrecho = (d) => <Path d={d} fill="#8A2A3A" stroke={ts} strokeWidth={1} />;
  const pasos = [
    <G key="1">{base}{estrecho('M57 18 L62 18 L63 70 L58 72 Z')}{ancho('M38 18 L46 18 L44 118 L36 120 L34 112 Z')}<Flecha d="M40 100 L40 112 M36 108 L40 113 L44 108" pulso={pulso} /></G>,
    <G key="2">{base}{estrecho('M57 18 L62 18 L63 70 L58 72 Z')}{ancho('M38 18 L46 18 L66 40 L62 46 Z')}{ancho('M62 40 L68 44 L48 118 L40 116 Z')}<Flecha d="M70 48 Q60 56 52 50" pulso={pulso} /></G>,
    <G key="3">{base}{estrecho('M57 18 L62 18 L63 70 L58 72 Z')}{ancho('M36 38 L66 38 L66 46 L36 46 Z')}{ancho('M38 18 L46 18 L40 40 Z')}<Flecha d="M30 42 L22 42 M26 38 L21 42 L26 46" pulso={pulso} /></G>,
    <G key="4">{base}{estrecho('M57 18 L62 18 L63 70 L58 72 Z')}{ancho('M42 38 L58 38 L56 48 L44 48 Z')}{ancho('M46 18 L54 18 L54 38 L46 38 Z')}<Flecha d="M50 30 L50 12 M46 16 L50 11 L54 16" pulso={pulso} /></G>,
    <G key="5">{base}{ancho('M44 22 L56 22 L54 34 L46 34 Z')}{ancho('M46 34 L54 34 L60 96 L50 108 L40 96 Z')}<Path d="M47 40 L53 38 M45 60 L56 57" stroke={ts} strokeWidth={0.8} /><Flecha d="M64 30 L56 28 M60 24 L55 28 L60 32" pulso={pulso} /></G>,
  ];
  return <Svg width={200} height={240} viewBox="0 0 100 120">{pasos[paso]}</Svg>;
}
// 👕 Doblar una camiseta (método rápido)
function DibujoDoblar({ paso, pulso }) {
  const c = '#3B5A85', s = '#2A4060';
  const formas = [
    'M25 25 L40 18 L60 18 L75 25 L88 40 L78 48 L72 42 L72 95 L28 95 L28 42 L22 48 L12 40 Z',
    'M40 18 L60 18 L75 25 L88 40 L78 48 L72 42 L72 95 L40 95 Z',
    'M40 18 L60 18 L60 95 L40 95 Z',
    'M40 56 L60 56 L60 95 L40 95 Z',
  ];
  const flechas = ['M20 60 Q34 48 46 56', 'M80 60 Q66 48 54 56', 'M50 30 Q64 50 50 70', ''];
  return (
    <Svg width={200} height={220} viewBox="0 0 100 110">
      <Path d={formas[Math.min(paso, 3)]} fill={c} stroke={s} strokeWidth={1.2} />
      {paso < 3 ? <Line x1={paso === 0 ? 40 : paso === 1 ? 60 : 40} y1={paso === 2 ? 56 : 18} x2={paso === 0 ? 40 : paso === 1 ? 60 : 60} y2={paso === 2 ? 56 : 95} stroke="#F4F1EA" strokeWidth={1} strokeDasharray="3 2" /> : null}
      {flechas[paso] ? <Flecha d={flechas[paso]} pulso={pulso} /> : null}
    </Svg>
  );
}
// 👟 Cordones planos (en escalera)
function DibujoCordones({ paso, pulso }) {
  const ojales = [0, 1, 2, 3, 4].map((i) => 30 + i * 16);
  const lineas = [];
  if (paso >= 0) lineas.push(<Line key="b" x1={36} y1={ojales[4]} x2={64} y2={ojales[4]} stroke="#F4F1EA" strokeWidth={3.2} strokeLinecap="round" />);
  if (paso >= 1) [3, 1].forEach((k) => lineas.push(<Line key={'i' + k} x1={36} y1={ojales[k]} x2={64} y2={ojales[k]} stroke="#F4F1EA" strokeWidth={3.2} strokeLinecap="round" />));
  if (paso >= 2) [2, 0].forEach((k) => lineas.push(<Line key={'d' + k} x1={36} y1={ojales[k]} x2={64} y2={ojales[k]} stroke="#F4F1EA" strokeWidth={3.2} strokeLinecap="round" />));
  return (
    <Svg width={180} height={220} viewBox="0 0 100 120">
      <Path d="M28 14 Q50 4 72 14 L76 104 Q50 116 24 104 Z" fill="#7B4A2A" stroke="#4A2C18" strokeWidth={1.2} />
      <Path d="M40 18 L60 18 L58 100 L42 100 Z" fill="#5A3A22" />
      {ojales.map((y) => <G key={y}><Circle cx={36} cy={y} r={2.4} fill="#2B1E16" /><Circle cx={64} cy={y} r={2.4} fill="#2B1E16" /></G>)}
      {lineas}
      {paso === 3 ? <Path d="M50 22 Q40 10 46 6 M50 22 Q60 10 54 6" stroke="#F4F1EA" strokeWidth={3} fill="none" strokeLinecap="round" /> : null}
      {paso < 3 ? <Flecha d={paso === 0 ? 'M36 92 L64 92' : paso === 1 ? 'M64 74 Q72 66 64 58' : 'M36 58 Q28 50 36 42'} pulso={pulso} /> : null}
    </Svg>
  );
}

// ---------- 1. Trabajar afuera en el frío ----------
const TRABAJO = () => ({
  titulo: 'Trabajar afuera en el frío',
  intro: 'Si trabajas en la calle, en obras o moviéndote todo el día, la ropa tiene que abrigar, dejarte moverte y ser segura. La clave: capas que te puedas quitar, nada suelto que se enganche, y manos y pies siempre secos.',
  pasos: [
    { t: '1 · Térmica pegada al cuerpo', d: 'Arriba y abajo: camiseta térmica y pantalón térmico bajo el pantalón de trabajo. Que sea deportiva o de lana merino, nunca de algodón: cuando sudas subiendo escaleras o cargando cosas, el algodón se moja y te enfría.', ropa: () => V(['termica', '#3A3A3A'], ['carpenter', '#6B5A3A'], ['botas-trabajo', '#5A3A22']) },
    { t: '2 · Capa media resistente', d: 'Camisa de franela gruesa, sudadera o polar. Que no te apriete los brazos: necesitas levantarlos y estirarte.', ropa: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['carpenter', '#6B5A3A'], ['botas-trabajo', '#5A3A22'], { debajo: { tipo: 'termica', hex: '#3A3A3A' } }) },
    { t: '3 · Chaqueta de trabajo', d: 'Acolchada, resistente, con bolsillos y que corte el viento. Un chaleco acolchado es buena idea cuando necesitas mover mucho los brazos.', ropa: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['carpenter', '#6B5A3A'], ['botas-trabajo', '#5A3A22'], { encima: { tipo: 'utility', hex: '#4A4636' } }) },
    { t: '4 · Gorro y guantes de trabajo', d: 'Gorro de lana fino (que quepa bajo el casco si usas) y guantes de trabajo con forro que te dejen agarrar herramientas y cables. Lleva un segundo par por si se mojan.', ropa: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['carpenter', '#6B5A3A'], ['botas-trabajo', '#5A3A22'], { encima: { tipo: 'utility', hex: '#4A4636' }, beanie: '#2B2B2B', guantes: '#5A4A2A' }) },
    { t: '5 · Botas de seguridad', d: 'Impermeables, con punta reforzada si tu trabajo lo pide y suela antideslizante. Medias de lana gruesas (lleva otro par de repuesto).', ropa: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['carpenter', '#6B5A3A'], ['botas-trabajo', '#5A3A22'], { encima: { tipo: 'utility', hex: '#4A4636' }, beanie: '#2B2B2B', guantes: '#5A4A2A', largo: 'corto', medias: { largo: 'media', hex: '#5A5A5A' } }) },
  ],
  consejos: [
    'Nada suelto: bufandas largas, cordones colgando o chaquetas abiertas se pueden enganchar en máquinas, escaleras o puertas. Mejor un cuello de polar (braga) que una bufanda.',
    'Lleva en la mochila: medias secas, guantes de repuesto y una térmica extra.',
    'Si entras y sales de edificios con calefacción, quítate la chaqueta adentro para no sudar.',
    'Colores oscuros o tierra (café, oliva, gris) disimulan la suciedad del trabajo.',
    'Si trabajas cerca de tráfico o máquinas, usa un chaleco de alta visibilidad encima de todo.',
    'Las manos frías pierden fuerza y precisión: calienta los guantes dentro de la chaqueta antes de ponértelos.',
  ],
  preguntas: [
    { p: '¿Qué llevas en lugar de una bufanda larga para trabajar?', o: ['Nada', 'Un cuello de polar', 'Una corbata'], c: 1, e: 'Abriga igual y no se engancha.' },
    { p: '¿Qué llevas de repuesto en la mochila?', o: ['Medias y guantes secos', 'Otra chaqueta', 'Nada'], c: 0, e: 'Los pies y las manos mojados se enfrían muy rápido.' },
  ],
});

// ---------- 2. Trucos de estilo ----------
function Trucos() {
  const m = esMujer();
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>Trucos de estilo</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>Detalles pequeños que hacen que la misma ropa se vea mucho mejor. Sigue cada uno paso a paso.</Text></FadeIn>
      <PasosDibujo titulo="Nudo de corbata (el más fácil)" Dibujo={DibujoCorbata} pasos={[
        { d: 'Ponte la corbata alrededor del cuello con la parte ancha a tu derecha (en el dibujo, a la izquierda) y mucho más larga que la estrecha: que la punta ancha te llegue a la mitad del muslo.' },
        { d: 'Cruza la parte ancha por encima de la estrecha.' },
        { d: 'Pásala por detrás de la estrecha y vuelve a cruzarla por delante, de lado a lado.' },
        { d: 'Súbela por detrás, por el hueco del cuello.' },
        { d: 'Bájala por dentro del nudo de adelante y aprieta subiendo el nudo hasta el cuello. La punta debe llegar a la hebilla del cinturón.' },
      ]} />
      <PasosDibujo titulo="Arremangar la camisa" pasos={[
        { d: 'Desabrocha el botón del puño (y el pequeño de más arriba, si tiene).', ropa: () => V(['oxford', '#C9D6E8'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A' }) },
        { d: 'Dobla el puño hacia arriba una vez, del ancho del puño.', ropa: () => V(['oxford', '#C9D6E8'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A' }) },
        { d: 'Dóblalo otra vez hasta justo debajo del codo y deja el borde parejo. Así se ve arreglado y relajado a la vez.', ropa: () => V(['oxford', '#C9D6E8'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A', arremangada: true }) },
      ]} />
      <PasosDibujo titulo={m ? 'Meter la blusa o camisa para que no se salga' : 'Meter la camisa para que no se salga'} pasos={[
        { d: 'Ponte el pantalón sin abrochar y mete la camisa bien al fondo, por todos lados.', ropa: () => V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { dentro: false }) },
        { d: 'Pellizca la tela que sobra a cada lado de la cintura y dóblala hacia atrás, pegada al cuerpo (el "truco militar").', ropa: () => V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { dentro: true }) },
        { d: 'Sujeta los dobleces, abrocha el pantalón y ponte el cinturón. La camisa queda lisa y no se sale en todo el día.', ropa: () => V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { dentro: true, cinturon: '#2B1E16' }) },
      ]} />
      <PasosDibujo titulo="Doblar el ruedo del jean" pasos={[
        { d: 'Úsalo cuando el jean te queda un poco largo y quieres mostrar las botas o los tenis.', ropa: () => V(['camiseta', '#F4F1EA'], ['jeans', '#2B3A55'], ['botas', '#5A3A22'], { largo: 'largo' }) },
        { d: 'Dóblalo hacia afuera una vez, de unos 4 dedos de ancho, y otra vez más. Que quede parejo y justo arriba del tobillo o sobre la bota.', ropa: () => V(['camiseta', '#F4F1EA'], ['jeans', '#2B3A55'], ['botas', '#5A3A22'], { ruedo: true }) },
      ]} />
      <PasosDibujo titulo="Cordones planos (se ven más limpios)" Dibujo={DibujoCordones} pasos={[
        { d: 'Pasa el cordón recto por los dos ojales de abajo, por fuera, y deja los dos lados del mismo largo.' },
        { d: 'Con el lado derecho, sube por dentro, sáltate un ojal y crúzalo recto al otro lado.' },
        { d: 'Haz lo mismo con el lado izquierdo en los ojales que quedaron. Por fuera solo se ven barras rectas, como una escalera.' },
        { d: 'Amarra arriba y mete las puntas sobrantes dentro del zapato si prefieres un look más limpio.' },
      ]} />
    </View>
  );
}

// ---------- 3. Quitar manchas ----------
const MANCHAS = [
  { k: 'Sudor amarillo', pasos: ['Mezcla bicarbonato con un poco de agua hasta hacer una pasta.', 'Agrega un chorrito de vinagre blanco o agua oxigenada (solo en ropa blanca).', 'Frota con un cepillo de dientes viejo y deja actuar 30 minutos.', 'Lava normal con agua fría o tibia.'], no: 'No uses cloro: con el sudor deja la mancha más amarilla.' },
  { k: 'Desodorante blanco', pasos: ['Frota la mancha con otra parte de la misma prenda (tela con tela): suele salir sola.', 'Si no sale, frota con una media de nylon o una toallita húmeda.'], no: 'Deja secar el desodorante antes de vestirte para evitarla.' },
  { k: 'Grasa o aceite', pasos: ['Quita lo que sobre con papel, sin frotar.', 'Echa jabón de lavar platos directo en la mancha y frota suave con los dedos.', 'Deja 15 minutos y lava con el agua más caliente que permita la etiqueta.'], no: 'No la metas a la secadora hasta que salga: el calor la fija.' },
  { k: 'Café o té', pasos: ['Pon la mancha bajo el chorro de agua fría por el revés.', 'Frota con un poco de jabón de lavar ropa líquido.', 'Lava normal.'], no: 'No uses agua caliente al principio.' },
  { k: 'Vino o jugo', pasos: ['Seca con papel sin frotar.', 'Echa sal o bicarbonato encima para que absorba.', 'Enjuaga con agua fría y frota con jabón líquido.', 'Lava normal.'], no: 'No frotes en círculos: se extiende.' },
  { k: 'Sangre', pasos: ['Enjuaga enseguida con agua FRÍA por el revés.', 'Frota con jabón o con agua oxigenada (solo en telas blancas o claras).', 'Lava en frío.'], no: 'Nunca agua caliente: cocina la sangre y la fija para siempre.' },
  { k: 'Barro', pasos: ['Deja que se seque por completo.', 'Cepilla el barro seco.', 'Frota lo que quede con jabón y lava normal.'], no: 'No lo limpies mojado: se mete más en la tela.' },
  { k: 'Pasto', pasos: ['Frota con alcohol o vinagre blanco.', 'Echa jabón líquido y deja 15 minutos.', 'Lava normal.'], no: '' },
  { k: 'Tinta de bolígrafo', pasos: ['Pon papel debajo de la mancha.', 'Echa alcohol o gel antibacterial y presiona con un algodón (cámbialo cuando se manche).', 'Lava normal.'], no: 'No frotes fuerte: se extiende.' },
  { k: 'Pintura de agua', pasos: ['Enjuaga mientras está fresca con agua tibia y jabón.', 'Frota con un cepillo y lava.'], no: 'Si la pintura es de aceite, necesitas aguarrás y llevarla a la tintorería.' },
  { k: 'Maquillaje', pasos: ['Quita lo que sobre con una cuchara.', 'Frota con jabón de platos o agua micelar.', 'Lava normal.'], no: '' },
  { k: 'Chicle', pasos: ['Pon la prenda en una bolsa en el congelador 1 hora.', 'Raspa el chicle duro con una cuchara.', 'Lava normal.'], no: '' },
];
function Manchas() {
  const [k, setK] = useState(0);
  const M = MANCHAS[k];
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>Quitar manchas</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>La regla de oro: actúa rápido, seca sin frotar y prueba primero en una parte que no se vea. Seda, lana fina, cuero y gamuza: mejor a la tintorería.</Text></FadeIn>
      <Text style={[T.label, { marginTop: 14 }]}>¿Qué mancha tienes?</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{MANCHAS.map((x, i) => <Chip key={x.k} label={x.k} active={k === i} onPress={() => { Haptics.selectionAsync().catch(() => {}); setK(i); }} />)}</View>
      <FadeIn key={k} style={[card, { padding: 14, marginTop: 8 }]}>
        <Text style={T.h3}>{M.k}</Text>
        {M.pasos.map((p, i) => (
          <FadeIn key={i} delay={i * 80} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
            <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{i + 1}</Text></View>
            <Text style={[T.body, { flex: 1 }]}>{p}</Text>
          </FadeIn>
        ))}
        {M.no ? <Text style={[T.body, { marginTop: 12, color: C.bad, fontWeight: '600' }]}>{M.no}</Text> : null}
      </FadeIn>
    </View>
  );
}

// ---------- 4. Vestirte según tu cuerpo ----------
const CUERPO = {
  bajo: { t: 'Si eres de estatura baja', c: ['Ropa de un solo color o del mismo tono arriba y abajo: alarga la figura.', 'Pantalón que llegue justo al zapato, sin arrugas abajo.', 'Chaquetas cortas que terminen en la cadera; evita abrigos muy largos.', 'Rayas verticales y cuello V alargan.'], no: () => V(['camiseta', '#F4F1EA'], ['chino', '#2B2B2B'], ['tenis', '#FFFFFF'], { largo: 'largo', encima: { tipo: 'abrigo', hex: '#C8B48A' } }), si: () => V(['cuello-v', '#1F2A44'], ['chino', '#1F2A44'], ['chukka', '#2B1E16'], { encima: { tipo: 'bomber', hex: '#2B2B2B' } }), tn: 'Mucho contraste y abrigo largo: te "corta" en partes.', ts: 'Tonos parecidos y chaqueta corta: te ves más alto.' },
  alto: { t: 'Si eres alto', c: ['Puedes usar abrigos largos y capas sin problema.', 'El contraste arriba y abajo (camisa clara, pantalón oscuro) te equilibra.', 'Rayas horizontales y cuadros te quedan bien.', 'Revisa que las mangas y el pantalón te lleguen bien: a la gente alta suelen quedarle cortos.'], no: () => V(['oxford', '#1F2A44'], ['chino', '#1F2A44'], ['tenis', '#1F2A44'], { largo: 'corto' }), si: () => V(['oxford', '#F4F1EA'], ['chino', '#1F2A44'], ['chukka', '#6B4226'], { encima: { tipo: 'abrigo', hex: '#4A4A4A' } }), tn: 'Pantalón corto y todo de un color: te ves más largo y flaco.', ts: 'Contraste y abrigo largo: proporcionado.' },
  delgado: { t: 'Si eres delgado', c: ['Capas: camisa con suéter, chaqueta encima. Te dan volumen.', 'Telas con cuerpo: franela, pana, lana, mezclilla gruesa.', 'Ajustado pero no pegado; nada demasiado grande.', 'Colores claros y cuadros dan sensación de más volumen.'], no: () => V(['camiseta', '#2B2B2B'], ['jeans', '#2B2B2B', { fit: 'ajustado' }], ['tenis', '#2B2B2B'], { ajuste: 'apretado' }), si: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['chino', '#C8B48A'], ['botas', '#5A3A22'], { debajo: { tipo: 'camiseta', hex: '#F4F1EA' }, encima: { tipo: 'overshirt', hex: '#4E5B3A' } }), tn: 'Todo negro y pegado: te ves más delgado.', ts: 'Capas, cuadros y telas con cuerpo.' },
  normal: { t: 'Cuerpo promedio', c: ['Casi todo te queda bien: la clave es que te quede a tu medida.', 'Los hombros de la camisa en tus hombros y el pantalón sin arrugas abajo.', 'Juega con capas y colores de tu paleta.'], no: () => V(['camiseta', '#4A4A4A'], ['jeans', '#3B5A85', { fit: 'ancho' }], ['tenis', '#FFFFFF'], { ajuste: 'grande' }), si: () => V(['camiseta', '#4A4A4A'], ['jeans', '#3B5A85'], ['tenis', '#FFFFFF']), tn: 'Todo grande: escondes tu forma.', ts: 'A tu medida.' },
  atletico: { t: 'Si eres atlético', c: ['Busca cortes "athletic fit": más espacio en pecho y muslos, más estrechos en cintura y tobillo.', 'Evita camisas muy pegadas: marcan demasiado y se ven pequeñas.', 'Cuello V y henley lucen los hombros sin exagerar.', 'Pantalón con algo de elástico para los muslos.'], no: () => V(['camiseta', '#2B2B2B'], ['jeans', '#2B3A55', { fit: 'ajustado' }], ['tenis', '#FFFFFF'], { ajuste: 'apretado' }), si: () => V(['henley', '#4E5B3A'], ['chino', '#C8B48A'], ['chukka', '#6B4226']), tn: 'Camiseta pegada: parece una talla menos.', ts: 'Henley y chino con espacio: se ve natural.' },
  robusto: { t: 'Si eres robusto', c: ['Colores oscuros arriba (marino, gris, negro, oliva) estilizan.', 'Ropa que caiga recta, ni pegada ni muy grande.', 'Camisas con cuello y chaquetas abiertas crean una línea vertical que alarga.', 'Evita rayas horizontales gruesas y telas brillantes.'], no: () => V(['polo', '#C0392B', { est: 'rayas' }], ['shorts', '#C8B48A'], ['tenis', '#FFFFFF'], { ajuste: 'apretado' }), si: () => V(['oxford', '#1F2A44'], ['chino', '#3A3A3A'], ['chukka', '#2B1E16'], { encima: { tipo: 'blazer', hex: '#4A4A4A' } }), tn: 'Rayas anchas de color fuerte y pegado.', ts: 'Oscuro arriba y chaqueta abierta: línea vertical.' },
};
function SegunCuerpo() {
  const pm = getPerfilMuneco();
  const tuEst = pm.estatura === 'bajo' ? 'bajo' : pm.estatura === 'alto' ? 'alto' : null;
  const tuCuerpo = ['delgado', 'atletico', 'robusto'].includes(pm.cuerpo) ? pm.cuerpo : 'normal';
  const [k, setK] = useState(tuEst || tuCuerpo);
  const X = CUERPO[k];
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>Vestirte según tu cuerpo</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>En Ajustes pusiste: estatura {pm.estatura === 'bajo' ? 'baja' : pm.estatura === 'alto' ? 'alta' : 'mediana'} y cuerpo {({ delgado: 'delgado', atletico: 'atlético', robusto: 'robusto' })[pm.cuerpo] || 'normal'}. Te muestro primero lo tuyo; toca los otros para comparar.</Text></FadeIn>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 10 }}>{[['bajo', 'Bajo'], ['alto', 'Alto'], ['delgado', 'Delgado'], ['normal', 'Promedio'], ['atletico', 'Atlético'], ['robusto', 'Robusto']].map(([v, n]) => <Chip key={v} label={(v === tuEst || v === tuCuerpo ? 'Tú: ' : '') + n} active={k === v} onPress={() => { Haptics.selectionAsync().catch(() => {}); setK(v); }} />)}</View>
      <View key={k}>
        <FadeIn style={[card, { padding: 14, marginTop: 8 }]}>
          <Text style={T.h3}>{X.t}</Text>
          {X.c.map((c, i) => <FadeIn key={i} delay={i * 60} style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}><Text style={{ color: C.accent, fontWeight: '800' }}>·</Text><Text style={[T.body, { flex: 1 }]}>{c}</Text></FadeIn>)}
        </FadeIn>
        <AsiSiNo pares={[{ no: { ropa: X.no, t: X.tn }, si: { ropa: X.si, t: X.ts } }]} titulo="Antes y después" />
      </View>
    </View>
  );
}

// ---------- 5. Organizar tu clóset ----------
function Organizar() {
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>Organizar tu clóset</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>Un clóset ordenado te ahorra tiempo en la mañana, cuida tu ropa y te deja ver todo lo que tienes.</Text></FadeIn>
      <PasosDibujo titulo="Doblar una camiseta en segundos" Dibujo={DibujoDoblar} pasos={[
        { d: 'Pon la camiseta boca abajo y lisa. Dobla la manga y el lado izquierdo hacia el centro.' },
        { d: 'Haz lo mismo con el lado derecho: queda un rectángulo.' },
        { d: 'Dóblala por la mitad de abajo hacia arriba.' },
        { d: 'Guárdala "de pie" en el cajón, una al lado de otra: así ves todas de un vistazo y no se arrugan.' },
      ]} />
      <FadeIn delay={120} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Qué se cuelga y qué se dobla</Text>
        <Text style={[T.label, { marginTop: 10 }]}>Colgar</Text>
        <Text style={[T.body, { marginTop: 2 }]}>Camisas, blazers, chaquetas, abrigos, pantalones de vestir, vestidos y todo lo que se arrugue.</Text>
        <Text style={[T.label, { marginTop: 10 }]}>Doblar</Text>
        <Text style={[T.body, { marginTop: 2 }]}>Suéteres (colgados se estiran y les salen picos en los hombros), camisetas, jeans, ropa deportiva, térmicas y ropa interior.</Text>
      </FadeIn>
      <Consejos l={[
        'Ordena por categoría y, dentro de cada una, por color de claro a oscuro: armar outfits se vuelve rapidísimo.',
        'Usa ganchos iguales (de madera o de terciopelo): la ropa se ve pareja y no se resbala.',
        'Deja la ropa de la temporada a la mano y guarda la otra arriba o en cajas. La app te avisa cuándo cambiarla.',
        'Zapatos: limpios antes de guardarlos, con hormas o papel adentro, y lejos del sol.',
        'Lo que no usaste en un año, regálalo o véndelo (la app te lo muestra en "Ropa olvidada").',
        'Deja espacio entre ganchos: la ropa apretada se arruga y no respira.',
      ]} />
    </View>
  );
}

// ---------- 6. Comprar ropa en internet ----------
const K_MEDIDAS = 'medidas:cuerpo';
const MEDIDAS = [
  ['pecho', 'Pecho', 'Pasa la cinta por la parte más ancha del pecho, debajo de las axilas, sin apretar.'],
  ['cintura', 'Cintura', 'Mide donde normalmente llevas el pantalón, con la cinta recta.'],
  ['cadera', 'Cadera', 'La parte más ancha de la cadera, con los pies juntos.'],
  ['entrepierna', 'Largo de pierna (entrepierna)', 'Desde la entrepierna hasta el suelo, por dentro de la pierna, descalzo.'],
  ['cuello', 'Cuello', 'Alrededor de la base del cuello, dejando un dedo de espacio.'],
  ['manga', 'Largo de manga', 'Desde el centro de la nuca, por el hombro y el codo doblado, hasta la muñeca.'],
  ['pie', 'Largo del pie', 'Pisa un papel, marca el talón y el dedo más largo, y mide la distancia.'],
];
function tallaAprox(m, mujer) {
  const p = Number(m.pecho), c = Number(m.cintura);
  const t = [];
  if (p) {
    const r = mujer ? [[82, 'XS'], [88, 'S'], [94, 'M'], [102, 'L'], [110, 'XL'], [999, 'XXL']] : [[88, 'XS'], [94, 'S'], [102, 'M'], [110, 'L'], [118, 'XL'], [999, 'XXL']];
    t.push(`Arriba: talla ${r.find(([x]) => p < x)[1]} aproximada (pecho ${p} cm).`);
  }
  if (c) t.push(`Pantalón: cintura ${Math.round(c / 2.54)} pulgadas${m.entrepierna ? `, largo ${Math.round(Number(m.entrepierna) / 2.54)}` : ''} (las tallas tipo "${Math.round(c / 2.54)}x${m.entrepierna ? Math.round(Number(m.entrepierna) / 2.54) : '30'}").`);
  if (m.cuello) t.push(`Camisa de vestir: cuello ${(Number(m.cuello) / 2.54).toFixed(1)} pulgadas.`);
  return t;
}
function ComprarOnline() {
  const [m, setM] = useState({});
  const [abierto, setAbierto] = useState(null);
  const [que, setQue] = useState('');
  const [cargando, setCargando] = useState(false);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { leer(K_MEDIDAS, {}).then(setM); }, []);
  const poner = (k, v) => { const n = { ...m, [k]: v.replace(/[^0-9.]/g, '') }; setM(n); guardar(K_MEDIDAS, n).catch(() => {}); };
  const aprox = tallaAprox(m, esMujer());
  const leerTabla = async (desde) => {
    setError(''); setRes(null);
    if (!(await leerClave())) { setError('Conecta la IA en la pestaña IA para leer tablas de tallas.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setCargando(true);
    try {
      const img = await achicar(u, 1100, true);
      const medidasCm = Object.fromEntries(Object.entries(m).filter(([, v]) => v).map(([k, v]) => [k + ' (cm)', v]));
      setRes(await leerTablaTallas(img.base64, medidasCm, que.trim()));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude leer la tabla. Prueba con una captura más clara donde se vean los números.'); }
    setCargando(false);
  };
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>Comprar ropa en internet</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>Cada tienda tiene sus propias tallas: una M de una marca puede ser L en otra. Por eso lo seguro es medirte una vez y comparar con la tabla de tallas de cada tienda. Necesitas una cinta métrica de costura.</Text></FadeIn>
      <FadeIn delay={100} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>Tus medidas (en centímetros)</Text>
        <Text style={T.small}>Toca el nombre de cada medida para ver cómo tomarla. Se guardan solas.</Text>
        {MEDIDAS.map(([k, n, como]) => (
          <View key={k} style={{ marginTop: 10 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Press onPress={() => setAbierto(abierto === k ? null : k)} style={{ flex: 1 }}><Text selectable={false} style={{ color: C.ink, fontWeight: '600' }}>{n} <Text style={{ color: C.accent, fontSize: 12 }}>{abierto === k ? 'ocultar' : '¿cómo?'}</Text></Text></Press>
              <TextInput value={m[k] || ''} onChangeText={(v) => poner(k, v)} keyboardType="numeric" placeholder="cm" placeholderTextColor={C.muted} style={{ width: 80, textAlign: 'center', backgroundColor: C.bg, borderRadius: 10, borderWidth: 1, borderColor: C.line, paddingVertical: 6, color: C.ink }} />
            </View>
            {abierto === k ? <FadeIn><Text style={[T.small, { marginTop: 4 }]}>{como}</Text></FadeIn> : null}
          </View>
        ))}
        {aprox.length ? <View style={{ marginTop: 14 }}><Text style={T.label}>Tu talla aproximada</Text>{aprox.map((t) => <Text key={t} style={[T.body, { marginTop: 4 }]}>{t}</Text>)}<Text style={[T.small, { marginTop: 4 }]}>Es una guía general: confirma siempre con la tabla de la tienda.</Text></View> : null}
      </FadeIn>
      <FadeIn delay={140} style={[card, { padding: 14, marginTop: 12 }]}>
        <Text style={T.h3}>¿Qué talla pido en esta tienda?</Text>
        <Text style={[T.small, { marginTop: 2 }]}>Toma una captura de la tabla de tallas de la tienda y la IA te dice qué talla pedir con tus medidas.</Text>
        <TextInput value={que} onChangeText={setQue} placeholder="¿Qué prenda es? (ej. chaqueta, jean slim)" placeholderTextColor={C.muted} style={{ backgroundColor: C.bg, borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 10, color: C.ink, marginTop: 10 }} />
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <Button title="Captura de la galería" onPress={() => leerTabla('galeria')} style={{ flex: 1 }} />
          <Button title="Foto" kind="light" onPress={() => leerTabla('camara')} style={{ flex: 1 }} />
        </View>
        {cargando ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Leyendo la tabla…</Text></View> : null}
        {error ? <Text style={[T.body, { color: C.bad, marginTop: 10 }]}>{error}</Text> : null}
        {res ? (
          <FadeIn style={{ marginTop: 12 }}>
            <Text style={T.label}>Pide la talla</Text>
            <Text style={[T.h1, { color: C.accent }]}>{res.talla}</Text>
            <Text style={[T.body, { marginTop: 4 }]}>{res.explicacion}</Text>
            {res.dudas ? <Text style={[T.small, { marginTop: 6, color: C.warn }]}>{res.dudas}</Text> : null}
          </FadeIn>
        ) : null}
      </FadeIn>
      <Consejos l={[
        'Lee las reseñas: si muchos dicen "talla chico" o "talla grande", ajusta.',
        'Busca en la descripción las medidas de la prenda (largo, pecho): compáralas con una prenda tuya que te quede perfecta, acostada y medida.',
        'Revisa la política de devolución antes de comprar.',
        'Guarda en la app tu talla en cada marca que te quede bien ("Tallas por marca" en tu armario).',
      ]} />
    </View>
  );
}

export function GuiaPractica({ k }) {
  if (k === 'trabajo') return <View><TuKit clima="trabajo" /><Leccion L={TRABAJO()} /></View>;
  if (k === 'trucos') return <Trucos />;
  if (k === 'manchas') return <Manchas />;
  if (k === 'cuerpo') return <SegunCuerpo />;
  if (k === 'organizar') return <Organizar />;
  if (k === 'online') return <ComprarOnline />;
  return null;
}
export const GUIAS_PRACTICAS = [['trabajo', 'Trabajo afuera en el frío'], ['trucos', 'Trucos de estilo'], ['manchas', 'Quitar manchas'], ['cuerpo', 'Según tu cuerpo'], ['organizar', 'Organizar el clóset'], ['online', 'Comprar en internet']];
export const textoPracticas = 'Guías prácticas: ropa para trabajar afuera en el frío (térmica, franela, chaqueta de trabajo, guantes de trabajo, botas de seguridad, nada suelto que se enganche, repuestos en la mochila), trucos (nudo de corbata, arremangar, meter la camisa, doblar el ruedo, cordones planos), quitar manchas (sudor, desodorante, grasa, café, vino, sangre con agua fría, barro seco, pasto, tinta con alcohol, pintura, maquillaje, chicle congelado), vestirse según el cuerpo, organizar el clóset y comprar online con medidas.';

// Todas las guías juntas (las de clima y vestimenta + las prácticas)
export function TodasLasGuias() {
  const todas = [...GUIAS, ...GUIAS_PRACTICAS];
  const [k, setK] = useState('frio');
  useEffect(() => { leer('guias:ultima', 'frio').then((v) => { if (todas.some((x) => x[0] === v)) setK(v); }); }, []);
  const elegir = (v) => { Haptics.selectionAsync().catch(() => {}); setK(v); guardar('guias:ultima', v).catch(() => {}); };
  return (
    <View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 2 }}>{todas.map(([v, n]) => <Chip key={v} label={n} active={k === v} onPress={() => elegir(v)} />)}</View>
      <View key={k} style={{ marginTop: 8 }}>{GUIAS.some((x) => x[0] === k) ? <ContenidoGuia k={k} /> : <GuiaPractica k={k} />}</View>
    </View>
  );
}
export const _D = { DibujoCorbata, DibujoDoblar, DibujoCordones };
