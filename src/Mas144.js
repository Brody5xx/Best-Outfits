// 🧍 Muñeco con tu cara · 🪒 Arreglo personal de pies a cabeza · 🇺🇸 Inglés para comprar ropa · ⭐ Mis mejores outfits y cumplidos
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, ScrollView, TextInput, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text, Muneco } from './ui';
import { leer, guardar, hoyStr, tipoDe, nombreTipo, KEY_DIARIO, votarOutfit } from './armario';
import { tomarFoto, achicar } from './fotos';
import { analizarParaMuneco, leerClave } from './ia';
import { getPerfilMuneco, setPerfilMuneco } from './dibujos';
import { MiniFoto } from './Nuevas';
import { nombreColor } from './LectorColor';

const W = Dimensions.get('window').width;
const DIA = 86400000;
function Hoja({ visible, onClose, titulo, intro, children }) {
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }} keyboardShouldPersistTaps="handled">
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>{titulo}</Text></FadeIn>
        {intro ? <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>{intro}</Text></FadeIn> : null}
        {visible ? children : null}
      </ScrollView>
    </Modal>
  );
}
function Anillo({ p, centro, sub, color, size = 120 }) {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => { a.setValue(0); const id = a.addListener(({ value }) => setV(value)); Animated.timing(a, { toValue: p, duration: 1000, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); return () => a.removeListener(id); }, [p]);
  const r = size / 2 - 10, L = 2 * Math.PI * r;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={C.chip} strokeWidth={10} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={10} fill="none" strokeLinecap="round" strokeDasharray={`${L} ${L}`} strokeDashoffset={L * (1 - Math.min(1, v))} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
      </Svg>
      <Text style={{ fontSize: 24, fontWeight: '800', color: C.ink }}>{centro}</Text>
      {sub ? <Text style={{ fontSize: 11, color: C.muted }}>{sub}</Text> : null}
    </View>
  );
}

