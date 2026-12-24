// 📚 Guías especiales: calor, lluvia, códigos de vestimenta, errores comunes
// y la ficha de cada prenda ("¿cómo se usa?")
import React, { useRef, useState } from 'react';
import { Animated, Modal, ScrollView, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Muneco, Prenda, Text } from './ui';
import { getPerfilMuneco } from './dibujos';
import { OCASIONES, POR_DENTRO, abrigo, CALIENTE, FRESCO, NO_FRIO, esVestido, nombreTipo, TIPOS, baseDe as baseT } from './armario';
import { CapasFrio } from './Capas';

const esMujer = () => getPerfilMuneco().genero === 'mujer';
const g = (h, m) => (esMujer() ? m : h);
// Atajo para vestir al muñeco
const V = (a, b, z, extra = {}) => ({ arriba: { tipo: a[0], hex: a[1], ...(a[2] || {}) }, abajo: { tipo: b[0], hex: b[1], ...(b[2] || {}) }, zapatos: { tipo: z[0], hex: z[1] }, ...extra });

// ---------- Componentes de una lección ----------
function Pasos({ pasos }) {
  const [p, setP] = useState(0);
  const a = useRef(new Animated.Value(1)).current;
  const ir = (n) => {
    if (n < 0 || n >= pasos.length) return;
    Haptics.selectionAsync().catch(() => {});
    Animated.timing(a, { toValue: 0, duration: 120, useNativeDriver: true }).start(() => { setP(n); Animated.spring(a, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 6 }).start(); });
  };
  const P = pasos[p];
  return (
    <FadeIn delay={100} style={[card, { padding: 14, marginTop: 14 }]}>
      <View style={{ flexDirection: 'row', gap: 5 }}>{pasos.map((_, k) => <Press key={k} onPress={() => ir(k)} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: k <= p ? C.accent : C.chip }} />)}</View>
      <Animated.View style={{ opacity: a, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, 0] }) }] }}>
        {P.ropa ? <View style={{ alignItems: 'center', marginTop: 10 }}><Muneco ropa={P.ropa()} height={290} /></View> : null}
        <Text style={[T.h3, { marginTop: 8 }]}>{P.t}</Text>
        <Text style={[T.body, { marginTop: 4 }]}>{P.d}</Text>
      </Animated.View>
      <View style={{ flexDirection: 'row', gap: 10, marginTop: 14 }}>
        <Button title="Anterior" kind="light" disabled={p === 0} onPress={() => ir(p - 1)} style={{ flex: 1 }} />
        <Button title={p === pasos.length - 1 ? 'Volver al inicio' : 'Siguiente'} onPress={() => ir(p === pasos.length - 1 ? 0 : p + 1)} style={{ flex: 1 }} />
      </View>
    </FadeIn>
  );
}
function Tabla({ titulo, sub, items }) {
  const [k, setK] = useState(0);
  const B = items[k];
  return (
    <>
      <FadeIn delay={160}><Text style={[T.h2, { marginTop: 20 }]}>{titulo}</Text></FadeIn>
      {sub ? <Text style={[T.small, { marginTop: 2 }]}>{sub}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>{items.map((x, i) => <Chip key={x.r} label={x.r} active={k === i} onPress={() => { Haptics.selectionAsync().catch(() => {}); setK(i); }} />)}</View>
      <FadeIn key={k} style={[card, { padding: 14, marginTop: 8, flexDirection: 'row', alignItems: 'center', gap: 12 }]}>
        <Muneco ropa={B.ropa()} height={220} vivo={false} girable={false} />
        <View style={{ flex: 1 }}>
          {B.n ? <Text style={T.label}>{B.n}</Text> : null}
          <Text style={[T.h3, { marginTop: 2 }]}>{B.r}</Text>
          <Text style={[T.body, { marginTop: 6 }]}>{B.d}</Text>
          {B.ej ? <Text style={[T.small, { marginTop: 6 }]}>Para: {B.ej}</Text> : null}
        </View>
      </FadeIn>
    </>
  );
}
export function AsiSiNo({ titulo = 'Así sí, así no', pares }) {
  return (
    <>
      <FadeIn delay={200}><Text style={[T.h2, { marginTop: 20 }]}>{titulo}</Text></FadeIn>
      {pares.map((p, i) => (
        <FadeIn key={i} delay={220 + i * 60} style={{ marginTop: 10 }}>
          {p.t ? <Text style={{ fontWeight: '700', color: C.ink, marginBottom: 6 }}>{i + 1}. {p.t}</Text> : null}
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {[[p.no, false], [p.si, true]].map(([x, ok]) => (
              <View key={String(ok)} style={[card, { flex: 1, padding: 10, alignItems: 'center', borderColor: ok ? C.okLine : C.badLine, backgroundColor: ok ? C.okBg : C.badBg }]}>
                <Muneco ropa={x.ropa()} height={200} vivo={false} girable={false} />
                <Text style={{ fontWeight: '700', color: ok ? C.good : C.bad, marginTop: 6 }}>{ok ? 'Así sí' : 'Así no'}</Text>
                <Text style={[T.small, { textAlign: 'center' }]}>{x.t}</Text>
              </View>
            ))}
          </View>
        </FadeIn>
      ))}
    </>
  );
}
export function Consejos({ l }) {
  return (
    <>
      <FadeIn delay={240}><Text style={[T.h2, { marginTop: 20 }]}>Consejos</Text></FadeIn>
      {l.map((c, k) => (
        <FadeIn key={k} delay={260 + k * 50} style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
          <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{k + 1}</Text></View>
          <Text style={[T.body, { flex: 1 }]}>{c}</Text>
        </FadeIn>
      ))}
    </>
  );
}
export function Pregunta({ q, i }) {
  const [r, setR] = useState(null);
  const elegir = (k) => { if (r != null) return; setR(k); Haptics.notificationAsync(k === q.c ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error).catch(() => {}); };
  return (
    <FadeIn delay={i * 70} style={[card, { padding: 14, marginTop: 10 }]}>
      <Text style={{ fontWeight: '700', color: C.ink }}>{q.p}</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>{q.o.map((o, k) => <Chip key={o} label={o} active={r === k} onPress={() => elegir(k)} />)}</View>
      {r != null ? <FadeIn><Text style={[T.small, { marginTop: 6, color: r === q.c ? C.good : C.bad, fontWeight: '700' }]}>{r === q.c ? '¡Correcto! ' : 'No exactamente. '}<Text style={[T.small, { fontWeight: '400' }]}>{q.e}</Text></Text></FadeIn> : null}
    </FadeIn>
  );
}
export function Leccion({ L }) {
  return (
    <View>
      <FadeIn><Text style={[T.h1, { marginTop: 4 }]}>{L.titulo}</Text></FadeIn>
      <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}><Text style={T.body}>{L.intro}</Text></FadeIn>
      {L.pasos ? <Pasos pasos={L.pasos} /> : null}
      {(L.tablas || []).map((t) => <Tabla key={t.titulo} {...t} />)}
      {L.asi ? <AsiSiNo pares={L.asi} titulo={L.tituloAsi} /> : null}
      {L.consejos ? <Consejos l={L.consejos} /> : null}
      {L.preguntas ? (<><FadeIn delay={280}><Text style={[T.h2, { marginTop: 20 }]}>Mini examen</Text></FadeIn>{L.preguntas.map((q, k) => <Pregunta key={k} q={q} i={k} />)}</>) : null}
    </View>
  );
}