// ======================= 🧍 Muñeco con tu cara =======================
const ROPA_DEMO = { arriba: { tipo: 'camiseta', hex: '#1B2A4A' }, abajo: { tipo: 'chino', hex: '#C8B38A' }, zapatos: { tipo: 'tenis', hex: '#FFFFFF' } };
const N_PELO = { rizado: 'Rizado corto', fade: 'Fade', corto: 'Corto liso', atras: 'Peinado hacia atrás', afro: 'Afro', twists: 'Twists / dreads', rapado: 'Rapado', calvo: 'Calvo', largo: 'Largo' };
const N_BARBA = { candado: 'Candado', completa: 'Completa', larga: 'Larga', sombra: 'Sombra', chivo: 'Chivo', bigote: 'Bigote', ninguna: 'Sin barba' };
export function MunecoSelfie({ visible, onClose, onCambio }) {
  const [uri, setUri] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [nuevo, setNuevo] = useState(null);
  const [error, setError] = useState('');
  const [listo, setListo] = useState(false);
  useEffect(() => { if (visible) { setUri(null); setNuevo(null); setError(''); setListo(false); } }, [visible]);
  const actual = getPerfilMuneco() || {};
  const foto = async (desde) => {
    setError('');
    if (!(await leerClave())) { setError('Para leer tu selfie, conecta la IA en la pestaña IA.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setNuevo(null); setListo(false); setCargando(true);
    try {
      const img = await achicar(u, 700, true);
      setNuevo(await analizarParaMuneco(img.base64));
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) { setError('No pude leer la selfie. Tómala de frente, con luz de ventana y sin filtros.'); }
    setCargando(false);
  };
  const usar = async () => {
    const { nota, colorPeloNombre, ...cambios } = nuevo;
    let a = {};
    try { a = JSON.parse((await AsyncStorage.getItem('ajustes')) || '{}'); } catch (e) {}
    const p = { ...(a.perfil || actual), ...cambios };
    await AsyncStorage.setItem('ajustes', JSON.stringify({ ...a, perfil: p }));
    setPerfilMuneco(p);
    setListo(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    if (onCambio) onCambio(p);
  };
  const mezcla = nuevo ? { ...actual, ...nuevo } : null;
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Muñeco con tu cara" intro="Tómate una selfie y la IA configura tu muñeco para que se parezca a ti: tono de piel, pelo, color del pelo, barba y lentes.">
      {!nuevo && !cargando ? (
        <>
          <FadeIn delay={80} style={[card, { padding: 14, marginTop: 12, backgroundColor: C.tip, borderColor: C.tipLine }]}>
            {['De frente, con luz de ventana (no amarilla).', 'Sin filtros ni gorra.', 'Que se vea tu pelo y tu barba como los llevas normalmente.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: i ? 4 : 0 }]}>{i + 1}.  {t}</Text>)}
          </FadeIn>
          <Button title="Tomarme una selfie" onPress={() => foto('selfie')} style={{ marginTop: 14 }} />
          <Button title="Elegir una foto" kind="light" onPress={() => foto('galeria')} style={{ marginTop: 8 }} />
        </>
      ) : null}
      {error ? <Text style={[T.body, { color: C.bad, marginTop: 12 }]}>{error}</Text> : null}
      {cargando ? (
        <View style={{ alignItems: 'center', marginTop: 16 }}>
          {uri ? <Image source={{ uri }} style={{ width: 160, height: 200, borderRadius: 16, backgroundColor: C.chip }} /> : null}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Mirando tu piel, tu pelo y tu barba…</Text></View>
        </View>
      ) : null}
      {nuevo ? (
        <>
          <FadeIn style={[card, { padding: 14, marginTop: 14 }]}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', alignItems: 'flex-end' }}>
              <View style={{ alignItems: 'center', opacity: 0.6 }}><Muneco ropa={{ ...ROPA_DEMO, _perfil: actual }} height={170} vivo={false} girable={false} /><Text style={T.small}>Antes</Text></View>
              <Text style={{ fontSize: 22, color: C.muted, marginBottom: 80 }}>→</Text>
              <FadeIn delay={250} style={{ alignItems: 'center' }}><Muneco ropa={{ ...ROPA_DEMO, _perfil: mezcla }} height={190} /><Text style={[T.small, { fontWeight: '700', color: C.ink }]}>Tú</Text></FadeIn>
            </View>
            {nuevo.nota ? <Text style={[T.body, { marginTop: 10 }]}>{nuevo.nota}</Text> : null}
          </FadeIn>
          <FadeIn delay={150} style={[card, { padding: 14, marginTop: 10 }]}>
            {[['Piel', <View key="p" style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: nuevo.piel, borderWidth: 1, borderColor: C.line }} />], ['Pelo', N_PELO[nuevo.pelo]], ['Color del pelo', nuevo.colorPeloNombre], ['Barba', N_BARBA[nuevo.barba]], ['Lentes', nuevo.lentes ? (nuevo.lentes === 'redondos' ? 'Redondos' : 'Cuadrados') : 'Sin lentes']].map(([t, v]) => (
              <View key={t} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 6, borderBottomWidth: 1, borderColor: C.line }}>
                <Text style={[T.body, { flex: 1 }]}>{t}</Text>
                {typeof v === 'string' ? <Text style={{ color: C.ink, fontWeight: '700', textTransform: 'capitalize' }}>{v}</Text> : v}
              </View>
            ))}
            <Text style={[T.small, { marginTop: 8 }]}>Si algo no quedó bien, después lo puedes cambiar a mano en Ajustes → Muñeco.</Text>
          </FadeIn>
          {listo ? (
            <FadeIn style={[card, { padding: 14, marginTop: 12, borderWidth: 2, borderColor: C.good }]}>
              <Text style={{ color: C.good, fontWeight: '800', fontSize: 17 }}>Listo: tu muñeco ya se parece a ti</Text>
              <Button title="Cerrar" onPress={onClose} style={{ marginTop: 10 }} />
            </FadeIn>
          ) : (
            <>
              <Button title="Usar este muñeco" onPress={usar} style={{ marginTop: 14 }} />
              <Button title="Tomar otra selfie" kind="light" onPress={() => foto('selfie')} style={{ marginTop: 8 }} />
            </>
          )}
        </>
      ) : null}
    </Hoja>
  );
}