// ---------- ☀️ Calor ----------
const CALOR = () => ({
  titulo: 'Vestirte con calor',
  intro: 'Con calor la meta es que pase el aire y el sudor se seque rápido, sin verte desarreglado. Telas frescas, colores claros y un ajuste un poco suelto.',
  pasos: [
    { t: '1 · Telas que respiran', d: 'Lino, algodón fino, seersucker (algodón con relieve) y piqué de polo. Evita el poliéster brillante, los jeans gruesos y la pana: guardan el calor.', ropa: () => g(V(['lino', '#F4F1EA'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A' }), V(['blusa', '#F4F1EA'], ['falda-midi', '#C8B48A'], ['sandalias', '#7B4A2A'])) },
    { t: '2 · Colores claros', d: 'Blanco, crema, celeste, beige, salvia y rosa suave reflejan el sol. Los colores oscuros absorben el calor.', ropa: () => g(V(['camiseta', '#F4F1EA'], ['shorts', '#C8B48A'], ['tenis', '#FFFFFF']), V(['top', '#F4F1EA'], ['shorts', '#C8B48A'], ['tenis', '#FFFFFF'])) },
    { t: '3 · Ajuste un poco suelto', d: 'Ni pegado ni gigante. La ropa pegada se moja de sudor y se marca; un poco suelta deja pasar el aire.', ropa: () => g(V(['cubana', '#9FB7A8'], ['chino', '#E8E0D0'], ['alpargatas', '#C8B48A']), V(['blusa', '#9FB7A8'], ['lino-pantalon', '#E8E0D0'], ['sandalias', '#C8B48A'])) },
    { t: '4 · Shorts bien puestos', d: 'Que terminen unos 4 o 5 dedos arriba de la rodilla. De chino o lino para salir; los deportivos, solo para el gym. Con shorts: tenis, alpargatas o náuticos, con medias invisibles.', ropa: () => g(V(['polo', '#1F2A44'], ['shorts', '#C8B48A'], ['nauticos', '#7B4A2A']), V(['camiseta', '#1F2A44'], ['shorts', '#C8B48A'], ['tenis', '#FFFFFF'])) },
    { t: '5 · Elegante con calor', d: 'Para una cena o el trabajo: camisa de lino o polo, chino ligero claro y mocasines sin medias que se vean (medias invisibles). Te ves arreglado y fresco.', ropa: () => g(V(['lino', '#C9D6E8'], ['chino', '#E8E0D0'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A' }), V(['blusa', '#C9D6E8'], ['vestir-pantalon', '#E8E0D0'], ['mules', '#7B4A2A'])) },
  ],
  tablas: [{ titulo: 'Según cuánto calor se siente', sub: 'Guíate por la sensación térmica.', items: [
    { r: '24° a 28°', n: 'Calor agradable', d: 'Camisa o polo, chino ligero o jeans claro, tenis. Puedes usar shorts si es casual.', ropa: () => g(V(['polo', '#C9D6E8'], ['chino', '#C8B48A'], ['tenis', '#FFFFFF']), V(['blusa', '#C9D6E8'], ['jeans', '#9DB4D0'], ['tenis', '#FFFFFF'])) },
    { r: '28° a 32°', n: 'Calor', d: 'Lino o algodón fino, colores claros, shorts de chino o lino, alpargatas o náuticos.', ropa: () => g(V(['lino', '#F4F1EA'], ['shorts-lino', '#C8B48A'], ['alpargatas', '#C8B48A']), V(['top', '#F4F1EA'], ['falda-midi', '#C8B48A'], ['sandalias', '#C8B48A'])) },
    { r: 'más de 32°', n: 'Mucho calor', d: 'Lo más ligero posible: camiseta o camisa de lino suelta, shorts, gorra o sombrero y gafas de sol. Busca la sombra.', ropa: () => g(V(['camiseta', '#F4F1EA'], ['shorts', '#E8E0D0'], ['alpargatas', '#C8B48A'], { gorra: '#F4F1EA' }), V(['top', '#F4F1EA'], ['shorts', '#E8E0D0'], ['sandalias', '#C8B48A'], { sombrero: '#E8D9B8' })) },
  ] }],
  asi: [{ no: { ropa: () => V(['hoodie', '#2B2B2B'], ['jeans', '#1F2A44'], ['botas', '#3A2414']), t: 'Hoodie negro, jeans oscuros y botas con 30°.' }, si: { ropa: () => V(['lino', '#F4F1EA'], ['shorts', '#C8B48A'], ['alpargatas', '#C8B48A']), t: 'Camisa de lino, shorts de chino y alpargatas.' } }],
  consejos: [
    'Usa medias invisibles (que no se ven) con mocasines y tenis: así no sudas el zapato y no se ven las medias.',
    'Debajo de una camisa de vestir, una camiseta interior color piel absorbe el sudor y no se transparenta (la blanca sí se nota).',
    'El gris claro y el celeste marcan mucho el sudor; el blanco, el azul marino y los estampados lo disimulan.',
    'Zapatos que respiren: lona, cuero perforado, alpargatas. Evita las botas.',
    'Gorra o sombrero y gafas de sol: te protegen del sol y completan el look.',
    'El lino se arruga: es normal y es parte de su estilo, pero plánchalo un poco antes de una ocasión formal.',
  ],
  preguntas: [
    { p: '¿Qué tela es mejor con mucho calor?', o: ['Lino', 'Pana', 'Poliéster brillante'], c: 0, e: 'El lino deja pasar el aire y se seca rápido.' },
    { p: '¿Qué largo deben tener los shorts?', o: ['Debajo de la rodilla', '4 o 5 dedos arriba de la rodilla', 'Muy cortos'], c: 1, e: 'Ese largo se ve proporcionado y arreglado.' },
    { p: '¿Qué color marca más el sudor?', o: ['Gris claro', 'Azul marino', 'Blanco'], c: 0, e: 'El gris claro se oscurece donde sudas.' },
  ],
});

// ---------- 🌧️ Lluvia ----------
const LLUVIA = () => ({
  titulo: 'Vestirte para la lluvia',
  intro: 'Con lluvia lo importante es no mojarte los pies, proteger tu ropa buena y no verte empapado al llegar.',
  pasos: [
    { t: '1 · Una chaqueta que no deje pasar el agua', d: 'Impermeable con capucha, gabardina (trench) o parka. Si es larga, mejor: protege también el pantalón.', ropa: () => g(V(['oxford', '#C9D6E8'], ['jeans', '#1F2A44'], ['botas', '#3A2414'], { encima: { tipo: 'impermeable', hex: '#2F3A2A' } }), V(['blusa', '#C9D6E8'], ['jeans', '#1F2A44'], ['botines', '#3A2414'], { encima: { tipo: 'trench', hex: '#C8B48A' } })) },
    { t: '2 · Zapatos que aguanten el agua', d: 'Botas de cuero o de goma, o tenis oscuros. Nunca gamuza (se mancha y se arruina) ni lona clara (se ensucia).', ropa: () => V(['crewneck', '#2F4A3A'], ['jeans', '#1F2A44'], ['botas', '#3A2414']) },
    { t: '3 · Pantalón oscuro y no tan largo', d: 'Jeans o chino oscuro. Si el pantalón arrastra, el ruedo se moja y se ensucia: mejor que llegue justo al zapato. Evita el lino y los colores claros.', ropa: () => V(['oxford', '#F4F1EA'], ['jeans', '#1F2A44'], ['chukka', '#3A2414']) },
    { t: '4 · Colores oscuros', d: 'Negro, marino, gris oscuro, oliva y café: no se notan las gotas ni las manchas de agua.', ropa: () => V(['sueter', '#1F2A44'], ['chino', '#3A3A3A'], ['botas', '#2B1E16'], { encima: { tipo: 'parka', hex: '#3E4A35' } }) },
    { t: '5 · Lleva lo necesario', d: 'Paraguas pequeño, mochila o bolso que no deje pasar el agua y, si vas al trabajo, unas medias secas de repuesto.' },
  ],
  asi: [{ no: { ropa: () => V(['lino', '#F4F1EA'], ['chino', '#E8E0D0'], ['mocasines', '#B08A60']), t: 'Lino claro, chino claro largo y mocasines de gamuza.' }, si: { ropa: () => V(['oxford', '#C9D6E8'], ['jeans', '#1F2A44'], ['botas', '#3A2414'], { encima: { tipo: 'impermeable', hex: '#2F3A2A' } }), t: 'Impermeable, jeans oscuro y botas de cuero.' } }],
  consejos: [
    'Rocía tus zapatos de cuero con protector impermeable de vez en cuando.',
    'Si se mojan los zapatos, rellénalos con papel y déjalos secar lejos de la calefacción (el calor agrieta el cuero).',
    'Al llegar, cuelga la chaqueta mojada; no la dobles en la mochila.',
    'Lleva una camisa de repuesto si tienes una reunión importante.',
    'La app ya sabe cuándo va a llover y te sugiere ropa para eso en "Vísteme".',
  ],
  preguntas: [
    { p: '¿Qué zapatos nunca usar con lluvia?', o: ['Botas de cuero', 'De gamuza', 'Tenis oscuros'], c: 1, e: 'La gamuza se mancha y se arruina con el agua.' },
    { p: '¿Qué colores son mejores con lluvia?', o: ['Claros', 'Oscuros', 'Da igual'], c: 1, e: 'En los oscuros no se notan las gotas ni las manchas.' },
  ],
});

// ---------- 🎩 Códigos de vestimenta ----------
const CODIGOS = () => ({
  titulo: 'Códigos de vestimenta',
  intro: 'Cuando una invitación dice "formal" o "smart casual", te está diciendo qué tan arreglado ir. Aquí está cada uno, del más elegante al más relajado.',
  tablas: [
    { titulo: 'Los 5 niveles', sub: 'Toca cada uno.', items: [
      { r: 'Formal', n: 'El más elegante', d: g('Traje oscuro (negro o marino), camisa blanca, corbata, cinturón y zapatos Oxford negros.', 'Vestido largo o de cóctel elegante, tacones y joyas sencillas.'), ej: 'bodas de noche, galas, eventos de etiqueta.', ropa: () => g(V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#1B1B22'], ['oxford-zapato', '#151515'], { encima: { tipo: 'blazer', hex: '#1B1B22' }, corbata: '#1B1B22', cinturon: '#151515' }), V(['vestido-midi', '#1B1B22'], ['vestido-midi', '#1B1B22'], ['tacones', '#151515'])) },
      { r: 'Semi formal', n: 'Elegante', d: g('Traje o blazer con pantalón de vestir, camisa y corbata (opcional). Zapatos de cuero.', 'Vestido midi o falda y blusa elegante, tacón medio o bailarinas finas.'), ej: 'bodas de día, cenas elegantes, graduaciones.', ropa: () => g(V(['vestir', '#C9D6E8'], ['vestir-pantalon', '#5A5A5A'], ['derby', '#5A3A22'], { encima: { tipo: 'blazer', hex: '#1F2A44' }, corbata: '#6E1A2C', cinturon: '#5A3A22' }), V(['blusa', '#F2E6D8'], ['falda-midi', '#1F2A44'], ['mules', '#5A3A22'])) },
      { r: 'Business casual', n: 'Oficina', d: g('Camisa o polo, chino o pantalón de vestir, cinturón y mocasines. Blazer opcional, sin corbata.', 'Blusa o suéter fino, pantalón de vestir o falda midi, mocasines o bailarinas.'), ej: 'el trabajo, entrevistas, reuniones.', ropa: () => g(V(['oxford', '#C9D6E8'], ['chino', '#C8B48A'], ['mocasines', '#5A3A22'], { cinturon: '#5A3A22' }), V(['blusa', '#C9D6E8'], ['vestir-pantalon', '#C8B48A'], ['bailarinas', '#5A3A22'])) },
      { r: 'Smart casual', n: 'Arreglado pero relajado', d: g('Jeans oscuro o chino, camisa, polo o suéter, y blazer o sobrecamisa. Mocasines, chukka o tenis blancos limpios.', 'Jeans oscuro o pantalón, blusa o suéter, blazer o cárdigan, botines o tenis blancos limpios.'), ej: 'cenas, citas, salidas con amigos.', ropa: () => g(V(['oxford', '#F4F1EA'], ['jeans', '#1F2A44'], ['chukka', '#6B4226'], { encima: { tipo: 'blazer', hex: '#3E4A35' }, cinturon: '#6B4226' }), V(['blusa', '#F4F1EA'], ['jeans', '#1F2A44'], ['botines', '#6B4226'], { encima: { tipo: 'blazer', hex: '#3E4A35' } })) },
      { r: 'Casual', n: 'Día a día', d: 'Camiseta, sudadera o polo, jeans o chino, tenis. Cómodo pero limpio y que te quede bien.', ej: 'el día a día, ir de compras, pasear.', ropa: () => V(['camiseta', '#F4F1EA'], ['jeans', '#3B5A85'], ['tenis', '#FFFFFF']) },
    ] },
    { titulo: 'Qué ponerte en cada ocasión', items: [
      { r: 'Entrevista', d: 'Un paso más arreglado que como se viste la gente de esa empresa. Si no sabes, business casual. Colores neutros (marino, gris, blanco, celeste) y todo bien planchado.', ropa: () => g(V(['oxford', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { encima: { tipo: 'blazer', hex: '#1F2A44' }, cinturon: '#2B1E16' }), V(['blusa', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['bailarinas', '#2B1E16'], { encima: { tipo: 'blazer', hex: '#1F2A44' } })) },
      { r: 'Boda', d: 'Lee la invitación: ahí dice el código. Si es de día, colores más claros; de noche, más oscuros. No te vistas más llamativo que los novios y evita ir todo de blanco.', ropa: () => g(V(['vestir', '#F4F1EA'], ['vestir-pantalon', '#8A8F98'], ['derby', '#5A3A22'], { encima: { tipo: 'blazer', hex: '#8A8F98' }, corbata: '#2F4A6A', cinturon: '#5A3A22' }), V(['vestido-midi', '#9FB7A8'], ['vestido-midi', '#9FB7A8'], ['tacones', '#C8B48A'])) },
      { r: 'Funeral', d: 'Colores oscuros: negro, gris oscuro o marino. Sin estampados ni nada llamativo. Sencillo y respetuoso.', ropa: () => g(V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#1B1B22'], ['oxford-zapato', '#151515'], { encima: { tipo: 'blazer', hex: '#1B1B22' }, corbata: '#1B1B22', cinturon: '#151515' }), V(['blusa', '#1B1B22'], ['vestir-pantalon', '#1B1B22'], ['bailarinas', '#151515'])) },
      { r: 'Cena elegante', d: 'Smart casual a semi formal: blazer, camisa o suéter fino y zapatos de cuero. Sin tenis deportivos.', ropa: () => g(V(['cuello-alto', '#1B1B22'], ['vestir-pantalon', '#5A5A5A'], ['botas', '#2B1E16'], { encima: { tipo: 'blazer', hex: '#3A2A22' } }), V(['vestido-midi', '#6E1A2C'], ['vestido-midi', '#6E1A2C'], ['tacones', '#2B1E16'])) },
      { r: 'Primera cita', d: 'Smart casual: algo que te quede perfecto y en lo que te sientas cómodo. Mejor un poco arreglado que demasiado.', ropa: () => g(V(['oxford', '#C9D6E8'], ['jeans', '#1F2A44'], ['chukka', '#6B4226'], { cinturon: '#6B4226' }), V(['blusa', '#E9D6C8'], ['jeans', '#1F2A44'], ['botines', '#6B4226'])) },
    ] },
  ],
  consejos: [
    'Si dudas, ve un poco más arreglado: es fácil quitarte el blazer o la corbata, pero no puedes ponértelos si no los llevaste.',
    'Con traje o blazer: el botón de abajo del saco siempre va desabrochado. Al sentarte, desabróchalo todo.',
    'Cinturón y zapatos del mismo color de cuero (café con café, negro con negro).',
    'En ocasiones formales, medias del color del pantalón o más oscuras, nunca blancas.',
    'La corbata debe llegar justo a la hebilla del cinturón.',
  ],
  preguntas: [
    { p: 'La invitación dice "smart casual". ¿Qué llevas?', o: ['Traje y corbata', 'Jeans oscuro, camisa y blazer', 'Camiseta y shorts'], c: 1, e: 'Smart casual es arreglado pero relajado.' },
    { p: '¿Qué botón del saco va siempre desabrochado?', o: ['El de arriba', 'El de abajo', 'Ninguno'], c: 1, e: 'El de abajo nunca se abrocha.' },
    { p: '¿Qué colores para un funeral?', o: ['Oscuros y sencillos', 'Colores alegres', 'Todo blanco'], c: 0, e: 'Negro, gris oscuro o marino, sin estampados.' },
  ],
});

// ---------- ⚠️ Errores comunes ----------
const ERRORES = () => ({
  titulo: g('Errores comunes de hombre', 'Errores comunes'),
  intro: 'Son errores pequeños que hacen que un buen outfit se vea mal. Con solo corregirlos te vas a ver mucho mejor.',
  tituloAsi: 'Los errores, uno por uno',
  asi: [
    { t: 'Medias blancas con zapatos de vestir', no: { ropa: () => V(['oxford', '#C9D6E8'], ['chino', '#1F2A44'], ['mocasines', '#2B1E16'], { largo: 'corto', medias: { largo: 'media', hex: '#FFFFFF' } }), t: 'Medias deportivas blancas con mocasines.' }, si: { ropa: () => V(['oxford', '#C9D6E8'], ['chino', '#1F2A44'], ['mocasines', '#2B1E16'], { largo: 'corto', medias: { largo: 'media', hex: '#1F2A44' } }), t: 'Medias del color del pantalón (o invisibles).' } },
    { t: 'Cinturón y zapatos de distinto color', no: { ropa: () => V(['oxford', '#FFFFFF'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#151515' }), t: 'Cinturón negro con zapatos café.' }, si: { ropa: () => V(['oxford', '#FFFFFF'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A' }), t: 'Cinturón café con zapatos café.' } },
    { t: 'Pantalón demasiado largo', no: { ropa: () => V(['polo', '#1F2A44'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { largo: 'largo' }), t: 'Se arruga mucho abajo y se ve descuidado.' }, si: { ropa: () => V(['polo', '#1F2A44'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A']), t: 'Llega justo al zapato, con una arruga pequeña o ninguna.' } },
    { t: 'Camisa de vestir por fuera', no: { ropa: () => V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { dentro: false }), t: 'La camisa de vestir es larga y se ve desarreglada por fuera.' }, si: { ropa: () => V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { dentro: true, cinturon: '#2B1E16' }), t: 'Por dentro y con cinturón. (Las camisas cortas casuales sí van por fuera.)' } },
    { t: 'Ropa demasiado grande', no: { ropa: () => V(['camiseta', '#4A4A4A'], ['jeans', '#3B5A85', { fit: 'ancho' }], ['tenis', '#FFFFFF'], { ajuste: 'grande' }), t: 'Todo holgado: te ves más pequeño y desarreglado.' }, si: { ropa: () => V(['camiseta', '#4A4A4A'], ['jeans', '#3B5A85'], ['tenis', '#FFFFFF']), t: 'A tu medida: los hombros de la camiseta en tus hombros.' } },
    { t: 'Muchos colores fuertes juntos', no: { ropa: () => V(['camiseta', '#C0392B'], ['chino', '#27AE60'], ['tenis', '#F1C40F']), t: 'Rojo, verde y amarillo: compiten entre ellos.' }, si: { ropa: () => V(['camiseta', '#C0392B'], ['jeans', '#1F2A44'], ['tenis', '#FFFFFF']), t: 'Un solo color fuerte y lo demás neutro.' } },
    { t: 'Dos estampados que chocan', no: { ropa: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['chino', '#C8B48A', { est: 'rayas-v' }], ['botas', '#3A2414']), t: 'Cuadros arriba y rayas abajo.' }, si: { ropa: () => V(['franela', '#8C2F2F', { est: 'cuadros' }], ['jeans', '#1F2A44'], ['botas', '#3A2414']), t: 'Un estampado y lo demás liso.' } },
    { t: 'Tenis de correr con ropa arreglada', no: { ropa: () => V(['oxford', '#C9D6E8'], ['vestir-pantalon', '#3A3A44'], ['tenis', '#3A6FD8']), t: 'Tenis deportivos de colores con pantalón de vestir.' }, si: { ropa: () => V(['oxford', '#C9D6E8'], ['vestir-pantalon', '#3A3A44'], ['mocasines', '#2B1E16'], { cinturon: '#2B1E16' }), t: 'Mocasines, o tenis blancos de piel lisos y limpios.' } },
  ],
  consejos: [
    'Plancha o cuelga bien la ropa: una camisa arrugada arruina el mejor outfit.',
    'Zapatos limpios siempre: es lo primero que mucha gente mira.',
    'Revisa que no se vea la camiseta interior por el cuello de la camisa (usa cuello V debajo si llevas la camisa abierta).',
    'Lleva al sastre lo que te queda largo o grande: arreglar un pantalón cuesta poco y cambia todo.',
  ],
  preguntas: [
    { p: '¿De qué color van las medias con zapatos de vestir?', o: ['Blancas', 'Del color del pantalón', 'De colores'], c: 1, e: 'Así la pierna se ve continua y elegante.' },
    { p: 'Tus zapatos son café. ¿Qué cinturón?', o: ['Negro', 'Café', 'Cualquiera'], c: 1, e: 'Cinturón y zapatos del mismo color de cuero.' },
  ],
});

// ---------- Menú de guías ----------
export const GUIAS = [['frio', 'Frío y capas'], ['calor', 'Calor'], ['lluvia', 'Lluvia'], ['codigos', 'Códigos de vestimenta'], ['errores', 'Errores comunes']];
export function ContenidoGuia({ k }) {
  return (
    <View>
      {['frio', 'calor', 'lluvia'].includes(k) ? <TuKit clima={k} /> : null}
      {k === 'frio' ? <CapasFrio /> : <Leccion L={{ calor: CALOR, lluvia: LLUVIA, codigos: CODIGOS, errores: ERRORES }[k]()} />}
    </View>
  );
}
export const _LECCIONES = { CALOR, LLUVIA, CODIGOS, ERRORES, ropaFicha };
export function GuiasEspeciales() {
  const [g2, setG2] = useState('frio');
  return (
    <View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 2 }}>
        {GUIAS.map(([k, n]) => <Chip key={k} label={n} active={g2 === k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setG2(k); }} />)}
      </ScrollView>
      <View key={g2} style={{ marginTop: 8 }}>
        {['frio', 'calor', 'lluvia'].includes(g2) ? <TuKit clima={g2} /> : null}
        {g2 === 'frio' ? <CapasFrio /> : <Leccion L={{ calor: CALOR, lluvia: LLUVIA, codigos: CODIGOS, errores: ERRORES }[g2]()} />}
      </View>
    </View>
  );
}
export const textoGuias = 'Guías: frío y capas, calor (telas frescas, colores claros, shorts 4-5 dedos arriba de la rodilla), lluvia (impermeable, botas, colores oscuros, nada de gamuza), códigos de vestimenta (formal, semi formal, business casual, smart casual, casual; entrevista, boda, funeral, cena, cita) y errores comunes (medias blancas con zapatos de vestir, cinturón y zapatos de distinto color, pantalón muy largo, camisa de vestir por fuera, ropa grande, muchos colores fuertes, dos estampados, tenis de correr con ropa arreglada).';

// ---------- 👕 Ficha de cada prenda: ¿cómo se usa? ----------
const CONSEJO = {
  camiseta: ['Básica de todo armario. Blanca, negra, gris y marino combinan con todo.', 'Que las costuras de los hombros caigan en tus hombros y no te llegue más abajo del bolsillo del pantalón.'],
  franelilla: ['Va debajo de camisas y suéteres: absorbe el sudor y protege la ropa.', 'Debajo de camisa abierta, que no se vea: usa cuello V o color piel.'],
  'cuello-v': ['Más elegante que la de cuello redondo; ideal debajo de un cárdigan o una camisa abierta.', 'Que la V no sea muy profunda.'],
  henley: ['Una camiseta con botones: un punto entre camiseta y camisa.', 'Con los botones de arriba abiertos, nunca todos cerrados.'],
  polo: ['Más arreglado que una camiseta: sirve para el trabajo casual, cenas y fines de semana.', 'Los polos clásicos van por dentro con chino; los más cortos, por fuera.'],
  oxford: ['La camisa más versátil: con jeans, chino o traje.', 'Con jeans puede ir por fuera si es corta; con chino o vestir, por dentro.'],
  vestir: ['La camisa más formal: siempre por dentro, con cinturón.', 'No la uses por fuera ni con las mangas mal dobladas.'],
  lino: ['Perfecta para el calor y la playa.', 'Se arruga: es normal, pero plánchala para ocasiones formales.'],
  franela: ['Camisa de cuadros abrigada para otoño e invierno.', 'Úsala abierta sobre una camiseta lisa o cerrada con jeans.'],
  cubana: ['Camisa de verano con cuello abierto: se usa por fuera.', 'No la uses con corbata ni en lo formal.'],
  sueter: ['Capa media del invierno. Debajo, una camiseta o una camisa con el cuello por fuera.', 'Que no te quede corto: debe tapar el cinturón.'],
  'sueter-v': ['Elegante sobre una camisa (con o sin corbata).', 'Lleva el cuello de la camisa dentro de la V.'],
  cardigan: ['Un suéter con botones: abierto sobre una camiseta o camisa.', 'Deja el último botón de abajo abierto.'],
  'cuello-alto': ['Muy elegante bajo un blazer o un abrigo; reemplaza la camisa y la corbata.', 'Que sea delgado si va bajo un blazer.'],
  quarterzip: ['Suéter con cierre corto: casual arreglado, con camisa o camiseta debajo.', 'El cierre abierto hasta la mitad del pecho, no más.'],
  hoodie: ['Casual y street; no para el trabajo ni ocasiones arregladas.', 'Debajo de una chaqueta de jean o un abrigo se ve moderno.'],
  termica: ['Capa base del frío: va pegada al cuerpo, debajo del suéter.', 'Con mucho frío, mejor de lana merino o deportiva, no de algodón.'],
  blazer: ['Sube cualquier outfit: con jeans y camiseta o con pantalón de vestir.', 'Los hombros deben terminar en tus hombros y las mangas dejar ver un poco la camisa.'],
  overshirt: ['Una camisa gruesa que se usa como chaqueta ligera.', 'Ábrela sobre una camiseta o suéter fino.'],
  bomber: ['Chaqueta corta casual; perfecta con jeans y tenis.', 'Que termine en la cintura, no más abajo.'],
  parka: ['Capa exterior para el frío fuerte y la nieve.', 'Que sea un poco más larga que tu suéter y te tape la cadera.'],
  puffer: ['La chaqueta más abrigada para el frío.', 'Con ropa casual; para ir arreglado, mejor un abrigo de lana.'],
  abrigo: ['Elegante para el frío: sobre traje, suéter o camisa.', 'Que llegue a la mitad del muslo o a la rodilla.'],
  peacoat: ['Chaquetón marinero: elegante y abrigado.', 'Ciérralo con frío; abierto se ve más casual.'],
  trench: ['Gabardina para la lluvia y el entretiempo.', 'Con el cinturón atado o los extremos en los bolsillos, no colgando.'],
  jeans: ['El pantalón más versátil. El jean oscuro es el más elegante.', 'Que no arrastre ni haga muchas arrugas abajo.'],
  chino: ['Más arreglado que el jean: para la oficina, citas y fines de semana.', 'Beige, marino y oliva combinan con todo.'],
  'vestir-pantalon': ['El pantalón de traje: con camisa por dentro, cinturón y zapatos de cuero.', 'Con raya planchada al frente.'],
  joggers: ['Para el gym, la casa o un look street.', 'No los uses con mocasines ni en ocasiones arregladas.'],
  shorts: ['Para el calor: 4 o 5 dedos arriba de la rodilla.', 'Con tenis, alpargatas o náuticos y medias invisibles.'],
  tenis: ['Los tenis blancos de piel lisos combinan con casi todo, hasta con chino y blazer.', 'Límpialos seguido: sucios arruinan el outfit.'],
  mocasines: ['Elegantes y cómodos: con chino, jeans o traje.', 'Con medias invisibles en verano; con medias del color del pantalón en invierno.'],
  derby: ['Zapato de vestir con cordones: para la oficina y ocasiones elegantes.', 'Café con ropa clara o marino; negro con gris o negro.'],
  'oxford-zapato': ['El zapato más formal: para traje y eventos de noche.', 'Negro para lo más formal.'],
  chukka: ['Botín casual elegante: con jeans o chino.', 'Perfecto para el otoño y el smart casual.'],
  botas: ['Botas Chelsea: elegantes con jeans ajustados o chino.', 'El pantalón debe caer sobre la bota, no meterse adentro.'],
  'botas-nieve': ['Para nieve y hielo: suela que no resbala y abrigo por dentro.', 'Solo para la nieve; no las uses en la oficina.'],
  sandalias: ['Solo para el calor y la playa.', 'Nunca con medias.'],
  cinturon: ['Del mismo color de cuero que tus zapatos.', 'Con camisa por dentro siempre lleva cinturón.'],
  reloj: ['Correa de cuero para lo elegante; de metal va con todo.', 'Cuero del color de los zapatos.'],
  corbata: ['La punta debe llegar a la hebilla del cinturón.', 'Más oscura que la camisa.'],
  bufanda: ['Abriga el cuello y da color al outfit de invierno.', 'Si su color es de tu paleta, te favorece cerca de la cara.'],
  guantes: ['Con mucho frío: las manos se enfrían primero.', 'Negros o cafés combinan con todo.'],
  beanie: ['Gorro de lana para el frío.', 'Negro, gris, marino u oliva combinan con todo.'],
  gorra: ['Solo para planes casuales y el sol.', 'Nunca en la mesa, en lugares cerrados elegantes ni en ocasiones formales.'],
};
function ocasionesDe(tipo) {
  return OCASIONES.filter((o) => [...(o.arriba || []), ...(o.abajo || []), ...(o.zapatos || [])].includes(tipo)).map((o) => o.t.replace(/^\S+\s/, ''));
}
function climaDe(tipo, cat) {
  if (NO_FRIO.includes(tipo) || FRESCO.includes(tipo)) return 'Calor';
  const a = abrigo(tipo);
  if (cat === 'Accesorio') return null;
  return a >= 6 ? 'Frío (abriga mucho)' : a >= 4 || CALIENTE.includes(tipo) ? 'Fresco o frío' : a <= 1 ? 'Calor o templado' : 'Todo el año';
}
function ropaFicha(tipo, cat) {
  const h = '#4E5B3A';
  if (cat === 'Arriba') return esVestido(tipo) ? V([tipo, '#6E1A2C'], [tipo, '#6E1A2C'], ['tacones', '#2B1E16']) : V([tipo, '#C9D6E8'], ['chino', '#1F2A44'], ['mocasines', '#7B4A2A'], { cinturon: POR_DENTRO.includes(tipo) ? '#7B4A2A' : undefined });
  if (cat === 'Abajo') return V(['oxford', '#F4F1EA'], [tipo, '#1F2A44'], ['tenis', '#FFFFFF']);
  if (cat === 'Zapatos') return V(['oxford', '#C9D6E8'], ['chino', '#C8B48A'], [tipo, '#7B4A2A']);
  if (cat === 'Encima') return V(['camiseta', '#F4F1EA'], ['jeans', '#1F2A44'], ['botas', '#3A2414'], { encima: { tipo, hex: h } });
  const base = V(['crewneck', '#2F4A3A'], ['jeans', '#1F2A44'], ['botas', '#3A2414']);
  if (['beanie', 'gorra', 'bufanda', 'guantes', 'sombrero'].includes(tipo)) return { ...base, [tipo]: '#8C2F2F' };
  if (tipo === 'corbata') return V(['vestir', '#FFFFFF'], ['vestir-pantalon', '#3A3A44'], ['derby', '#2B1E16'], { corbata: '#6E1A2C', cinturon: '#2B1E16' });
  if (tipo === 'cinturon') return V(['oxford', '#FFFFFF'], ['chino', '#C8B48A'], ['mocasines', '#7B4A2A'], { cinturon: '#7B4A2A' });
  return null;
}
export function FichaPrenda({ prenda, onClose }) {
  if (!prenda) return null;
  const [tipo, nombre, cat] = prenda;
  const ropa = ropaFicha(tipo, cat);
  const ocs = ocasionesDe(tipo);
  const clima = climaDe(tipo, cat);
  const c = CONSEJO[tipo] || CONSEJO[baseT(tipo)];
  return (
    <Modal visible animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 40 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>{nombre}</Text></FadeIn>
        <Text style={T.label}>{cat}</Text>
        <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12, alignItems: 'center' }]}>
          {ropa ? <Muneco ropa={ropa} height={300} /> : <Prenda tipo={tipo} hex="#4E5B3A" size={150} />}
        </FadeIn>
        {c ? (
          <FadeIn delay={140} style={[card, { padding: 14, marginTop: 12 }]}>
            <Text style={T.h3}>Cómo se usa</Text>
            <Text style={[T.body, { marginTop: 4 }]}>{c[0]}</Text>
            <Text style={[T.h3, { marginTop: 12 }]}>Ojo con esto</Text>
            <Text style={[T.body, { marginTop: 4 }]}>{c[1]}</Text>
          </FadeIn>
        ) : null}
        <FadeIn delay={200} style={[card, { padding: 14, marginTop: 12 }]}>
          {ocs.length ? <><Text style={T.label}>Ocasiones</Text><Text style={[T.body, { marginTop: 2 }]}>{ocs.join(', ')}</Text></> : null}
          {clima ? <><Text style={[T.label, { marginTop: ocs.length ? 10 : 0 }]}>Clima</Text><Text style={[T.body, { marginTop: 2 }]}>{clima}</Text></> : null}
          {cat === 'Arriba' && !esVestido(tipo) ? <><Text style={[T.label, { marginTop: 10 }]}>¿Por dentro o por fuera?</Text><Text style={[T.body, { marginTop: 2 }]}>{POR_DENTRO.includes(tipo) ? 'Por dentro (con cinturón) en lo arreglado; si es corta, puede ir por fuera con jeans.' : 'Por fuera.'}</Text></> : null}
        </FadeIn>
      </ScrollView>
    </Modal>
  );
}

// ---------- 🧺 Con tu ropa: qué tienes, qué te falta y tu outfit capa por capa ----------
import { useEffect } from 'react';
import { leerArmario, leer, guardar, KEY_DIARIO, queMePongo, tipoDe, disponibles, paraVestir, baseDe } from './armario';
import { MiniFoto, K_DESEOS } from './Nuevas';
import { luz } from './estiloReglas';

const KIT = {
  frio: { temp: -3, estacion: 'invierno', hex: '#2B2B2B', filas: [
    { capa: 'Capa 1 · Base (pegada al cuerpo)', tipos: ['termica', 'waffle', 'franelilla', 'manga-larga', 'cuello-v'], cat: 'Arriba', compra: 'Camiseta térmica (lana merino o deportiva)', tipoC: 'termica' },
    { capa: 'Capa 2 · Media (guarda el calor)', tipos: ['sueter', 'sueter-trenzado', 'sueter-v', 'crewneck', 'hoodie', 'zip-hoodie', 'quarterzip', 'cardigan', 'cuello-alto', 'mock-neck', 'franela'], cat: 'Arriba', compra: 'Suéter de lana o polar', tipoC: 'sueter' },
    { capa: 'Capa 3 · Exterior (corta el viento)', tipos: ['parka', 'puffer', 'abrigo', 'peacoat', 'sherpa', 'impermeable'], cat: 'Encima', compra: 'Parka o chaqueta acolchada (puffer)', tipoC: 'parka' },
    { capa: 'Cabeza', tipos: ['beanie'], cat: 'Accesorio', compra: 'Gorro de lana', tipoC: 'beanie' },
    { capa: 'Cuello', tipos: ['bufanda'], cat: 'Accesorio', compra: 'Bufanda', tipoC: 'bufanda' },
    { capa: 'Manos', tipos: ['guantes'], cat: 'Accesorio', compra: 'Guantes', tipoC: 'guantes' },
    { capa: 'Piernas', tipos: ['jeans', 'pantalon-lana', 'pana', 'cargo', 'carpenter', 'jeans-bootcut', 'jeans-slim', 'chino'], cat: 'Abajo', compra: 'Pantalón grueso (jean o lana)', tipoC: 'pantalon-lana' },
    { capa: 'Pies', tipos: ['botas', 'botas-nieve', 'botas-trabajo', 'botas-cordones', 'chukka', 'botines', 'botas-altas'], cat: 'Zapatos', compra: 'Botas impermeables', tipoC: 'botas-nieve' },
  ] },
  calor: { temp: 31, estacion: 'verano', hex: '#F4F1EA', filas: [
    { capa: 'Arriba fresco', tipos: ['lino', 'cubana', 'guayabera', 'polo', 'camiseta', 'tank', 'top', 'blusa'], cat: 'Arriba', compra: 'Camisa de lino o cubana en color claro', tipoC: 'lino' },
    { capa: 'Abajo', tipos: ['shorts', 'shorts-lino', 'shorts-jean', 'lino-pantalon', 'chino', 'falda-midi', 'falda-mini'], cat: 'Abajo', compra: 'Shorts de chino o de lino', tipoC: 'shorts' },
    { capa: 'Pies', tipos: ['alpargatas', 'nauticos', 'sandalias', 'tenis', 'slides', 'mocasines'], cat: 'Zapatos', compra: 'Alpargatas o náuticos', tipoC: 'alpargatas' },
    { capa: 'Sol', tipos: ['gafas', 'gorra', 'sombrero', 'bucket'], cat: 'Accesorio', compra: 'Gafas de sol y gorra o sombrero', tipoC: 'gafas' },
  ] },
  trabajo: { temp: -1, oc: 'trabajo-campo', estacion: 'invierno', hex: '#3A3A3A', filas: [
    { capa: 'Capa 1 · Térmica', tipos: ['termica', 'waffle', 'franelilla', 'manga-larga'], cat: 'Arriba', compra: 'Camiseta térmica (2 o 3 para cambiar)', tipoC: 'termica' },
    { capa: 'Capa 2 · Media resistente', tipos: ['franela', 'hoodie', 'zip-hoodie', 'crewneck', 'sueter', 'quarterzip', 'camisa-jean'], cat: 'Arriba', compra: 'Camisa de franela gruesa o sudadera', tipoC: 'franela' },
    { capa: 'Capa 3 · Chaqueta de trabajo', tipos: ['utility', 'parka', 'puffer', 'chaqueta-jean', 'sherpa', 'chaleco-puffer', 'impermeable', 'shacket'], cat: 'Encima', compra: 'Chaqueta de trabajo acolchada (resistente y con bolsillos)', tipoC: 'utility' },
    { capa: 'Manos', tipos: ['guantes'], cat: 'Accesorio', compra: 'Guantes de trabajo con forro (que te dejen agarrar cosas)', tipoC: 'guantes' },
    { capa: 'Cabeza', tipos: ['beanie'], cat: 'Accesorio', compra: 'Gorro de lana que quepa bajo el casco', tipoC: 'beanie' },
    { capa: 'Piernas', tipos: ['carpenter', 'cargo', 'jeans', 'jeans-bootcut', 'pantalon-lana'], cat: 'Abajo', compra: 'Pantalón de trabajo resistente (carpintero o cargo) y uno térmico para debajo', tipoC: 'carpenter' },
    { capa: 'Pies', tipos: ['botas-trabajo', 'botas-cordones', 'botas', 'botas-nieve'], cat: 'Zapatos', compra: 'Botas de seguridad impermeables con suela antideslizante', tipoC: 'botas-trabajo' },
  ] },
  lluvia: { temp: 9, estacion: undefined, lluvia: true, hex: '#2F3A2A', filas: [
    { capa: 'Exterior que no deje pasar el agua', tipos: ['impermeable', 'trench', 'parka', 'cortavientos', 'puffer'], cat: 'Encima', compra: 'Impermeable con capucha o gabardina', tipoC: 'impermeable' },
    { capa: 'Pies que aguanten el agua', tipos: ['botas', 'botas-trabajo', 'botas-cordones', 'botas-nieve', 'chukka', 'botines', 'botas-altas'], cat: 'Zapatos', compra: 'Botas de cuero o de goma', tipoC: 'botas', sinGamuza: true },
    { capa: 'Pantalón oscuro', tipos: ['jeans', 'chino', 'cargo', 'pantalon-lana', 'vestir-pantalon', 'jeans-slim', 'carpenter'], cat: 'Abajo', compra: 'Jean o chino oscuro', tipoC: 'jeans', oscuro: true },
  ] },
};
const NOMBRE_CAPA = { Debajo: 'Primero, pegada al cuerpo', 'En medio': 'Encima, la capa que abriga', Afuera: 'Por último, la de afuera', Encima: 'Arriba' };
export function TuKit({ clima }) {
  const K = KIT[clima];
  const [items, setItems] = useState(null);
  const [diario, setDiario] = useState([]);
  const [vuelta, setVuelta] = useState(0);
  const [deseo, setDeseo] = useState({});
  useEffect(() => { leerArmario().then(setItems).catch(() => setItems([])); leer(KEY_DIARIO, []).then(setDiario).catch(() => {}); }, []);
  if (!items) return null;
  const disp = paraVestir(items);
  const filas = K.filas.map((f) => ({ ...f, tengo: disp.filter((x) => x.cat === f.cat && (f.tipos.includes(tipoDe(x)) || f.tipos.includes(baseDe(tipoDe(x)))) && !(f.sinGamuza && x.tela === 'gamuza') && !(f.oscuro && luz(x.hex) > 50)) }));
  const faltan = filas.filter((f) => !f.tengo.length);
  const o = items.length >= 3 ? queMePongo(items, K.oc || 'casual', null, {}, diario, { temp: K.temp, lluvia: !!K.lluvia, estacion: K.estacion, _v: vuelta }) : null;
  const orden = o ? [
    ...(o.capas || [{ it: o.piezas.find((p) => p.cat === 'Arriba'), capa: 'Encima' }]).filter((c) => c.it),
    ...o.piezas.filter((p) => p.cat === 'Abajo' && !(o.capas || []).some((c) => c.it.id === p.id)).map((it) => ({ it, capa: 'Abajo' })),
    ...o.piezas.filter((p) => p.cat === 'Zapatos').map((it) => ({ it, capa: 'Zapatos' })),
    ...(o.accesorios || []).map((a) => ({ it: a.it, capa: 'Accesorio', por: a.por })),
  ] : [];
  const aDeseos = async (f) => {
    const l = await leer(K_DESEOS, []);
    await guardar(K_DESEOS, [{ id: 'd' + Date.now().toString(36), cat: f.cat, tipo: f.tipoC, nombre: f.compra, hex: K.hex, color: '', other: false, fecha: Date.now() }, ...l]);
    setDeseo({ ...deseo, [f.capa]: true });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <View>
      <FadeIn style={[card, { padding: 14, marginTop: 10, borderWidth: 1.5, borderColor: C.accent }]}>
        <Text style={T.label}>Con tu ropa</Text>
        <Text style={T.h3}>{faltan.length ? `Tienes ${filas.length - faltan.length} de ${filas.length}: te ${faltan.length === 1 ? 'falta 1 cosa' : `faltan ${faltan.length} cosas`}` : '¡Tienes todo lo necesario!'}</Text>
        {filas.map((f, i) => (
          <View key={f.capa} style={{ marginTop: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: f.tengo.length ? C.good : C.bad, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '800', fontSize: 12 }}>{f.tengo.length ? '✓' : '!'}</Text></View>
              <Text style={{ flex: 1, fontWeight: '700', color: C.ink }}>{f.capa}</Text>
            </View>
            {f.tengo.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6, marginLeft: 30 }}>
                {f.tengo.slice(0, 8).map((x) => <View key={x.id} style={{ marginRight: 8, width: 54 }}><MiniFoto it={x} w={50} h={58} /><Text numberOfLines={1} style={{ fontSize: 10, color: C.muted }}>{x.nombre || x.color}</Text></View>)}
              </ScrollView>
            ) : (
              <View style={{ marginLeft: 30, marginTop: 4 }}>
                <Text style={[T.small, { color: C.bad, fontWeight: '600' }]}>Te falta comprar: {f.compra}</Text>
                <Press onPress={() => aDeseos(f)} disabled={!!deseo[f.capa]} style={{ alignSelf: 'flex-start', marginTop: 6, backgroundColor: deseo[f.capa] ? C.good : C.chip, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 12 }}><Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: deseo[f.capa] ? C.bg : C.ink }}>{deseo[f.capa] ? 'En tu lista de deseos' : 'Agregar a la lista de deseos'}</Text></Press>
              </View>
            )}
          </View>
        ))}
      </FadeIn>
      {o ? (
        <FadeIn key={vuelta} style={[card, { padding: 14, marginTop: 12 }]}>
          <Text style={T.label}>Tu outfit {({ frio: 'para el frío', calor: 'para el calor', lluvia: 'para la lluvia', trabajo: 'para trabajar afuera' })[clima]}, paso a paso</Text>
          <View style={{ alignItems: 'center', marginTop: 8 }}><Muneco ropa={o.ropa} height={260} /></View>
          {orden.map((c, i) => (
            <FadeIn key={c.it.id + i} delay={i * 90} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 10 }}>
              <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{i + 1}</Text></View>
              <MiniFoto it={c.it} w={44} h={50} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', color: C.ink }}>{c.it.nombre || nombreTipo(tipoDe(c.it))}</Text>
                <Text style={T.small}>{c.por || NOMBRE_CAPA[c.capa] || c.capa}</Text>
              </View>
            </FadeIn>
          ))}
          {faltan.length ? <Text style={[T.small, { marginTop: 10, color: C.warn }]}>Cuando compres {faltan.map((f) => f.compra.toLowerCase()).join(', ')}, este outfit va a quedar completo.</Text> : null}
          <Button title="Otra combinación" kind="light" onPress={() => { Haptics.selectionAsync().catch(() => {}); setVuelta(vuelta + 1); }} style={{ marginTop: 12 }} />
        </FadeIn>
      ) : <Text style={[T.small, { marginTop: 10 }]}>Agrega ropa a tu armario (arriba, abajo y zapatos) para que te arme el outfit capa por capa.</Text>}
    </View>
  );
}