// ======================= 🪒 Arreglo personal de pies a cabeza =======================
const ARREGLO = [
  { k: 'cejas', t: 'Cejas', cada: 14, nec: 'pinza, tijera pequeña y un cepillito (o un cepillo de dientes limpio)', pasos: ['Quita con la pinza solo los pelos sueltos del entrecejo (entre las dos cejas).', 'Peina las cejas hacia arriba y corta con la tijera solo los pelos que pasen la línea de la ceja.', 'No las adelgaces ni les quites forma: en hombres se ven mejor naturales y gruesas.'] },
  { k: 'nariz', t: 'Pelos de la nariz', cada: 10, nec: 'recortadora de nariz o tijera de punta redonda', pasos: ['Con buena luz, mira de frente en el espejo.', 'Recorta solo los pelos que se ven desde afuera.', 'Nunca los arranques: duele y se puede infectar.'] },
  { k: 'orejas', t: 'Pelos de las orejas', cada: 21, nec: 'recortadora de nariz y orejas', pasos: ['Pásala por el borde y la entrada de la oreja, sin meterla adentro.', 'Revisa también el lóbulo y la parte de arriba de la oreja.'] },
  { k: 'unas-manos', t: 'Uñas de las manos', cada: 7, nec: 'cortaúñas, lima y un cepillo de uñas', pasos: ['Córtalas rectas dejando un borde blanco muy fino (1 mm).', 'Lima las esquinas para que no queden picos.', 'Limpia debajo con el cepillo.', 'No muerdas las uñas ni los pellejos: córtalos con el cortaúñas.'] },
  { k: 'unas-pies', t: 'Uñas de los pies', cada: 18, nec: 'cortaúñas grande', pasos: ['Córtalas después de bañarte: están más suaves.', 'Siempre rectas, sin redondear las esquinas: así no se encarnan.', 'No las dejes muy cortas.'] },
  { k: 'pies', t: 'Pies', cada: 7, nec: 'piedra pómez y crema para pies', pasos: ['En la ducha, pasa la piedra pómez por los talones y las partes duras.', 'Sécate bien entre los dedos (ahí salen hongos).', 'Usa medias de algodón limpias cada día y alterna los zapatos.'] },
  { k: 'dientes', t: 'Dientes y aliento', cada: 1, nec: 'cepillo, pasta con flúor, hilo dental y un raspador de lengua', pasos: ['Cepíllate 2 minutos, en la mañana y en la noche.', 'Hilo dental cada noche, antes de cepillarte.', 'Pasa el raspador por la lengua: ahí está casi todo el mal aliento.', 'Cambia el cepillo cada 3 meses y ve al dentista cada 6.'] },
  { k: 'olor', t: 'Olor corporal', cada: 1, nec: 'desodorante o antitranspirante', pasos: ['Desodorante: tapa el olor. Antitranspirante: además reduce el sudor. Si sudas mucho, usa antitranspirante.', 'El antitranspirante funciona mejor si lo pones en la noche, con la piel seca.', 'Medias y ropa interior limpias todos los días; deja secar los zapatos un día entre usos.', 'El perfume va después, y nunca para tapar el sudor.'] },
  { k: 'nuca', t: 'Nuca y patillas', cada: 7, nec: 'máquina de recortar (trimmer)', pasos: ['Entre corte y corte, limpia los pelitos de la nuca y debajo de la línea del cuello.', 'Pídele a alguien que te ayude, o usa dos espejos.', 'No subas la línea de la nuca: solo limpia lo que creció abajo.'] },
  { k: 'manos', t: 'Manos y labios', cada: 1, nec: 'crema de manos y bálsamo de labios', pasos: ['Crema de manos después de lavarlas, sobre todo con frío.', 'Bálsamo de labios antes de salir. No te muerdas los pellejos.'] },
];
const K_ARREGLO = 'arreglo:hechos';
function ItemArreglo({ x, ultimo, onHecho, i }) {
  const [abierto, setAbierto] = useState(false);
  const dias = ultimo ? Math.floor((Date.now() - ultimo) / DIA) : null;
  const ok = dias != null && dias < x.cada;
  const hoy = dias === 0;
  const col = ok ? C.good : dias == null ? C.muted : C.accent;
  const a = useRef(new Animated.Value(hoy ? 1 : 0)).current;
  useEffect(() => { Animated.spring(a, { toValue: hoy ? 1 : 0, friction: 5, useNativeDriver: true }).start(); }, [hoy]);
  return (
    <FadeIn delay={Math.min(i, 10) * 40} style={[card, { padding: 12, marginTop: 8 }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Press onPress={onHecho} style={{ width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: col, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ position: 'absolute', width: 34, height: 34, borderRadius: 17, backgroundColor: C.good, transform: [{ scale: a }], opacity: a }} />
          <Text selectable={false} style={{ color: hoy ? '#fff' : col, fontWeight: '800' }}>✓</Text>
        </Press>
        <Press onPress={() => setAbierto(!abierto)} style={{ flex: 1 }}>
          <Text style={{ color: C.ink, fontWeight: '700', fontSize: 15 }}>{x.t}</Text>
          <Text style={{ fontSize: 12, color: col, fontWeight: '600' }}>{dias == null ? `Cada ${x.cada === 1 ? 'día' : x.cada + ' días'}` : hoy ? 'Hecho hoy' : ok ? `Al día · hace ${dias} ${dias === 1 ? 'día' : 'días'}` : `Ya toca · hace ${dias} días`}</Text>
        </Press>
        <Press onPress={() => setAbierto(!abierto)}><Text selectable={false} style={{ color: C.muted }}>{abierto ? '▲' : '▼'}</Text></Press>
      </View>
      {abierto ? (
        <FadeIn style={{ marginTop: 8, marginLeft: 46 }}>
          <Text style={T.small}>Cada {x.cada === 1 ? 'día' : x.cada + ' días'}. Necesitas: {x.nec}.</Text>
          {x.pasos.map((p, j) => <Text key={j} style={[T.body, { marginTop: 4 }]}>{j + 1}.  {p}</Text>)}
        </FadeIn>
      ) : null}
    </FadeIn>
  );
}
export function ArregloPersonal({ visible, onClose }) {
  const [h, setH] = useState({});
  useEffect(() => { if (visible) leer(K_ARREGLO, {}).then(setH); }, [visible]);
  const hecho = (k) => {
    const hoy = h[k] && Math.floor((Date.now() - h[k]) / DIA) === 0;
    const n = { ...h, [k]: hoy ? null : Date.now() };
    setH(n); guardar(K_ARREGLO, n).catch(() => {});
    Haptics.notificationAsync(hoy ? Haptics.NotificationFeedbackType.Warning : Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  const alDia = ARREGLO.filter((x) => h[x.k] && Math.floor((Date.now() - h[x.k]) / DIA) < x.cada).length;
  const toca = ARREGLO.filter((x) => !(h[x.k] && Math.floor((Date.now() - h[x.k]) / DIA) < x.cada));
  const p = alDia / ARREGLO.length;
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Arreglo de pies a cabeza" intro="Los detalles que hacen que un hombre se vea arreglado. Marca cada cosa cuando la hagas: la app te dice qué ya toca.">
      <FadeIn delay={80} style={[card, { padding: 16, marginTop: 12, flexDirection: 'row', alignItems: 'center', gap: 16 }]}>
        <Anillo p={p} centro={`${Math.round(p * 100)}%`} sub="al día" color={p >= 0.8 ? C.good : p >= 0.5 ? C.accent : C.bad} />
        <View style={{ flex: 1 }}>
          <Text style={T.h3}>{p >= 0.8 ? 'Vas muy bien' : p >= 0.5 ? 'Vas bien' : 'Hay cosas pendientes'}</Text>
          <Text style={[T.small, { marginTop: 4 }]}>{toca.length ? 'Toca: ' + toca.slice(0, 4).map((x) => x.t.toLowerCase()).join(', ') + (toca.length > 4 ? '…' : '.') : 'Todo al día.'}</Text>
        </View>
      </FadeIn>
      <Text style={[T.small, { marginTop: 12 }]}>Toca el círculo cuando lo hagas. Toca el nombre para ver cómo hacerlo.</Text>
      {ARREGLO.map((x, i) => <ItemArreglo key={x.k} x={x} i={i} ultimo={h[x.k]} onHecho={() => hecho(x.k)} />)}
    </Hoja>
  );
}

// ======================= 🇺🇸 Inglés para comprar ropa =======================
// [inglés, cómo se pronuncia (aproximado), español]
const INGLES = {
  'Tallas': [
    ['What size are you?', 'uát sáis ar iú', '¿Qué talla eres?'],
    ['Do you have this in a medium?', 'du iú jav dis in a mídium', '¿Tienes esto en talla M?'],
    ['Do you have a size up / down?', 'du iú jav a sáis ap / dáun', '¿Tienes una talla más grande / más pequeña?'],
    ['Small, medium, large, extra large', 'smol, mídium, larch, éxtra larch', 'Chica, mediana, grande, extra grande (S, M, L, XL)'],
    ['Waist', 'uéist', 'Cintura (en pantalones, el primer número: 32)'],
    ['Inseam', 'ín-sim', 'Largo de la pierna por dentro (el segundo número: 30)'],
    ['32 by 30', 'zérti tu bai zérti', 'Pantalón de cintura 32 y largo 30 (32x30)'],
    ['Shoe size', 'shu sáis', 'Talla de zapato'],
    ['Wide / narrow', 'uáid / nérou', 'Ancho / estrecho (zapatos)'],
    ['Big and tall', 'big and tol', 'Sección de tallas grandes y altas'],
  ],
  'Cortes': [
    ['Slim fit', 'slim fit', 'Corte ajustado'],
    ['Regular fit / classic fit', 'régiular fit / clásic fit', 'Corte normal'],
    ['Relaxed fit', 'rilákst fit', 'Corte holgado, cómodo'],
    ['Straight leg', 'stréit leg', 'Pierna recta'],
    ['Tapered', 'téiperd', 'Se va estrechando hacia el tobillo'],
    ['Skinny', 'skíni', 'Muy pegado'],
    ['Oversized', 'ouver-sáist', 'Grande a propósito, holgado'],
    ['Cropped', 'cropt', 'Más corto de lo normal'],
  ],
  'En el probador': [
    ['Where are the fitting rooms?', 'uér ar de fíting rums', '¿Dónde están los probadores?'],
    ['Can I try this on?', 'can ái trái dis on', '¿Me lo puedo probar?'],
    ["It's too tight", 'its tu táit', 'Me queda muy apretado'],
    ["It's too loose / too big", 'its tu lus / tu big', 'Me queda muy suelto / muy grande'],
    ["It's too long / too short", 'its tu long / tu short', 'Me queda muy largo / muy corto'],
    ['It fits well', 'it fits uél', 'Me queda bien'],
    ['How many items can I take in?', 'jáu méni áitems can ái téik in', '¿Cuántas prendas puedo llevar al probador?'],
  ],
  'Pedir ayuda': [
    ['Excuse me, can you help me?', 'exkiús mi, can iú jelp mi', 'Disculpa, ¿me puedes ayudar?'],
    ["I'm just looking, thanks", 'áim yast lúking, zénks', 'Solo estoy mirando, gracias'],
    ['Do you have this in another color?', 'du iú jav dis in anáder cálor', '¿Tienes esto en otro color?'],
    ['Is this on sale?', 'is dis on séil', '¿Esto está en oferta?'],
    ['Where can I find men\'s jeans?', 'uér can ái fáind mens yins', '¿Dónde encuentro los jeans de hombre?'],
    ['Can you check in the back?', 'can iú chek in de bak', '¿Puedes revisar en el almacén?'],
    ['Can you check online / another store?', 'can iú chek onláin / anáder stor', '¿Puedes revisar en internet / en otra tienda?'],
  ],
  'Pagar y devolver': [
    ['How much is this?', 'jáu mach is dis', '¿Cuánto cuesta esto?'],
    ["What's your return policy?", 'uáts iór ritérn pólisi', '¿Cuál es la política de devoluciones?'],
    ['Can I return it if it doesn\'t fit?', 'can ái ritérn it if it dásent fit', '¿Lo puedo devolver si no me queda?'],
    ['I would like to return this', 'ái wud láik tu ritérn dis', 'Quiero devolver esto'],
    ['Can I exchange it for a different size?', 'can ái exchéinch it for a díferent sáis', '¿Lo puedo cambiar por otra talla?'],
    ['Store credit', 'stor crédit', 'Crédito de la tienda (en vez de dinero)'],
    ['Receipt', 'risít', 'Recibo (la "p" no suena)'],
    ['Buy one, get one free (BOGO)', 'bái uán, guet uán fri', 'Compra uno y llévate otro gratis'],
    ['Final sale', 'fáinal séil', 'Venta final: no se puede devolver'],
    ['Clearance', 'clírans', 'Liquidación (precios muy bajos)'],
  ],
  'Partes de la ropa': [
    ['Sleeve', 'sliv', 'Manga'], ['Collar', 'cálar', 'Cuello'], ['Cuff', 'caf', 'Puño (o el doblez del pantalón)'], ['Hem', 'jem', 'Ruedo, dobladillo'],
    ['Zipper', 'zíper', 'Cierre'], ['Button', 'bóton', 'Botón'], ['Pocket', 'póket', 'Bolsillo'], ['Hood', 'jud', 'Capucha'], ['Lining', 'láining', 'Forro'], ['Rise', 'ráis', 'Tiro del pantalón'],
  ],
  'Telas y cuidado': [
    ['Cotton', 'cóton', 'Algodón'], ['Wool', 'wul', 'Lana'], ['Linen', 'línen', 'Lino'], ['Leather', 'léder', 'Cuero'], ['Suede', 'suéid', 'Gamuza'], ['Fleece', 'flis', 'Polar (tela suave y abrigada)'], ['Waterproof', 'uáter-pruf', 'Impermeable'], ['Water-resistant', 'uáter risístant', 'Resiste un poco el agua (no es impermeable)'],
    ['Machine wash cold', 'mashín uash cold', 'Lavar a máquina con agua fría'], ['Tumble dry low', 'támbol drái lou', 'Secadora a temperatura baja'], ['Hang dry', 'jang drái', 'Secar colgada'], ['Dry clean only', 'drái clin ónli', 'Solo lavado en seco (tintorería)'], ['Do not bleach', 'du not blich', 'No usar cloro'], ['Shrink', 'shrink', 'Encoger'],
  ],
  'Ropa y estilos': [
    ['Button-down shirt', 'bóton dáun shert', 'Camisa de botones'], ['Dress shirt', 'dres shert', 'Camisa de vestir'], ['Crewneck', 'crú-nek', 'Cuello redondo'], ['V-neck', 'vi-nek', 'Cuello en V'], ['Sweater', 'suéter', 'Suéter'], ['Hoodie', 'júdi', 'Sudadera con capucha'], ['Sweatpants', 'suét-pants', 'Pantalón deportivo'], ['Chinos / khakis', 'chínos / cákis', 'Pantalón de tela casual'], ['Dress pants / slacks', 'dres pants / slaks', 'Pantalón de vestir'], ['Puffer jacket', 'páfer yáket', 'Chaqueta acolchada (de plumas)'], ['Sneakers', 'sníkers', 'Tenis'], ['Boots', 'buts', 'Botas'], ['Belt', 'belt', 'Cinturón'], ['Beanie', 'bíni', 'Gorro de lana'],
  ],
};
function Tarjeta({ x, on, onToggle }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.spring(a, { toValue: on ? 1 : 0, friction: 7, useNativeDriver: true }).start(); }, [on]);
  const rot = a.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] }), rot2 = a.interpolate({ inputRange: [0, 1], outputRange: ['180deg', '360deg'] });
  const base = { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, borderRadius: 20, alignItems: 'center', justifyContent: 'center', padding: 20, backfaceVisibility: 'hidden' };
  return (
    <Press onPress={onToggle} style={{ height: 200, marginTop: 14 }}>
      <Animated.View style={[base, { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, transform: [{ perspective: 900 }, { rotateY: rot }] }]}>
        <Text style={T.small}>¿Cómo se dice en inglés?</Text>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.ink, textAlign: 'center', marginTop: 8 }}>{x[2]}</Text>
        <Text style={[T.small, { marginTop: 14 }]}>Toca para ver</Text>
      </Animated.View>
      <Animated.View style={[base, { backgroundColor: C.ink, transform: [{ perspective: 900 }, { rotateY: rot2 }] }]}>
        <Text style={{ fontSize: 22, fontWeight: '800', color: C.bg, textAlign: 'center' }}>{x[0]}</Text>
        <Text style={{ fontSize: 15, color: C.bg, opacity: 0.8, marginTop: 8, fontStyle: 'italic' }}>se dice: {x[1]}</Text>
      </Animated.View>
    </Press>
  );
}
export function InglesTienda({ visible, onClose }) {
  const [cat, setCat] = useState('Tallas');
  const [modo, setModo] = useState('lista');
  const [busca, setBusca] = useState('');
  const [i, setI] = useState(0);
  const [vuelta, setVuelta] = useState(false);
  const todas = useMemo(() => Object.values(INGLES).flat(), []);
  const b = busca.trim().toLowerCase();
  const lista = b ? todas.filter((x) => (x[0] + ' ' + x[2]).toLowerCase().includes(b)) : INGLES[cat];
  const mazo = INGLES[cat];
  const x = mazo[i % mazo.length];
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Inglés para comprar ropa" intro="Las palabras y frases que vas a necesitar en las tiendas. Debajo de cada una está cómo se pronuncia, escrito como suena.">
      <View style={{ flexDirection: 'row', marginTop: 12 }}>
        <Chip label="Ver todas" active={modo === 'lista'} onPress={() => setModo('lista')} />
        <Chip label="Practicar" active={modo === 'practicar'} onPress={() => { setModo('practicar'); setI(0); setVuelta(false); setBusca(''); }} />
      </View>
      {modo === 'lista' ? <TextInput value={busca} onChangeText={setBusca} placeholder="Buscar en español o inglés" placeholderTextColor={C.muted} style={{ backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 11, color: C.ink, marginTop: 8 }} /> : null}
      {!b ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>{Object.keys(INGLES).map((k) => <Chip key={k} label={k} active={cat === k} onPress={() => { setCat(k); setI(0); setVuelta(false); }} />)}</ScrollView> : null}
      {modo === 'lista' ? (
        <View style={[card, { paddingHorizontal: 14, paddingVertical: 4, marginTop: 10 }]}>
          {lista.length ? lista.map((x, j) => (
            <FadeIn key={x[0]} delay={Math.min(j, 12) * 30} style={{ paddingVertical: 10, borderBottomWidth: j < lista.length - 1 ? 1 : 0, borderColor: C.line }}>
              <Text selectable style={{ color: C.ink, fontWeight: '800', fontSize: 16 }}>{x[0]}</Text>
              <Text style={{ color: C.accent, fontSize: 13, fontStyle: 'italic' }}>se dice: {x[1]}</Text>
              <Text style={T.small}>{x[2]}</Text>
            </FadeIn>
          )) : <Text style={[T.small, { paddingVertical: 10 }]}>No encontré esa palabra.</Text>}
        </View>
      ) : (
        <View>
          <Tarjeta key={cat + i} x={x} on={vuelta} onToggle={() => { Haptics.selectionAsync().catch(() => {}); setVuelta(!vuelta); }} />
          <Text style={[T.small, { textAlign: 'center', marginTop: 8 }]}>{(i % mazo.length) + 1} de {mazo.length}</Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <Button title="Anterior" kind="light" onPress={() => { setVuelta(false); setI((i - 1 + mazo.length) % mazo.length); }} style={{ flex: 1 }} />
            <Button title="Siguiente" onPress={() => { setVuelta(false); setI((i + 1) % mazo.length); }} style={{ flex: 1 }} />
          </View>
        </View>
      )}
      <FadeIn delay={200} style={[card, { padding: 14, marginTop: 14, backgroundColor: C.tip, borderColor: C.tipLine }]}>
        <Text style={T.h3}>Bueno saber en Estados Unidos</Text>
        {['Los pantalones de hombre se miden en pulgadas: cintura x largo (por ejemplo 32x30).', 'Casi todas las tiendas aceptan devoluciones con recibo en 30 días, pero revisa: "final sale" no se devuelve.', 'Los empleados te saludan y preguntan si necesitas ayuda: con "I\'m just looking, thanks" basta.', 'Si no tienen tu talla, pide que revisen "in the back" o en otra tienda: muchas veces te lo mandan a la casa.'].map((t, j) => <Text key={j} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
      </FadeIn>
    </Hoja>
  );
}

// ======================= ⭐ Mis mejores outfits y 💬 cumplidos =======================
const fechaTxt = (f) => { const d = new Date(f + 'T12:00:00'); return d.toLocaleDateString('es', { weekday: 'short', day: 'numeric', month: 'short' }); };
export function puntuarOutfits(diario, items) {
  const byId = Object.fromEntries(items.map((x) => [x.id, x]));
  const g = {};
  diario.forEach((d) => {
    const ids = (d.ids || []).filter((id) => byId[id] && ['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(byId[id].cat));
    if (ids.length < 2) return;
    const k = [...ids].sort().join('|');
    const o = g[k] || (g[k] = { k, ids, usos: 0, est: [], cumplidos: 0, ultima: d.fecha });
    o.usos += 1;
    if (d.estrellas) o.est.push(d.estrellas);
    o.cumplidos += (d.cumplidos || []).length;
    if (d.fecha > o.ultima) o.ultima = d.fecha;
  });
  return Object.values(g).map((o) => {
    const prom = o.est.length ? o.est.reduce((s, x) => s + x, 0) / o.est.length : null;
    const p = (prom != null ? (prom - 3) * 2 : 0) + o.cumplidos * 3 + Math.min(o.usos, 6) * 0.6;
    return { ...o, prom, p, piezas: o.ids.map((id) => byId[id]) };
  }).filter((o) => o.p > 0).sort((a, b) => b.p - a.p);
}
function enComun(top) {
  const cuenta = {}, col = {};
  top.forEach((o) => o.piezas.forEach((x) => { cuenta[x.id] = (cuenta[x.id] || 0) + 1; if (x.hex) { const n = nombreColor(x.hex); col[n] = (col[n] || 0) + 1; } }));
  const prenda = Object.entries(cuenta).sort((a, b) => b[1] - a[1])[0];
  const colores = Object.entries(col).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([n]) => n.toLowerCase());
  return { prenda: prenda && prenda[1] >= 2 ? top.flatMap((o) => o.piezas).find((x) => x.id === prenda[0]) : null, veces: prenda ? prenda[1] : 0, colores };
}
export function MejoresOutfits({ visible, onClose, items, tab: tab0 = 'ranking', onUsar }) {
  const [diario, setDiario] = useState([]);
  const [tab, setTab] = useState(tab0);
  const [dia, setDia] = useState(null);
  const [quien, setQuien] = useState('');
  const [nota, setNota] = useState('');
  const [hecho, setHecho] = useState(false);
  useEffect(() => { if (visible) { setTab(tab0); setHecho(false); setQuien(''); setNota(''); leer(KEY_DIARIO, []).then((l) => { setDiario(l); const hoy = l.find((d) => d.fecha === hoyStr()); setDia(hoy ? hoy.fecha : l[0] ? l[0].fecha : null); }); } }, [visible]);
  const byId = useMemo(() => Object.fromEntries(items.map((x) => [x.id, x])), [items]);
  const ranking = useMemo(() => puntuarOutfits(diario, items).slice(0, 10), [diario, items]);
  const comun = useMemo(() => enComun(ranking.slice(0, 5)), [ranking]);
  const recientes = diario.slice(0, 14).filter((d) => (d.ids || []).some((id) => byId[id]));
  const todos = diario.flatMap((d) => (d.cumplidos || []).map((c) => ({ ...c, fecha: d.fecha, ids: d.ids })));
  const guardarCumplido = async () => {
    if (!dia) return;
    const l = await leer(KEY_DIARIO, []);
    const n = l.map((d) => (d.fecha === dia ? { ...d, cumplidos: [...(d.cumplidos || []), { t: Date.now(), quien: quien.trim(), nota: nota.trim() }] } : d));
    await guardar(KEY_DIARIO, n);
    setDiario(n); setHecho(true); setQuien(''); setNota('');
    const e = n.find((d) => d.fecha === dia);
    const p = (e ? e.ids : []).map((id) => byId[id]).filter((x) => x && ['Arriba', 'Abajo', 'Zapatos'].includes(x.cat));
    if (p.length >= 2) votarOutfit(p.map((x) => x.id), p.map((x) => tipoDe(x)), 1).catch(() => {});
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  };
  return (
    <Hoja visible={visible} onClose={onClose} titulo="Mis mejores outfits" intro="Tus looks que mejor funcionan, según las estrellas que les das, los cumplidos que recibes y las veces que los usas.">
      <View style={{ flexDirection: 'row', marginTop: 12 }}>
        <Chip label="Ranking" active={tab === 'ranking'} onPress={() => setTab('ranking')} />
        <Chip label={`Cumplidos (${todos.length})`} active={tab === 'cumplidos'} onPress={() => setTab('cumplidos')} />
      </View>
      {tab === 'ranking' ? (
        <>
          {ranking.length >= 2 && (comun.prenda || comun.colores.length) ? (
            <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
              <Text style={T.h3}>Lo que tienen tus mejores looks</Text>
              {comun.colores.length ? <Text style={[T.body, { marginTop: 4 }]}>Colores que más se repiten: <Text style={{ fontWeight: '700' }}>{comun.colores.join(', ')}</Text>.</Text> : null}
              {comun.prenda ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 8 }}><MiniFoto it={comun.prenda} w={40} h={46} /><Text style={[T.body, { flex: 1 }]}>Tu prenda estrella: <Text style={{ fontWeight: '700' }}>{comun.prenda.nombre || nombreTipo(tipoDe(comun.prenda))}</Text> (en {comun.veces} de tus mejores looks).</Text></View> : null}
            </FadeIn>
          ) : null}
          {ranking.length ? ranking.map((o, i) => (
            <FadeIn key={o.k} delay={80 + i * 60} style={[card, { padding: 12, marginTop: 10 }]}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: i === 0 ? '#D4AF37' : i === 1 ? '#B8BCC2' : i === 2 ? '#B87333' : C.chip, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ fontWeight: '800', color: i < 3 ? '#fff' : C.ink }}>{i + 1}</Text></View>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flex: 1 }}>{o.piezas.map((x) => <View key={x.id} style={{ marginRight: 6 }}><MiniFoto it={x} w={46} h={54} /></View>)}</ScrollView>
              </View>
              <Text style={[T.small, { marginTop: 6 }]}>{[o.prom != null ? `${o.prom.toFixed(1)} estrellas` : null, o.cumplidos ? `${o.cumplidos} ${o.cumplidos === 1 ? 'cumplido' : 'cumplidos'}` : null, `usado ${o.usos} ${o.usos === 1 ? 'vez' : 'veces'}`, `última vez: ${fechaTxt(o.ultima)}`].filter(Boolean).join(' · ')}</Text>
              {onUsar ? <Press onPress={() => onUsar(o.ids)} style={{ marginTop: 6 }}><Text style={{ color: C.accent, fontWeight: '700' }}>Ponérmelo hoy</Text></Press> : null}
            </FadeIn>
          )) : <FadeIn delay={80} style={[card, { padding: 16, marginTop: 10 }]}><Text style={T.h3}>Todavía no hay ranking</Text><Text style={T.small}>Marca lo que usas cada día, dale estrellas a tus outfits y anota los cumplidos. Con unos días de uso aparece tu ranking.</Text></FadeIn>}
        </>
      ) : (
        <>
          <FadeIn delay={60} style={[card, { padding: 14, marginTop: 10 }]}>
            <Text style={T.h3}>Me hicieron un cumplido</Text>
            <Text style={T.small}>¿Qué día? (el outfit que marcaste ese día)</Text>
            {recientes.length ? (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 8 }}>
                {recientes.map((d) => {
                  const on = dia === d.fecha;
                  const ps = d.ids.map((id) => byId[id]).filter(Boolean).slice(0, 3);
                  return (
                    <Press key={d.fecha} onPress={() => { Haptics.selectionAsync().catch(() => {}); setDia(d.fecha); setHecho(false); }} style={{ marginRight: 8, padding: 6, borderRadius: 12, borderWidth: 2, borderColor: on ? C.ink : C.line, alignItems: 'center' }}>
                      <View style={{ flexDirection: 'row', gap: 2 }}>{ps.map((x) => <MiniFoto key={x.id} it={x} w={30} h={36} />)}</View>
                      <Text style={{ fontSize: 11, color: C.ink, marginTop: 4, fontWeight: on ? '800' : '400' }}>{d.fecha === hoyStr() ? 'Hoy' : fechaTxt(d.fecha)}</Text>
                    </Press>
                  );
                })}
              </ScrollView>
            ) : <Text style={[T.small, { marginTop: 6 }]}>Primero marca lo que usas en el día (con "Usé hoy" o "¿Qué llevo puesto?").</Text>}
            <TextInput value={quien} onChangeText={setQuien} placeholder="¿Quién? (opcional: un compañero, mi pareja…)" placeholderTextColor={C.muted} style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink, marginTop: 10 }} />
            <TextInput value={nota} onChangeText={setNota} placeholder="¿Qué te dijeron? (opcional)" placeholderTextColor={C.muted} style={{ backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 10, color: C.ink, marginTop: 8 }} />
            <Button title="Guardar cumplido" disabled={!dia} onPress={guardarCumplido} style={{ marginTop: 10 }} />
            {hecho ? <FadeIn><Text style={[T.body, { color: C.good, fontWeight: '700', marginTop: 8 }]}>Guardado. Voy a recomendarte este outfit más seguido.</Text></FadeIn> : null}
          </FadeIn>
          {todos.length ? (
            <FadeIn delay={120} style={[card, { padding: 14, marginTop: 12 }]}>
              <Text style={T.h3}>Tus cumplidos</Text>
              {todos.slice(0, 30).map((c, i) => (
                <View key={c.t + '' + i} style={{ flexDirection: 'row', gap: 10, marginTop: 10, alignItems: 'center' }}>
                  <View style={{ flexDirection: 'row', gap: 2 }}>{(c.ids || []).map((id) => byId[id]).filter(Boolean).slice(0, 2).map((x) => <MiniFoto key={x.id} it={x} w={28} h={34} />)}</View>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: C.ink, fontWeight: '700' }}>{c.nota ? `"${c.nota}"` : 'Te dijeron que te veías bien'}</Text>
                    <Text style={T.small}>{[c.quien, fechaTxt(c.fecha)].filter(Boolean).join(' · ')}</Text>
                  </View>
                </View>
              ))}
            </FadeIn>
          ) : null}
        </>
      )}
    </Hoja>
  );
}
