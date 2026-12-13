// 🧴 Piel y afeitado: test detallado, escaneo de la cara con IA, problemas explicados, rutina con productos y marcas
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Animated, Dimensions, Easing, Image, Modal, PanResponder, ScrollView, View } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { C, T, card } from './theme';
import { FadeIn, Press, Button, Chip, Text } from './ui';
import { leer, guardar, hoyStr } from './armario';
import { getPerfilMuneco } from './dibujos';
import { Cara, geo } from './Barba';
import { tomarFoto, achicar, guardarFoto } from './fotos';
import { analizarPiel, leerClave } from './ia';

const W = Dimensions.get('window').width;
const K_PERFIL = 'piel:perfil';
const K_ESCANEO = 'piel:escaneo';
const K_HECHO = 'piel:hecho';
const K_CUCHILLA = 'piel:cuchilla';
const K_AVISOS = 'piel:avisos';
const K_TENGO = 'piel:tengo';
const K_HIST = 'piel:escaneos';

// ---------- Test detallado ----------
const PREGUNTAS = [
  { k: 'tipo', t: 'Lávate la cara con agua y un jabón suave, sécala y espera 1 hora sin ponerte nada. ¿Cómo se siente?', ops: [['seca', 'Tirante, áspera o con partes que se pelan'], ['grasa', 'Brillante en toda la cara'], ['mixta', 'Brillante solo en la frente, la nariz y la barbilla'], ['normal', 'Cómoda: ni seca ni brillante']] },
  { k: 'nariz', multi: true, t: 'Mírate la nariz de cerca en el espejo. ¿Qué ves? (puedes elegir varias)', ops: [['puntos-negros', 'Puntos negros (poros tapados, oscuros)'], ['filamentos', 'Puntitos grises o amarillos que salen como "gusanitos" al apretar'], ['milia', 'Bolitas blancas duras que no salen al apretar'], ['bultos', 'Bolitas o bultitos de grasa en la superficie'], ['roja', 'Piel roja, irritada o que se pela'], ['nada', 'Nada de esto']] },
  { k: 'frotar', t: '¿Te rascas o te frotas la nariz o la cara seguido?', ops: [['alergia', 'Sí, por alergias o picazón'], ['habito', 'Sí, por costumbre'], ['no', 'Casi nunca']] },
  { k: 'poros', t: '¿Cómo son tus poros?', ops: [['grandes', 'Grandes en la nariz y las mejillas'], ['nariz', 'Se ven solo en la nariz'], ['no', 'Casi no se ven']] },
  { k: 'granos', t: '¿Te salen granitos?', ops: [['quistes', 'Sí, grandes y que duelen (debajo de la piel)'], ['pus', 'Sí, con punta blanca o roja, seguido'], ['pocos', 'A veces, unos pocos'], ['no', 'Casi nunca']] },
  { k: 'sensible', t: '¿Se te pone roja, te arde o te pica con productos nuevos o al afeitarte?', ops: [[2, 'Sí, seguido'], [1, 'A veces'], [0, 'Casi nunca']] },
  { k: 'rojez', t: '¿Tienes zonas rojas que no se van (mejillas, lados de la nariz)?', ops: [['si', 'Sí'], ['no', 'No']] },
  { k: 'manchas', t: '¿Tienes manchas oscuras (de granitos viejos o del sol)?', ops: [['si', 'Sí, varias'], ['pocas', 'Algunas'], ['no', 'No']] },
  { k: 'ojeras', t: '¿Tienes ojeras o bolsas debajo de los ojos?', ops: [['si', 'Sí'], ['no', 'No']] },
  { k: 'edad', t: '¿Cuántos años tienes?', ops: [['18', '18 a 24'], ['25', '25 a 34'], ['35', '35 a 44'], ['45', '45 o más']] },
  { k: 'sol', t: '¿Cuánto tiempo estás al sol en un día normal?', ops: [['mucho', 'Mucho: trabajo o paso horas afuera'], ['rato', 'Un rato (camino, manejo, salgo)'], ['poco', 'Casi nada']] },
  { k: 'encarnados', t: '¿Te salen bultitos o pelos encarnados después de afeitarte?', ops: [[2, 'Seguido'], [1, 'A veces'], [0, 'Nunca o no me afeito']] },
  { k: 'metodo', t: '¿Cómo te afeitas o arreglas la barba?', ops: [['cuchilla', 'Con cuchilla (rastrillo)'], ['electrica', 'Con afeitadora eléctrica'], ['trimmer', 'Con máquina de recortar (trimmer)'], ['nada', 'No me afeito: dejo la barba completa']] },
  { k: 'presupuesto', t: '¿Cuánto quieres gastar en productos?', ops: [['barato', 'Lo más barato que funcione (farmacia)'], ['medio', 'Algo intermedio'], ['mejor', 'Me da igual: lo mejor']] },
  { k: 'tiempo', t: '¿Cuánto tiempo le quieres dedicar?', ops: [['minimo', 'Lo mínimo: 2 minutos'], ['normal', 'Normal: 5 minutos'], ['completo', 'Lo que haga falta']] },
];
const PIEL = {
  seca: { n: 'Seca', d: 'Tu piel produce poca grasa: se siente tirante, se pela y se irrita fácil, sobre todo con frío y calefacción. Necesita hidratación más espesa y nada de agua caliente.' },
  grasa: { n: 'Grasa', d: 'Tu piel produce mucha grasa: brilla y se tapan los poros con facilidad. Necesita limpieza en gel e hidratación ligera sin aceite (sí, también se hidrata).' },
  mixta: { n: 'Mixta', d: 'Grasa en la zona T (frente, nariz y barbilla) y normal o seca en las mejillas. Es la más común en hombres. Necesita productos ligeros, y tratar la nariz y la frente aparte.' },
  normal: { n: 'Normal', d: 'Tu piel está equilibrada: ni muy grasa ni muy seca. Con una rutina básica y protector solar la mantienes así.' },
};

// ---------- Productos (marcas fáciles de conseguir en EE. UU.: CVS, Walgreens, Target, Walmart o Amazon) ----------
// $: menos de $15 · $$: $15 a $30 · $$$: más de $30 (precios aproximados)
const PROD = {
  limpiaGel: [['CeraVe Foaming Facial Cleanser', '$', 'Gel espumoso con ceramidas: limpia la grasa sin resecar.'], ['La Roche-Posay Effaclar Purifying Foaming Gel', '$$', 'Para piel grasa: deja la piel sin brillo.']],
  limpiaSA: [['CeraVe Renewing SA Cleanser', '$', 'Con ácido salicílico: limpia por dentro del poro. Ideal para la nariz con puntos.'], ['Neutrogena Oil-Free Acne Wash', '$', 'Ácido salicílico al 2% para granitos y puntos negros.']],
  limpiaCrema: [['CeraVe Hydrating Facial Cleanser', '$', 'En crema, no hace espuma: limpia sin quitar la grasa buena.'], ['Vanicream Gentle Facial Cleanser', '$', 'Sin perfume ni nada que irrite: el mejor para piel sensible.'], ['La Roche-Posay Toleriane Hydrating Gentle Cleanser', '$$', 'Muy suave, para piel seca y sensible.']],
  limpiaAceite: [['Neutrogena Ultra Light Cleansing Oil', '$', 'Aceite que se lleva la grasa de los poros. Se usa con la cara seca.'], ['Banila Co Clean It Zero Cleansing Balm', '$$', 'Bálsamo que se vuelve aceite: muy bueno para los filamentos de la nariz.'], ['DHC Deep Cleansing Oil', '$$$', 'El clásico para limpiar poros de la nariz.']],
  hidLigera: [['CeraVe PM Facial Moisturizing Lotion', '$', 'Ligera, sin aceite, con niacinamida. Sirve de día y de noche.'], ['Neutrogena Hydro Boost Water Gel', '$', 'Gel que se absorbe rápido, no brilla.'], ['La Roche-Posay Toleriane Double Repair', '$$', 'Repara la piel irritada, sin grasa.']],
  hidEspesa: [['CeraVe Moisturizing Cream', '$', 'Crema espesa con ceramidas: la mejor para piel seca y para el invierno.'], ['Vanicream Moisturizing Cream', '$', 'Para piel muy sensible, sin perfume.'], ['First Aid Beauty Ultra Repair Cream', '$$', 'Calma la piel seca e irritada.']],
  reparar: [['Aquaphor Healing Ointment', '$', 'Una capa muy fina en la nariz irritada en la noche: la protege y la deja sanar.'], ['La Roche-Posay Cicaplast Baume B5', '$$', 'Bálsamo que repara la piel irritada por frotarse o rascarse.']],
  sol: [['CeraVe AM Facial Moisturizing Lotion SPF 30', '$', 'Hidratante y protector en uno: lo más fácil para empezar.'], ['Neutrogena Clear Face SPF 50', '$', 'Sin aceite, no tapa los poros.'], ['La Roche-Posay Anthelios Clear Skin SPF 60', '$$', 'Seco al tacto, ideal para piel grasa.'], ['EltaMD UV Clear SPF 46', '$$$', 'El que más recomiendan para piel con granitos o rojez.']],
  solFuerte: [['Neutrogena Ultra Sheer Dry-Touch SPF 55', '$', 'Resiste el sudor: para quien trabaja afuera. Vuelve a ponerlo cada 2 horas.'], ['La Roche-Posay Anthelios Melt-in Milk SPF 60', '$$', 'Protección alta y resistente al agua.']],
  bha: [['The Inkey List Beta Hydroxy Acid', '$', 'Ácido salicílico que limpia los poros por dentro.'], ["Paula's Choice 2% BHA Liquid Exfoliant", '$$$', 'El más famoso para puntos negros y filamentos de la nariz.']],
  niacinamida: [['The Ordinary Niacinamide 10% + Zinc 1%', '$', 'Controla la grasa, achica los poros y calma la rojez.'], ['The Inkey List Niacinamide', '$', 'Más suave, mejor si tu piel es sensible.']],
  retinoide: [['Differin Adapalene Gel 0.1%', '$', 'Retinoide sin receta: destapa los poros, quita granitos y bolitas, y mejora la textura. Empieza 2 noches por semana.']],
  benzoilo: [['PanOxyl Acne Foaming Wash 4%', '$', 'Peróxido de benzoilo para granitos con pus. Ojo: mancha las toallas de blanco.'], ['La Roche-Posay Effaclar Duo', '$$', 'Solo encima del granito, en la noche.']],
  azelaico: [['The Ordinary Azelaic Acid Suspension 10%', '$', 'Aclara manchas y calma la rojez.'], ["Paula's Choice 10% Azelaic Acid Booster", '$$$', 'Más suave y fácil de aplicar.']],
  arcilla: [["L'Oréal Pure-Clay Detox Mask", '$', 'Mascarilla de arcilla para la nariz y la frente: saca la grasa.'], ['Aztec Secret Indian Healing Clay', '$', 'Muy fuerte: mézclala con agua y déjala solo 10 minutos.']],
  ojos: [['The Ordinary Caffeine Solution 5% + EGCG', '$', 'Desinflama las bolsas en la mañana.'], ['CeraVe Eye Repair Cream', '$', 'Hidrata la zona de las ojeras sin irritar.']],
  labios: [['Aquaphor Lip Repair', '$', 'Para labios secos y partidos.']],
  afeitado: [['Cremo Original Shave Cream', '$', 'Crema de afeitar que protege bien la piel.'], ['Gillette SkinGuard Sensitive', '$', 'Rastrillo hecho para piel con bultitos.'], ['Philips Norelco OneBlade', '$$', 'Deja una sombra corta sin cortar debajo de la piel: casi no da encarnados.'], ['Nivea Men Sensitive Post Shave Balm', '$', 'Bálsamo después de afeitar, sin alcohol.']],
  barba: [['Honest Amish Beard Oil', '$', 'Aceite para barba: quita la picazón y la caspa.']],
};
const elegirProd = (lista, pres) => {
  if (!lista) return null;
  const orden = pres === 'barato' ? ['$', '$$', '$$$'] : pres === 'mejor' ? ['$$$', '$$', '$'] : ['$$', '$', '$$$'];
  for (const p of orden) { const x = lista.find((y) => y[1] === p); if (x) return { n: x[0], precio: x[1], d: x[2], otros: lista.filter((y) => y !== x).map((y) => y[0]) }; }
  return null;
};

// ---------- Problemas explicados ----------
const PROBLEMAS = {
  'nariz-bultos': { t: 'Puntos y bolitas de grasa en la nariz', que: 'Pueden ser tres cosas distintas: puntos negros (poros tapados que se oscurecen con el aire), filamentos sebáceos (los "gusanitos" grises o amarillos que salen al apretar: son normales, pero se notan más con mucha grasa) o milia (bolitas blancas y duras de piel atrapada).', porque: 'La nariz es donde más grasa produce la cara. Y cuando te rascas o te frotas (por ejemplo por alergia), la piel se irrita, se defiende produciendo más grasa y se engruesa: los poros se tapan más y se forman bolitas.', hacer: ['Limpia la nariz en la noche con un aceite o bálsamo limpiador (con la cara seca, masajea 1 minuto) y después con tu limpiador normal.', 'Usa un exfoliante con ácido salicílico (BHA) en la nariz 2 o 3 noches por semana: limpia el poro por dentro.', 'Después de 3 o 4 semanas, si sigues con bolitas, agrega un retinoide (Differin) 2 noches por semana, en noches distintas al BHA.', 'Mascarilla de arcilla en la nariz 1 vez por semana.', 'Hidratante ligera siempre: la piel reseca produce más grasa.'], no: ['No las aprietes ni las saques con las uñas: abres heridas, quedan marcas y vuelven más.', 'No uses tiras de nariz (pore strips) ni exfoliantes con granitos: irritan y agrandan el poro.', 'Las milia no salen apretando: si te molestan, un dermatólogo las saca con una aguja estéril en minutos.'], tarda: 'Se nota mejoría en 4 a 8 semanas usando el BHA constante.', medico: 'Si los bultos crecen, sangran, duelen o no mejoran en 3 meses, ve al dermatólogo: hay otras cosas que se parecen y necesitan otro tratamiento.' },
  'frotar': { t: 'Rascarte o frotarte la cara', que: 'Frotarte la nariz o la cara seguido (por picazón o costumbre) irrita la piel, la pone roja, la engruesa y tapa los poros.', porque: 'Cada vez que te rascas, la piel se daña un poco y produce más grasa para protegerse. Las uñas también llevan bacterias que causan granitos.', hacer: ['Cuando te pique, en vez de rascar, presiona suave con un pañuelo limpio o con algo frío (agua fría en un pañuelo) unos segundos.', 'Mantén las uñas cortas y lávate las manos seguido.', 'En la noche, una capa muy fina de un bálsamo reparador en la zona irritada.', 'Si la picazón es por alergia, habla con tu médico: tratar la alergia es lo que de verdad quita las ganas de rascarte.'], no: ['No uses productos con perfume o alcohol en la zona irritada.', 'No exfolies la piel que está roja o pelada: espera a que sane.'], tarda: 'La piel irritada sana en 1 a 2 semanas si dejas de frotarla.', medico: 'Si la picazón no se va, la piel se agrieta o sangra, consulta a tu médico.' },
  'granos': { t: 'Granitos', que: 'Poros tapados con grasa y bacterias que se inflaman.', porque: 'Más grasa, piel muerta que tapa el poro, sudor, tocarte la cara, el estrés y la almohada sucia.', hacer: ['Limpiador con ácido salicílico o peróxido de benzoilo una vez al día.', 'Retinoide (Differin) en la noche, empezando 2 noches por semana.', 'Tratamiento solo encima del granito en la noche.', 'Cambia la funda de la almohada cada semana.'], no: ['No los revientes: dejan marcas y manchas.', 'No uses pasta de dientes ni alcohol encima.'], tarda: 'Los retinoides tardan de 8 a 12 semanas en funcionar del todo. Las primeras 2 semanas puede empeorar un poco: es normal.', medico: 'Si tienes granos grandes que duelen debajo de la piel o dejan cicatriz, ve al dermatólogo: hay tratamientos con receta mucho más fuertes.' },
  'poros': { t: 'Poros grandes y brillo', que: 'Los poros se ven más grandes cuando están llenos de grasa.', porque: 'Es genético y se nota más con piel grasa, calor y sol.', hacer: ['Niacinamida en la mañana: controla la grasa y los poros se ven más pequeños.', 'BHA 2 o 3 noches por semana.', 'Protector solar todos los días: el sol agranda los poros con los años.'], no: ['No uses agua muy caliente ni productos con alcohol: la piel produce más grasa para compensar.'], tarda: '4 a 6 semanas.', medico: '' },
  'rojez': { t: 'Rojez', que: 'Zonas rojas que no se van, sobre todo en las mejillas y los lados de la nariz.', porque: 'Piel sensible, frotarse, el frío, el viento, el sol, el alcohol o la comida picante.', hacer: ['Productos sin perfume y una rutina sencilla.', 'Ácido azelaico o niacinamida para calmarla.', 'Protector solar mineral o para piel sensible todos los días.'], no: ['No exfolies fuerte ni uses muchos productos a la vez.'], tarda: '4 a 8 semanas.', medico: 'Si la rojez viene con granitos o venitas, o arde, puede ser rosácea: un dermatólogo te la trata.' },
  'manchas': { t: 'Manchas oscuras', que: 'Marcas que dejan los granitos viejos o el sol.', porque: 'La piel produce más color donde hubo inflamación o mucho sol.', hacer: ['Protector solar TODOS los días: sin esto ninguna crema quita las manchas.', 'Ácido azelaico o niacinamida para aclararlas.', 'El retinoide también ayuda a que la piel se renueve.'], no: ['No te revientes granitos: cada uno deja una mancha nueva.'], tarda: '2 a 3 meses.', medico: 'Si una mancha cambia de tamaño, color o forma, muéstrasela a un médico.' },
  'ojeras': { t: 'Ojeras y bolsas', que: 'Piel oscura o hinchada debajo de los ojos.', porque: 'Genética, dormir poco, alergias (que hinchan esa zona), sal y pantallas.', hacer: ['Duerme 7 u 8 horas.', 'En la mañana, un sérum con cafeína o una crema para ojos.', 'Agua fría o una cuchara fría unos segundos en las bolsas.'], no: ['No te frotes los ojos: oscurece la zona.'], tarda: 'Las bolsas mejoran en el día; las ojeras oscuras cambian poco con cremas.', medico: '' },
  'resequedad': { t: 'Piel seca o que se pela', que: 'La piel pierde agua y se siente tirante o áspera.', porque: 'Frío, calefacción, agua caliente, jabones fuertes.', hacer: ['Limpiador en crema, sin espuma.', 'Crema espesa con ceramidas en la noche.', 'Agua tibia, nunca caliente.'], no: ['No exfolies hasta que la piel deje de pelarse.'], tarda: '1 a 2 semanas.', medico: '' },
  'arrugas': { t: 'Líneas y textura', que: 'Líneas finas y piel menos lisa con los años y el sol.', porque: 'El sol es la causa número uno del envejecimiento de la piel.', hacer: ['Protector solar todos los días.', 'Retinoide en la noche: es lo que más ayuda, comprobado.', 'Hidratante cada día.'], no: [], tarda: '3 a 6 meses.', medico: '' },
  'encarnados': { t: 'Pelos encarnados', que: 'Bultitos rojos donde el pelo crece hacia adentro.', porque: 'Afeitar muy al ras o en contra del pelo, sobre todo con pelo rizado.', hacer: ['Mira la pestaña Afeitado: hay una guía paso a paso.', 'Exfoliante con BHA en la zona de la barba 2 veces por semana.', 'Máquina que deje sombra corta en vez de rastrillo.'], no: ['No los pellizques.'], tarda: '2 a 4 semanas.', medico: 'Si se infectan, duelen mucho o dejan marcas oscuras, ve al médico.' },
};
export function problemasDe(p, esc) {
  const out = [];
  const n = (p && p.nariz) || [];
  const sp = (esc && esc.problemas) || [];
  if (n.some((x) => ['puntos-negros', 'filamentos', 'milia', 'bultos'].includes(x)) || sp.some((x) => ['puntos-negros', 'filamentos', 'milia'].includes(x))) out.push('nariz-bultos');
  if ((p && (p.frotar === 'alergia' || p.frotar === 'habito')) || n.includes('roja') || sp.includes('irritacion-nariz')) out.push('frotar');
  if ((p && ['quistes', 'pus', 'pocos'].includes(p.granos)) || sp.includes('granos')) out.push('granos');
  if ((p && p.poros && p.poros !== 'no') || sp.includes('poros') || sp.includes('brillo')) out.push('poros');
  if ((p && (p.rojez === 'si' || p.sensible === 2)) || sp.includes('rojez')) out.push('rojez');
  if ((p && p.manchas && p.manchas !== 'no') || sp.includes('manchas')) out.push('manchas');
  if ((p && p.ojeras === 'si') || sp.includes('ojeras')) out.push('ojeras');
  if ((p && p.tipo === 'seca') || sp.includes('resequedad')) out.push('resequedad');
  if ((p && ['35', '45'].includes(p.edad)) || sp.includes('arrugas') || sp.includes('textura')) out.push('arrugas');
  if ((p && p.encarnados) || sp.includes('encarnados')) out.push('encarnados');
  return [...new Set(out)];
}

// ---------- La rutina según tu piel, tus problemas y el clima ----------
export function armarRutina(p, clima, esc) {
  const { sensible = 0, metodo = 'cuchilla', presupuesto = 'barato', tiempo = 'normal', sol = 'rato', granos = 'no' } = p || {};
  const tipo = (p && p.tipo) || (esc && esc.tipo) || 'normal';
  const probs = problemasDe(p, esc);
  const tiene = (k) => probs.includes(k);
  const sens = clima ? (clima.sens ?? clima.temp) : null;
  const frio = sens != null && sens < 5, calor = clima && clima.max >= 26;
  const conBarba = metodo === 'nada' || ((getPerfilMuneco() || {}).barba && !['ninguna', 'sombra'].includes(getPerfilMuneco().barba));
  const pr = (k) => elegirProd(PROD[k], presupuesto);
  const minimo = tiempo === 'minimo';
  const irritada = tiene('frotar');
  const limpia = tipo === 'seca' || sensible === 2 || irritada ? pr('limpiaCrema') : pr('limpiaGel');
  const limpiaNoche = !irritada && sensible < 2 && (tiene('nariz-bultos') || tiene('granos')) ? pr(granos === 'pus' || granos === 'quistes' ? 'benzoilo' : 'limpiaSA') : limpia;
  const hid = tipo === 'seca' || frio ? pr('hidEspesa') : pr('hidLigera');
  const solP = sol === 'mucho' ? pr('solFuerte') : sensible === 2 || tiene('rojez') ? elegirProd([PROD.sol[3], PROD.sol[0]], presupuesto) : pr('sol');
  const usarBHA = (tiene('nariz-bultos') || tiene('poros') || tiene('granos') || tiene('encarnados')) && sensible < 2;
  const usarRet = (tiene('nariz-bultos') || tiene('granos') || tiene('arrugas')) && !minimo;
  const usarNia = (tiene('poros') || tiene('rojez') || tiene('manchas') || tiene('nariz-bultos')) && !minimo;
  const usarAze = (tiene('manchas') || tiene('rojez')) && !minimo && !usarNia;
  const usarAceite = tiene('nariz-bultos') && !minimo;
  const paso = (k, t, prod, como, por, extra = {}) => ({ k, t, prod, p: prod ? prod.n : extra.p, como, por, ...extra });

  const manana = [
    paso('m-lavar', 'Lávate la cara', tipo === 'seca' && frio ? null : limpia, 'Con agua tibia, nunca caliente. Masajea 30 segundos con los dedos y seca con toques suaves, sin frotar la toalla.', 'Quita la grasa y el sudor de la noche.', tipo === 'seca' && frio ? { p: 'Solo agua tibia (tu piel seca no necesita jabón en la mañana)' } : {}),
    ...(metodo !== 'nada' ? [paso('m-afeitar', 'Aféitate (si toca hoy)', null, 'El mejor momento es después de bañarte: el pelo está suave.', 'Con la piel limpia y el pelo suave hay menos irritación.', { p: 'Mira la pestaña Afeitado', opcional: true })] : []),
    ...(usarNia ? [paso('m-nia', 'Sérum de niacinamida', pr('niacinamida'), '2 o 3 gotas en toda la cara, sobre todo en la nariz y la frente. Espera 1 minuto.', 'Controla la grasa, hace los poros más pequeños y calma la rojez.')] : []),
    ...(usarAze ? [paso('m-aze', 'Ácido azelaico', pr('azelaico'), 'Una capa fina en las manchas o zonas rojas.', 'Aclara manchas y calma la rojez.')] : []),
    ...(tiene('ojeras') && !minimo ? [paso('m-ojos', 'Debajo de los ojos', pr('ojos'), 'Una gota pequeña, con golpecitos del dedo anular, sin frotar.', 'Desinflama las bolsas.')] : []),
    ...(minimo && solP && solP.n.includes('Lotion SPF') ? [] : [paso('m-hidratar', 'Hidrata', hid, 'Una cantidad del tamaño de una moneda de 10 centavos. Ponla en cara y cuello con la piel todavía un poco húmeda.' + (tipo === 'mixta' ? ' Un poco más en las mejillas que en la nariz.' : ''), 'Piel hidratada = menos grasa, menos irritación y envejece más lento.')]),
    paso('m-sol', 'Protector solar', solP, 'Lo que cabe a lo largo de dos dedos, para cara, cuello y orejas. Es el último paso.' + (sol === 'mucho' ? ' Vuelve a ponerlo cada 2 horas si estás afuera.' : ''), 'Todos los días, también en invierno y nublado: el sol es lo que más mancha, arruga y agranda los poros.'),
    ...(frio ? [paso('m-labios', 'Bálsamo de labios', pr('labios'), 'Antes de salir y cuando los sientas secos.', 'Con frío los labios se parten.')] : []),
  ];
  const noche = [
    ...(usarAceite ? [paso('n-aceite', 'Primero: aceite limpiador en la nariz', pr('limpiaAceite'), 'Con la cara y las manos SECAS, masajea la nariz y la frente 1 minuto (verás que salen granitos de grasa). Luego moja los dedos, sigue masajeando hasta que se ponga blanco y enjuaga.', 'Disuelve la grasa de los poros y los filamentos sin apretar.')] : []),
    paso('n-lavar', usarAceite ? 'Después: tu limpiador' : 'Lávate la cara', limpiaNoche, 'Igual que en la mañana. Es la limpieza más importante del día.', 'Quita el sucio, el sudor y el protector solar del día.'),
    ...(usarBHA || usarRet ? [paso('n-trata', 'Tratamiento de la noche', usarBHA ? pr('bha') : pr('retinoide'), 'Mira abajo qué toca cada noche de la semana. Espera a que la cara esté bien seca y pon una capa fina' + (tiene('nariz-bultos') ? ', sobre todo en la nariz' : '') + '.', 'Es lo que de verdad limpia los poros y renueva la piel.', { calendario: true })] : []),
    ...(granos === 'pus' && !usarRet ? [paso('n-granos', 'Solo en los granitos', pr('benzoilo'), 'Una capa fina solo encima de cada granito.', 'Seca el grano y mata la bacteria.')] : []),
    paso('n-hidratar', 'Hidrata', tipo === 'grasa' ? pr('hidLigera') : pr('hidEspesa'), 'De noche la piel se repara: es el mejor momento para hidratar.' + (tipo === 'seca' || frio ? ' Un poco más de cantidad.' : ''), 'Te levantas con la piel más suave.'),
    ...(irritada ? [paso('n-reparar', 'Repara la nariz irritada', pr('reparar'), 'Una capa MUY fina solo en la zona roja o pelada, al final.', 'La protege mientras duermes para que sane.')] : []),
    ...(conBarba ? [paso('n-barba', 'Aceite para la barba', pr('barba'), '3 o 4 gotas en las manos, frótalas y pásalas por la barba hasta la piel. Peina.', 'Quita la picazón y la caspa de la barba.')] : []),
  ];
  // Calendario de tratamientos de la noche (L a D)
  const cal = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => {
    let x = 'descanso';
    if (usarBHA && usarRet) x = [0, 3].includes(i) ? 'bha' : [1, 5].includes(i) ? 'retinoide' : 'descanso';
    else if (usarBHA) x = [0, 2, 4].includes(i) ? 'bha' : 'descanso';
    else if (usarRet) x = [0, 2, 4].includes(i) ? 'retinoide' : 'descanso';
    return { d, x };
  });
  const semana = [
    ...(tiene('nariz-bultos') || tiene('poros') ? (tipo !== 'seca' && sensible < 2 ? [{ t: 'Mascarilla de arcilla (1 vez por semana)', prod: pr('arcilla'), d: 'En la nariz, la frente y la barbilla. Déjala 10 minutos (no más) y enjuaga con agua tibia. No el mismo día del tratamiento.' }] : []) : []),
    ...(conBarba ? [{ t: 'Lavar la barba', d: '2 o 3 veces por semana con un champú suave. Todos los días la secaría.' }] : []),
    { t: 'Toallas y funda de almohada', d: 'Cambia la funda de la almohada cada semana y usa una toalla solo para la cara: acumulan grasa y bacterias que tapan los poros.' },
  ];
  // Cómo empezar sin irritar la piel
  const empezar = [
    { s: 'Semana 1 y 2', t: 'Solo lo básico: limpiar, hidratar y protector solar. Tu piel se acostumbra.' },
    ...(usarAceite || usarNia ? [{ s: 'Semana 2', t: [usarAceite ? 'agrega el aceite limpiador en la noche' : null, usarNia ? 'agrega la niacinamida en la mañana' : null].filter(Boolean).join(' y ').replace(/^./, (c) => c.toUpperCase()) + '.' }] : []),
    ...(usarBHA ? [{ s: 'Semana 3', t: 'Agrega el ácido salicílico (BHA) 2 noches por semana. Si no te irrita, sube a 3.' }] : []),
    ...(usarRet ? [{ s: usarBHA ? 'Semana 5' : 'Semana 3', t: 'Agrega el Differin 2 noches por semana, en noches distintas al BHA. Del tamaño de un guisante para toda la cara. Es normal que pele un poco las primeras semanas.' }] : []),
    ...(irritada ? [{ s: 'Antes del tratamiento', t: 'Si tu nariz está roja, irritada o pelada por rascarte, primero deja que sane (1 o 2 semanas con el bálsamo reparador). Empieza el BHA cuando ya no esté roja.' }] : []),
    { s: 'Siempre', t: 'Si algo arde, pica o se pone rojo: deja ese producto unos días y vuelve más despacio.' },
  ];
  const clima_ = frio ? { t: 'Con este frío', l: ['El frío de afuera y la calefacción de adentro secan mucho la piel: crema más espesa en la noche.', 'Báñate con agua tibia, no caliente, y no más de 10 minutos.', 'Protege la cara del viento con una bufanda o cuello térmico.', 'Sí, también protector solar: con nieve el sol rebota y quema más.'] } : calor ? { t: 'Con este calor', l: ['Hidratante en gel, más ligera.', 'Protector solar resistente al sudor, cada 2 horas si estás afuera.', 'Lávate la cara después de sudar mucho.'] } : null;
  const compras = [...manana, ...noche].filter((x) => x.prod).map((x) => ({ ...x.prod, para: x.t }));
  if (usarBHA && usarRet && !compras.some((x) => x.n.includes('Differin'))) compras.push({ ...pr('retinoide'), para: 'Tratamiento de la noche' });
  semana.filter((x) => x.prod).forEach((x) => compras.push({ ...x.prod, para: x.t }));
  const unicas = compras.filter((x, i, l) => l.findIndex((y) => y.n === x.n) === i);
  return { tipo, probs, manana, noche, cal, semana, empezar, clima: clima_, conBarba, compras: unicas, usarBHA, usarRet };
}

// ---------- Pregunta del test (una o varias respuestas) ----------
function Pasito({ i, total }) {
  return <View style={{ flexDirection: 'row', gap: 4, marginTop: 10 }}>{Array.from({ length: total }).map((_, j) => <View key={j} style={{ flex: 1, height: 5, borderRadius: 3, backgroundColor: j <= i ? C.ink : C.line }} />)}</View>;
}
function Test({ onListo, inicial }) {
  const [i, setI] = useState(0);
  const [r, setR] = useState(inicial || {});
  const P = PREGUNTAS[i];
  const sig = (n) => { if (i < PREGUNTAS.length - 1) setTimeout(() => setI(i + 1), 220); else onListo(n); };
  const elegir = (v) => {
    Haptics.selectionAsync().catch(() => {});
    if (P.multi) {
      const act = Array.isArray(r[P.k]) ? r[P.k] : [];
      const n = v === 'nada' ? ['nada'] : act.includes(v) ? act.filter((x) => x !== v) : [...act.filter((x) => x !== 'nada'), v];
      setR({ ...r, [P.k]: n });
      return;
    }
    const n = { ...r, [P.k]: v }; setR(n); sig(n);
  };
  const on = (v) => (P.multi ? (r[P.k] || []).includes(v) : r[P.k] === v);
  return (
    <FadeIn style={[card, { padding: 16, marginTop: 12 }]}>
      <Text style={T.small}>Pregunta {i + 1} de {PREGUNTAS.length}</Text>
      <Pasito i={i} total={PREGUNTAS.length} />
      <FadeIn key={i}>
        <Text style={[T.h3, { marginTop: 14 }]}>{P.t}</Text>
        {P.ops.map(([v, t], j) => (
          <FadeIn key={String(v)} delay={j * 50}>
            <Press onPress={() => elegir(v)} style={{ marginTop: 8, padding: 13, borderRadius: 12, borderWidth: 1.5, borderColor: on(v) ? C.ink : C.line, backgroundColor: on(v) ? C.chip : C.card, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              {P.multi ? <View style={{ width: 20, height: 20, borderRadius: 5, borderWidth: 2, borderColor: on(v) ? C.ink : C.muted, backgroundColor: on(v) ? C.ink : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{on(v) ? <Text selectable={false} style={{ color: C.bg, fontSize: 12, fontWeight: '800' }}>✓</Text> : null}</View> : null}
              <Text style={{ color: C.ink, fontSize: 15, flex: 1 }}>{t}</Text>
            </Press>
          </FadeIn>
        ))}
        {P.multi ? <Button title="Siguiente" disabled={!(r[P.k] || []).length} onPress={() => sig(r)} style={{ marginTop: 12 }} /> : null}
      </FadeIn>
      {i > 0 ? <Press onPress={() => setI(i - 1)} style={{ marginTop: 12 }}><Text style={{ color: C.accent, fontWeight: '700' }}>← Pregunta anterior</Text></Press> : null}
    </FadeIn>
  );
}

// ---------- Mapa de la cara con las zonas del escaneo ----------
const NIVEL_COL = ['#4E9A6A', '#D9B23C', '#E0873A', '#C8453B'];
const NIVEL_TXT = ['Bien', 'Leve', 'Medio', 'Notable'];
function MapaCara({ zonas, sel, onSel, pulso }) {
  const q = geo('ovalada');
  const pos = { frente: [100, q.y0 + 18], nariz: [100, q.yN - 6], mejillas: [100 - q.g.cw * 0.3, q.yC + 18], barbilla: [100, q.yB - 12], ojos: [100 + q.g.cw * 0.2, q.yO + 10] };
  const size = Math.min(W - 80, 260);
  return (
    <View style={{ alignItems: 'center' }}>
      <View style={{ width: size, height: size * 1.2 }}>
        <Cara forma="ovalada" barba="ninguna" corte="crew" size={size} fondo={C.chip} />
        <Svg width={size} height={size * 1.2} viewBox="0 0 200 240" style={{ position: 'absolute', left: 0, top: 0 }}>
          {Object.entries(pos).map(([k, [x, y]]) => {
            const n = zonas[k] ? zonas[k].nivel : 0;
            return (
              <G key={k}>
                {n > 0 ? <Circle cx={x} cy={y} r={11 + pulso * 5} fill={NIVEL_COL[n]} opacity={0.25 * (1 - pulso) + 0.1} /> : null}
                <Circle cx={x} cy={y} r={sel === k ? 9 : 7} fill={NIVEL_COL[n]} stroke="#fff" strokeWidth={2} onPress={() => onSel(k)} />
              </G>
            );
          })}
        </Svg>
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', marginTop: 6 }}>
        {Object.keys(pos).map((k) => <Chip key={k} label={k.charAt(0).toUpperCase() + k.slice(1)} active={sel === k} onPress={() => onSel(k)} />)}
      </View>
    </View>
  );
}

// ---------- Casilla animada ----------
function Paso({ x, on, onPress, n }) {
  const a = useRef(new Animated.Value(on ? 1 : 0)).current;
  const [abierto, setAbierto] = useState(false);
  useEffect(() => { Animated.spring(a, { toValue: on ? 1 : 0, friction: 5, useNativeDriver: true }).start(); }, [on]);
  return (
    <View style={{ paddingVertical: 10, borderBottomWidth: 1, borderColor: C.line }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Press onPress={onPress} style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: on ? C.good : C.muted, alignItems: 'center', justifyContent: 'center' }}>
          <Animated.View style={{ position: 'absolute', width: 30, height: 30, borderRadius: 15, backgroundColor: C.good, transform: [{ scale: a }], opacity: a }} />
          <Text selectable={false} style={{ color: on ? '#fff' : C.muted, fontWeight: '800', fontSize: 13 }}>{on ? '✓' : n}</Text>
        </Press>
        <Press onPress={() => setAbierto(!abierto)} style={{ flex: 1 }}>
          <Text style={{ color: C.ink, fontWeight: '700', fontSize: 15, textDecorationLine: on ? 'line-through' : 'none', opacity: on ? 0.55 : 1 }}>{x.t}{x.opcional ? ' (si toca)' : ''}</Text>
          <Text style={{ fontSize: 13, color: C.accent, fontWeight: '600' }}>{x.p}</Text>
        </Press>
        <Press onPress={() => setAbierto(!abierto)}><Text selectable={false} style={{ color: C.muted, fontSize: 14 }}>{abierto ? '▲' : '▼'}</Text></Press>
      </View>
      {abierto ? (
        <FadeIn style={{ marginLeft: 42, marginTop: 6 }}>
          {x.prod ? <Text style={T.small}>{x.prod.d} ({x.prod.precio}){x.prod.otros.length ? ` · También sirve: ${x.prod.otros.join(', ')}.` : ''}</Text> : null}
          <Text style={[T.body, { marginTop: 4 }]}><Text style={{ fontWeight: '700' }}>Cómo: </Text>{x.como}</Text>
          <Text style={[T.small, { marginTop: 4 }]}><Text style={{ fontWeight: '700' }}>Por qué: </Text>{x.por}</Text>
        </FadeIn>
      ) : null}
    </View>
  );
}
function TarjetaProblema({ k, i }) {
  const P = PROBLEMAS[k];
  const [ab, setAb] = useState(i === 0);
  if (!P) return null;
  return (
    <FadeIn delay={i * 70} style={[card, { padding: 14, marginTop: 10 }]}>
      <Press onPress={() => setAb(!ab)} style={{ flexDirection: 'row', alignItems: 'center' }}>
        <Text style={[T.h3, { flex: 1 }]}>{P.t}</Text>
        <Text selectable={false} style={{ color: C.muted }}>{ab ? '▲' : '▼'}</Text>
      </Press>
      {ab ? (
        <FadeIn>
          <Text style={[T.body, { marginTop: 6 }]}><Text style={{ fontWeight: '700' }}>Qué es: </Text>{P.que}</Text>
          <Text style={[T.body, { marginTop: 6 }]}><Text style={{ fontWeight: '700' }}>Por qué pasa: </Text>{P.porque}</Text>
          <Text style={[T.label, { marginTop: 10, color: C.good }]}>Qué hacer</Text>
          {P.hacer.map((t, j) => <Text key={j} style={[T.body, { marginTop: 4 }]}>{j + 1}.  {t}</Text>)}
          {P.no.length ? <><Text style={[T.label, { marginTop: 10, color: C.bad }]}>No hagas esto</Text>{P.no.map((t, j) => <Text key={j} style={[T.body, { marginTop: 4 }]}>×  {t}</Text>)}</> : null}
          <Text style={[T.small, { marginTop: 10 }]}><Text style={{ fontWeight: '700' }}>Cuánto tarda: </Text>{P.tarda}</Text>
          {P.medico ? <Text style={[T.small, { marginTop: 6 }]}><Text style={{ fontWeight: '700' }}>Cuándo ir al médico: </Text>{P.medico}</Text> : null}
        </FadeIn>
      ) : null}
    </FadeIn>
  );
}
function Semana({ hecho, total }) {
  const dias = [];
  const d = new Date();
  for (let i = 6; i >= 0; i--) { const x = new Date(d); x.setDate(d.getDate() - i); dias.push(x); }
  const L = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
      {dias.map((x, i) => {
        const h = hecho[hoyStr(x)] || {};
        const n = Object.values(h).filter(Boolean).length;
        const p = Math.min(1, n / Math.max(1, total));
        return (
          <FadeIn key={i} delay={i * 50} style={{ alignItems: 'center', width: 36 }}>
            <View style={{ width: 30, height: 30, borderRadius: 15, borderWidth: 2, borderColor: i === 6 ? C.ink : C.line, overflow: 'hidden', justifyContent: 'flex-end' }}>
              <View style={{ height: `${p * 100}%`, backgroundColor: p >= 1 ? C.good : C.accent, opacity: p ? 1 : 0 }} />
            </View>
            <Text style={{ fontSize: 11, color: i === 6 ? C.ink : C.muted, fontWeight: i === 6 ? '800' : '400', marginTop: 3 }}>{L[x.getDay()]}</Text>
          </FadeIn>
        );
      })}
    </View>
  );
}
function usePulso() {
  const a = useRef(new Animated.Value(0)).current;
  const [v, setV] = useState(0);
  useEffect(() => {
    const id = a.addListener(({ value }) => setV(value));
    const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: false }), Animated.timing(a, { toValue: 0, duration: 650, easing: Easing.inOut(Easing.quad), useNativeDriver: false })]));
    l.start(); return () => { l.stop(); a.removeListener(id); };
  }, []);
  return v;
}


// ---------- Guía de afeitado ----------
const AFEITAR = {
  cuchilla: { t: 'Con cuchilla (rastrillo)', pasos: [
    ['Prepara la piel', 'Aféitate al salir de la ducha, o pon una toalla con agua tibia en la cara 2 minutos. El pelo mojado y tibio se corta más fácil.'],
    ['Espuma o gel', 'Ponlo y déjalo 1 minuto antes de empezar. Con brocha, en círculos, el pelo se levanta mejor.'],
    ['A favor del pelo', 'La primera pasada siempre en la dirección en que crece el pelo (mira el dibujo). En contra corta más al ras, pero es lo que más irrita y causa pelos encarnados.'],
    ['Pasadas cortas', 'Sin presionar: deja que la cuchilla haga el trabajo. Enjuaga la cuchilla cada 2 o 3 pasadas.'],
    ['No repases', 'No pases muchas veces por el mismo lugar. Si quieres más al ras, vuelve a poner espuma y pasa de lado, nunca en seco.'],
    ['Agua fría', 'Enjuaga con agua fría y seca con toques, sin frotar.'],
    ['Bálsamo', 'Bálsamo para después de afeitar sin alcohol (las lociones con alcohol arden y resecan). Si tiene aloe, mejor.'],
  ] },
  electrica: { t: 'Con afeitadora eléctrica', pasos: [
    ['Piel seca', 'La mayoría funciona mejor con la piel seca (si la tuya dice "wet & dry", también con gel).'],
    ['Estira la piel', 'Con la otra mano estira un poco la piel para que el pelo quede parado.'],
    ['El movimiento correcto', 'Rotativa: círculos pequeños. De láminas: movimientos rectos, en contra del pelo, sin presionar.'],
    ['Limpia la máquina', 'Sacúdela después de cada uso y lávala o cepíllala cada semana.'],
    ['Cambia las cuchillas', 'Las láminas y cuchillas cada 12 a 18 meses: gastadas jalan el pelo e irritan.'],
  ] },
  trimmer: { t: 'Con máquina de recortar', pasos: [
    ['Elige el peine', 'Para una sombra: peine de 0.5 a 3 mm. Es la mejor opción si te salen pelos encarnados, porque no corta debajo de la piel.'],
    ['En contra del pelo', 'Con peine, pasa en contra de la dirección del pelo para que quede parejo.'],
    ['Las líneas', 'Sin peine, marca la línea de las mejillas y la del cuello (mira el dibujo).'],
    ['Limpia y aceita', 'Quita los pelos con el cepillito y pon una gota de aceite en las cuchillas cada pocas semanas.'],
  ] },
  nada: { t: 'Para tu barba completa', pasos: [
    ['Lávala', '2 o 3 veces por semana con champú suave, y siempre enjuágala bien.'],
    ['Aceite o bálsamo', 'Todos los días: quita la picazón y la caspa de la barba.'],
    ['Peina', 'Con peine o cepillo hacia abajo: entrena el pelo y la deja ordenada.'],
    ['Las líneas', 'Cada semana marca la línea del cuello y la de las mejillas: es lo que hace que una barba se vea cuidada (mira el dibujo).'],
    ['Recorte de forma', 'Cada 2 a 4 semanas, para que no pierda la forma.'],
  ] },
};


// ---------- 📈 Progreso de la piel ----------
const puntaje = (e) => Math.round(100 - (Object.values(e.zonas || {}).reduce((s, z) => s + (z.nivel || 0), 0) / 15) * 100);
function BarraEsc({ v, i, total, fecha, ultimo }) {
  const a = useRef(new Animated.Value(0)).current;
  useEffect(() => { Animated.timing(a, { toValue: v / 100, duration: 700, delay: i * 90, easing: Easing.out(Easing.cubic), useNativeDriver: false }).start(); }, [v]);
  const col = v >= 80 ? C.good : v >= 60 ? C.accent : C.bad;
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
      <Text style={{ fontSize: 10, color: ultimo ? C.ink : C.muted, fontWeight: ultimo ? '800' : '400' }}>{v}</Text>
      <Animated.View style={{ width: Math.min(26, (W - 100) / Math.max(total, 1) - 6), borderRadius: 6, backgroundColor: col, opacity: ultimo ? 1 : 0.7, height: a.interpolate({ inputRange: [0, 1], outputRange: [2, 110] }) }} />
      <Text style={{ fontSize: 9, color: C.muted, marginTop: 3 }}>{new Date(fecha).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</Text>
    </View>
  );
}
// Antes y después: desliza para comparar
function Comparar({ antes, despues }) {
  const ancho = W - 68, alto = ancho * 1.15;
  const [x, setX] = useState(ancho / 2);
  const inicio = useRef(ancho / 2);
  const pan = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: () => { inicio.current = xRef.current; },
    onPanResponderMove: (_, g) => setX(Math.max(10, Math.min(ancho - 10, inicio.current + g.dx))),
    onPanResponderTerminationRequest: () => false,
  }), []);
  const xRef = useRef(x); xRef.current = x;
  return (
    <View style={{ width: ancho, height: alto, borderRadius: 14, overflow: 'hidden', alignSelf: 'center', marginTop: 10, backgroundColor: '#000' }} {...pan.panHandlers}>
      <Image source={{ uri: despues.uri }} style={{ width: ancho, height: alto, position: 'absolute' }} resizeMode="cover" />
      <View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: x, overflow: 'hidden' }}>
        <Image source={{ uri: antes.uri }} style={{ width: ancho, height: alto }} resizeMode="cover" />
      </View>
      <View style={{ position: 'absolute', left: x - 1.5, top: 0, bottom: 0, width: 3, backgroundColor: '#fff' }} />
      <View style={{ position: 'absolute', left: x - 20, top: alto / 2 - 20, width: 40, height: 40, borderRadius: 20, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ fontWeight: '800', color: '#111' }}>‹ ›</Text></View>
      <View style={{ position: 'absolute', left: 8, top: 8, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Antes · {new Date(antes.fecha).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</Text></View>
      <View style={{ position: 'absolute', right: 8, top: 8, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 }}><Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Ahora · {new Date(despues.fecha).toLocaleDateString('es', { day: 'numeric', month: 'short' })}</Text></View>
    </View>
  );
}
function ProgresoPiel({ hist, onBorrar }) {
  if (!hist.length) return null;
  const l = [...hist].sort((a, b) => a.fecha - b.fecha).slice(-8);
  const pri = l[0], ult = l[l.length - 1];
  const dif = puntaje(ult) - puntaje(pri);
  const conFoto = l.filter((e) => e.uri);
  const ZN = { frente: 'Frente', nariz: 'Nariz', mejillas: 'Mejillas', barbilla: 'Barbilla', ojos: 'Ojos' };
  return (
    <View style={[card, { padding: 14, marginTop: 10 }]}>
      <Text style={T.h3}>Tu progreso</Text>
      {l.length < 2 ? <Text style={[T.small, { marginTop: 4 }]}>Escanea tu cara otra vez en 3 o 4 semanas para ver cómo mejora.</Text> : (
        <>
          <Text style={[T.body, { marginTop: 4, color: dif > 0 ? C.good : dif < 0 ? C.bad : C.ink, fontWeight: '700' }]}>{dif > 0 ? `Tu piel mejoró ${dif} puntos desde el primer escaneo.` : dif < 0 ? `Tu piel bajó ${-dif} puntos. Revisa si estás siguiendo la rutina o si algo te irrita.` : 'Tu piel está igual que en el primer escaneo.'}</Text>
          <View style={{ flexDirection: 'row', height: 150, marginTop: 10, alignItems: 'flex-end' }}>
            {l.map((e, i) => <BarraEsc key={e.fecha} v={puntaje(e)} i={i} total={l.length} fecha={e.fecha} ultimo={i === l.length - 1} />)}
          </View>
          <Text style={[T.small, { marginTop: 4 }]}>Puntaje de 0 a 100: más alto es mejor.</Text>
          <Text style={[T.label, { marginTop: 12 }]}>Por zona: primero → ahora</Text>
          {Object.keys(ZN).map((z) => {
            const a = pri.zonas[z] ? pri.zonas[z].nivel : 0, b = ult.zonas[z] ? ult.zonas[z].nivel : 0;
            return (
              <View key={z} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
                <Text style={[T.body, { width: 80 }]}>{ZN[z]}</Text>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: NIVEL_COL[a] }} />
                <Text style={{ color: C.muted, marginHorizontal: 6 }}>→</Text>
                <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: NIVEL_COL[b] }} />
                <Text style={[T.small, { marginLeft: 8, color: b < a ? C.good : b > a ? C.bad : C.muted }]}>{b < a ? 'Mejoró' : b > a ? 'Empeoró' : 'Igual'}</Text>
              </View>
            );
          })}
        </>
      )}
      {conFoto.length >= 2 ? (
        <>
          <Text style={[T.label, { marginTop: 14 }]}>Antes y después</Text>
          <Text style={T.small}>Desliza la barra blanca para comparar.</Text>
          <Comparar antes={conFoto[0]} despues={conFoto[conFoto.length - 1]} />
        </>
      ) : null}
      {onBorrar ? <Press onPress={onBorrar} style={{ marginTop: 12 }}><Text style={{ color: C.muted, fontSize: 12 }}>Borrar mi historial de escaneos y fotos</Text></Press> : null}
    </View>
  );
}

// ---------- Pantalla principal ----------
export function RutinaPiel({ visible, onClose, inicial }) {
  const [p, setP] = useState(inicial || null);
  const [esc, setEsc] = useState(null);
  const [paso, setPaso] = useState(inicial ? 'listo' : 'cargando'); // test | escanear | analizando | listo
  const [uri, setUri] = useState(null);
  const [errEsc, setErrEsc] = useState('');
  const [zona, setZona] = useState('nariz');
  const [clima, setClima] = useState(null);
  const [hecho, setHecho] = useState({});
  const [tengo, setTengo] = useState({});
  const [cuchilla, setCuchilla] = useState({ usos: 0 });
  const [avisos, setAvisos] = useState({ m: null, n: null });
  const [msg, setMsg] = useState('');
  const [tab, setTab] = useState((inicial && inicial._tab) || 'plan');
  const [hist, setHist] = useState([]);
  const [guardarFotoEsc, setGuardarFotoEsc] = useState(true);
  const pulso = usePulso();
  const hoy = hoyStr();
  useEffect(() => {
    if (!visible) return;
    setMsg(''); setErrEsc('');
    (async () => {
      const x = await leer(K_PERFIL, null);
      const e = await leer(K_ESCANEO, null);
      setEsc(e);
      // El test viejo no tenía estas preguntas: lo hacemos otra vez
      if (x && x.presupuesto) { setP(x); setPaso('listo'); } else { setP(x); setPaso('test'); }
    })();
    leer('clima:ultimo', null).then((c) => setClima(c && Date.now() - (c.fecha || 0) < 18 * 3600000 ? c : null)).catch(() => {});
    leer(K_HECHO, {}).then(setHecho);
    leer(K_TENGO, {}).then(setTengo);
    leer(K_HIST, []).then(setHist);
    leer(K_CUCHILLA, { usos: 0 }).then(setCuchilla);
    leer(K_AVISOS, { m: null, n: null }).then(setAvisos);
  }, [visible]);
  const R = useMemo(() => (p ? armarRutina(p, clima, esc) : null), [p, clima, esc]);
  const escanear = async (desde) => {
    setErrEsc('');
    if (!(await leerClave())) { setErrEsc('Para escanear tu cara, conecta la IA en la pestaña IA.'); return; }
    const u = await tomarFoto(desde);
    if (!u) return;
    setUri(u); setPaso('analizando');
    try {
      const img = await achicar(u, 1100, true);
      const e = await analizarPiel(img.base64);
      setEsc(e); guardar(K_ESCANEO, e).catch(() => {});
      let fotoUri = null;
      if (guardarFotoEsc) { try { fotoUri = await guardarFoto(u, 'piel-' + Date.now().toString(36)); } catch (er) {} }
      const h = [...(await leer(K_HIST, [])), { fecha: e.fecha, zonas: e.zonas, problemas: e.problemas, tipo: e.tipo, uri: fotoUri }].slice(-24);
      setHist(h); guardar(K_HIST, h).catch(() => {});
      const peor = Object.entries(e.zonas).sort((a, b) => b[1].nivel - a[1].nivel)[0];
      if (peor) setZona(peor[0]);
      setPaso('listo'); setTab('plan');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (er) { setErrEsc('No pude analizar la foto. Tómala más de cerca, de frente y con luz de ventana.'); setPaso('escanear'); }
  };
  const hoyH = hecho[hoy] || {};
  const pasos = R ? [...R.manana.filter((x) => !x.opcional), ...R.noche] : [];
  const listos = pasos.filter((x) => hoyH[x.k]).length;
  const marcar = (k) => {
    const n = { ...hecho, [hoy]: { ...hoyH, [k]: !hoyH[k] } };
    const ks = Object.keys(n).sort().slice(-30); const m = {}; ks.forEach((x) => { m[x] = n[x]; });
    setHecho(m); guardar(K_HECHO, m).catch(() => {});
    const total = pasos.filter((x) => m[hoy][x.k]).length;
    if (!hoyH[k] && total === pasos.length) Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    else Haptics.selectionAsync().catch(() => {});
  };
  const afeite = () => { const n = { usos: (cuchilla.usos || 0) + 1, desde: cuchilla.desde || Date.now() }; setCuchilla(n); guardar(K_CUCHILLA, n).catch(() => {}); Haptics.selectionAsync().catch(() => {}); if (!hoyH['m-afeitar']) marcar('m-afeitar'); };
  const nueva = () => { const n = { usos: 0, desde: Date.now() }; setCuchilla(n); guardar(K_CUCHILLA, n).catch(() => {}); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); };
  const programar = async (cual, h) => {
    const n = { ...avisos, [cual]: h }; setAvisos(n); guardar(K_AVISOS, n).catch(() => {});
    const id = 'piel-' + cual;
    try {
      await Notifications.cancelScheduledNotificationAsync(id).catch(() => {});
      if (h == null) { setMsg(cual === 'm' ? 'Aviso de la mañana apagado.' : 'Aviso de la noche apagado.'); return; }
      let perm = await Notifications.getPermissionsAsync();
      if (!perm.granted) perm = await Notifications.requestPermissionsAsync();
      if (!perm.granted) { setMsg('Necesito permiso para mandarte avisos.'); return; }
      await Notifications.scheduleNotificationAsync({
        identifier: id,
        content: { title: cual === 'm' ? 'Tu rutina de la mañana' : 'Tu rutina de la noche', body: cual === 'm' ? 'Lavar, hidratar y protector solar. Son 2 minutos.' : 'Lávate la cara, tu tratamiento de hoy e hidrata antes de dormir.', data: { ir: 'armario' } },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, hour: Math.floor(h), minute: h % 1 ? 30 : 0, channelId: 'manana' },
      });
      setMsg(`Listo: te aviso todos los días a las ${hTxt(h)}.`);
    } catch (e) { setMsg('No pude programar el aviso.'); }
  };
  const met = (p && p.metodo) || 'cuchilla';
  const A = AFEITAR[met];
  const usosMax = 6;
  const diaSem = (new Date().getDay() + 6) % 7;
  const tratHoy = R && R.cal[diaSem].x;
  const TRAT = { bha: 'Ácido salicílico (BHA)', retinoide: 'Differin (retinoide)', descanso: 'Descanso: solo hidratante' };
  const totalPrecio = R ? R.compras.filter((x) => !tengo[x.n]).length : 0;

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Piel y afeitado</Text></FadeIn>

        {paso === 'test' ? (
          <>
            <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>{PREGUNTAS.length} preguntas para conocer bien tu piel: tipo, nariz, granitos, rojez, manchas, sol y presupuesto. Después puedes escanear tu cara con la cámara.</Text></FadeIn>
            <Test inicial={p} onListo={(n) => { setP(n); guardar(K_PERFIL, n).catch(() => {}); setPaso('escanear'); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }} />
          </>
        ) : null}

        {paso === 'escanear' ? (
          <FadeIn style={[card, { padding: 16, marginTop: 12 }]}>
            <Text style={T.h2}>Escanea tu cara</Text>
            <Text style={[T.body, { marginTop: 6 }]}>La IA revisa tu piel zona por zona (frente, nariz, mejillas, barbilla y ojos) y ajusta tu plan con lo que ve.</Text>
            {['Sin gorra, con la cara limpia y sin cremas.', 'Con luz de ventana de frente, sin flash ni filtros.', 'Bien de cerca: que la cara llene casi toda la foto.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 6 }]}>{i + 1}.  {t}</Text>)}
            <Button title="Escanear con la cámara de enfrente" onPress={() => escanear('selfie')} style={{ marginTop: 14 }} />
            <Button title="Elegir una foto" kind="light" onPress={() => escanear('galeria')} style={{ marginTop: 8 }} />
            <Button title="Ahora no, ver mi plan" kind="light" onPress={() => setPaso('listo')} style={{ marginTop: 8 }} />
            {errEsc ? <Text style={[T.body, { color: C.bad, marginTop: 10 }]}>{errEsc}</Text> : null}
            <Press onPress={() => setGuardarFotoEsc(!guardarFotoEsc)} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}>
              <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: guardarFotoEsc ? C.good : C.muted, backgroundColor: guardarFotoEsc ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{guardarFotoEsc ? <Text selectable={false} style={{ color: '#fff', fontSize: 12, fontWeight: '800' }}>✓</Text> : null}</View>
              <Text style={[T.small, { flex: 1 }]}>Guardar la foto en mi teléfono para comparar el antes y el después. Solo se guarda aquí, en tu teléfono.</Text>
            </Press>
          </FadeIn>
        ) : null}

        {paso === 'analizando' && uri ? (
          <View style={{ alignItems: 'center' }}>
            <EscaneoFoto uri={uri} />
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.body}>Revisando tu piel zona por zona…</Text></View>
          </View>
        ) : null}

        {paso === 'listo' && R ? (
          <>
            <FadeIn delay={60} style={[card, { padding: 16, marginTop: 12 }]}>
              <Text style={T.small}>Tu piel es</Text>
              <Text style={{ fontSize: 28, fontWeight: '800', color: C.ink }}>{PIEL[R.tipo].n}{p && p.sensible === 2 ? ' y sensible' : ''}</Text>
              <Text style={[T.body, { marginTop: 4 }]}>{PIEL[R.tipo].d}</Text>
              <View style={{ flexDirection: 'row', gap: 16, marginTop: 8 }}>
                <Press onPress={() => setPaso('test')}><Text style={{ color: C.accent, fontWeight: '700' }}>Repetir el test</Text></Press>
                <Press onPress={() => setPaso('escanear')}><Text style={{ color: C.accent, fontWeight: '700' }}>{esc ? 'Escanear otra vez' : 'Escanear mi cara'}</Text></Press>
              </View>
            </FadeIn>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12 }}>
              {[['plan', 'Mi plan'], ['rutina', 'Rutina de hoy'], ['productos', `Productos (${R.compras.length})`], ['afeitado', R.conBarba && met === 'nada' ? 'Mi barba' : 'Afeitado'], ['avisos', 'Avisos']].map(([k, n]) => <Chip key={k} label={n} active={tab === k} onPress={() => { Haptics.selectionAsync().catch(() => {}); setTab(k); }} />)}
            </ScrollView>

            {tab === 'plan' ? (
              <FadeIn key="plan">
                {esc ? (
                  <View style={[card, { padding: 14, marginTop: 10 }]}>
                    <Text style={T.h3}>Lo que vio el escaneo</Text>
                    {esc.calidad === 'mala' ? <Text style={[T.small, { color: C.bad }]}>La foto no estaba muy clara: el resultado puede no ser exacto.</Text> : null}
                    <MapaCara zonas={esc.zonas} sel={zona} onSel={(z) => { Haptics.selectionAsync().catch(() => {}); setZona(z); }} pulso={pulso} />
                    <FadeIn key={zona} style={{ marginTop: 8, padding: 12, borderRadius: 12, backgroundColor: C.bg }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: NIVEL_COL[esc.zonas[zona].nivel] }} />
                        <Text style={{ color: C.ink, fontWeight: '800', textTransform: 'capitalize' }}>{zona}: {NIVEL_TXT[esc.zonas[zona].nivel]}</Text>
                      </View>
                      <Text style={[T.body, { marginTop: 4 }]}>{esc.zonas[zona].ve || 'Se ve bien.'}</Text>
                    </FadeIn>
                    {esc.nota ? <Text style={[T.body, { marginTop: 8 }]}>{esc.nota}</Text> : null}
                    <Text style={[T.small, { marginTop: 6 }]}>Escaneado el {new Date(esc.fecha).toLocaleDateString('es', { day: 'numeric', month: 'long' })}. Escanea cada mes para ver cómo mejora.</Text>
                  </View>
                ) : (
                  <Press onPress={() => setPaso('escanear')} style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
                    <Text style={T.h3}>Escanea tu cara</Text>
                    <Text style={T.small}>Para que el plan sea todavía más exacto, la IA revisa tu piel zona por zona. Toca aquí.</Text>
                  </Press>
                )}
                <ProgresoPiel hist={hist} onBorrar={() => { setHist([]); guardar(K_HIST, []).catch(() => {}); }} />
                {R.probs.length ? <Text style={[T.h2, { marginTop: 18 }]}>Lo que vamos a mejorar</Text> : null}
                {R.probs.map((k, i) => <TarjetaProblema key={k} k={k} i={i} />)}
                <Text style={[T.h2, { marginTop: 18 }]}>Cómo empezar</Text>
                <Text style={T.small}>Poco a poco, para que tu piel no se irrite.</Text>
                <View style={[card, { padding: 14, marginTop: 8 }]}>
                  {R.empezar.map((x, i) => (
                    <FadeIn key={i} delay={i * 80} style={{ flexDirection: 'row', gap: 12, marginTop: i ? 12 : 0 }}>
                      <View style={{ alignItems: 'center' }}>
                        <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.accent, marginTop: 3 }} />
                        {i < R.empezar.length - 1 ? <View style={{ width: 2, flex: 1, backgroundColor: C.line, marginTop: 2 }} /> : null}
                      </View>
                      <View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: '800' }}>{x.s}</Text><Text style={T.body}>{x.t}</Text></View>
                    </FadeIn>
                  ))}
                </View>
                {R.usarBHA || R.usarRet ? (
                  <View style={[card, { padding: 14, marginTop: 10 }]}>
                    <Text style={T.h3}>Tu tratamiento de cada noche</Text>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
                      {R.cal.map((c, i) => (
                        <FadeIn key={i} delay={i * 50} style={{ alignItems: 'center', width: (W - 80) / 7 }}>
                          <Text style={{ fontSize: 12, fontWeight: i === diaSem ? '800' : '500', color: i === diaSem ? C.ink : C.muted }}>{c.d}</Text>
                          <View style={{ width: 34, height: 34, borderRadius: 17, marginTop: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: c.x === 'bha' ? '#3E7CB1' : c.x === 'retinoide' ? '#8E5BA8' : C.chip, borderWidth: i === diaSem ? 2.5 : 0, borderColor: C.ink }}>
                            <Text selectable={false} style={{ color: c.x === 'descanso' ? C.muted : '#fff', fontWeight: '800', fontSize: 11 }}>{c.x === 'bha' ? 'BHA' : c.x === 'retinoide' ? 'RET' : '—'}</Text>
                          </View>
                        </FadeIn>
                      ))}
                    </View>
                    <Text style={[T.body, { marginTop: 10 }]}>Hoy toca: <Text style={{ fontWeight: '800' }}>{TRAT[tratHoy]}</Text>.</Text>
                    <Text style={T.small}>Nunca uses el BHA y el Differin la misma noche. Los días de descanso solo limpias e hidratas.</Text>
                  </View>
                ) : null}
                {R.clima ? (
                  <View style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
                    <Text style={T.h3}>{R.clima.t}</Text>
                    {R.clima.l.map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                  </View>
                ) : null}
              </FadeIn>
            ) : null}

            {tab === 'rutina' ? (
              <FadeIn key="r">
                <View style={[card, { padding: 14, marginTop: 10 }]}>
                  <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
                    <Text style={[T.h3, { flex: 1 }]}>Esta semana</Text>
                    <Text style={{ color: listos === pasos.length ? C.good : C.ink, fontWeight: '800' }}>Hoy: {listos} de {pasos.length}</Text>
                  </View>
                  <Semana hecho={hecho} total={pasos.length} />
                </View>
                <FadeIn delay={120} style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 10 }]}>
                  <Text style={T.h3}>En la mañana</Text>
                  <Text style={T.small}>Toca el nombre para ver el producto, cómo y por qué.</Text>
                  {R.manana.map((x, i) => <Paso key={x.k} x={x} n={i + 1} on={!!hoyH[x.k]} onPress={() => (x.k === 'm-afeitar' && met === 'cuchilla' && !hoyH[x.k] ? afeite() : marcar(x.k))} />)}
                </FadeIn>
                <FadeIn delay={160} style={[card, { paddingHorizontal: 14, paddingTop: 12, paddingBottom: 4, marginTop: 10 }]}>
                  <Text style={T.h3}>En la noche</Text>
                  {R.noche.map((x, i) => <Paso key={x.k} x={x.calendario ? { ...x, t: x.t + ': ' + TRAT[tratHoy].split(':')[0].toLowerCase(), p: tratHoy === 'descanso' ? 'Hoy no toca: descansa' : tratHoy === 'retinoide' ? 'Differin Adapalene Gel 0.1%' : x.p } : x} n={i + 1} on={!!hoyH[x.k]} onPress={() => marcar(x.k)} />)}
                </FadeIn>
                <FadeIn delay={200} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>Cada semana</Text>
                  {R.semana.map((x, i) => <View key={i} style={{ marginTop: 8 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{x.t}</Text>{x.prod ? <Text style={{ fontSize: 13, color: C.accent, fontWeight: '600' }}>{x.prod.n}</Text> : null}<Text style={T.small}>{x.d}</Text></View>)}
                </FadeIn>
              </FadeIn>
            ) : null}

            {tab === 'productos' ? (
              <FadeIn key="p">
                <View style={[card, { padding: 14, marginTop: 10, backgroundColor: C.tip, borderColor: C.tipLine }]}>
                  <Text style={T.body}>Marcas que se consiguen en CVS, Walgreens, Target, Walmart o Amazon. {totalPrecio ? `Te faltan ${totalPrecio}.` : 'Ya tienes todo.'} Marca lo que ya tienes.</Text>
                  <Text style={[T.small, { marginTop: 4 }]}>$ menos de $15 · $$ de $15 a $30 · $$$ más de $30 (aproximado).</Text>
                </View>
                {R.compras.map((x, i) => (
                  <FadeIn key={x.n} delay={i * 50}>
                    <Press onPress={() => { const n = { ...tengo, [x.n]: !tengo[x.n] }; setTengo(n); guardar(K_TENGO, n).catch(() => {}); Haptics.selectionAsync().catch(() => {}); }} style={[card, { padding: 12, marginTop: 8, flexDirection: 'row', gap: 12, alignItems: 'center', opacity: tengo[x.n] ? 0.6 : 1 }]}>
                      <View style={{ width: 24, height: 24, borderRadius: 7, borderWidth: 2, borderColor: tengo[x.n] ? C.good : C.muted, backgroundColor: tengo[x.n] ? C.good : 'transparent', alignItems: 'center', justifyContent: 'center' }}>{tengo[x.n] ? <Text selectable={false} style={{ color: '#fff', fontWeight: '800', fontSize: 12 }}>✓</Text> : null}</View>
                      <View style={{ flex: 1 }}>
                        <Text style={{ fontSize: 11, color: C.muted, fontWeight: '700' }}>{x.para.toUpperCase()}</Text>
                        <Text selectable style={{ color: C.ink, fontWeight: '800', fontSize: 15 }}>{x.n}</Text>
                        <Text style={T.small}>{x.d}</Text>
                        {x.otros && x.otros.length ? <Text style={[T.small, { marginTop: 2 }]}>Otras opciones: {x.otros.join(' · ')}</Text> : null}
                      </View>
                      <Text style={{ color: C.ink, fontWeight: '800' }}>{x.precio}</Text>
                    </Press>
                  </FadeIn>
                ))}
                <Text style={[T.small, { marginTop: 10 }]}>Compra primero lo básico (limpiador, hidratante y protector). Los tratamientos, cuando llegue su semana en "Cómo empezar".</Text>
              </FadeIn>
            ) : null}

            {tab === 'afeitado' ? (
              <FadeIn key="a">
                <View style={[card, { padding: 14, marginTop: 10, alignItems: 'center' }]}>
                  <Text style={[T.h3, { alignSelf: 'flex-start' }]}>{met === 'nada' || met === 'trimmer' ? 'Las líneas de la barba' : 'Hacia dónde crece tu pelo'}</Text>
                  {met === 'nada' || met === 'trimmer' ? (
                    <>
                      <Cara forma="ovalada" barba="corta" corte="crew" cuello size={190} fondo={C.chip} />
                      <Text style={[T.body, { marginTop: 6 }]}>La línea del cuello va <Text style={{ fontWeight: '700' }}>uno o dos dedos arriba de la manzana de Adán</Text>, en curva de oreja a oreja. Todo lo de abajo se afeita. La de las mejillas, natural o un poco más abajo, sin subirla mucho.</Text>
                    </>
                  ) : (
                    <>
                      <Cara forma="ovalada" barba="sombra" corte="crew" flechas={Math.max(0.01, pulso)} size={190} fondo={C.chip} />
                      <Text style={[T.body, { marginTop: 6 }]}>En la cara el pelo casi siempre crece <Text style={{ fontWeight: '700', color: C.accent }}>hacia abajo</Text>. En el cuello muchas veces crece <Text style={{ fontWeight: '700', color: '#2E7BC4' }}>hacia arriba o de lado</Text>. Pásate la mano: en contra del pelo se siente áspero.</Text>
                    </>
                  )}
                </View>
                <FadeIn delay={80} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>{A.t}</Text>
                  {A.pasos.map(([t, d], i) => (
                    <FadeIn key={t} delay={120 + i * 70} style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
                      <View style={{ width: 26, height: 26, borderRadius: 13, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}><Text selectable={false} style={{ color: C.bg, fontWeight: '700', fontSize: 13 }}>{i + 1}</Text></View>
                      <View style={{ flex: 1 }}><Text style={{ color: C.ink, fontWeight: '700' }}>{t}</Text><Text style={[T.body, { marginTop: 2 }]}>{d}</Text></View>
                    </FadeIn>
                  ))}
                </FadeIn>
                <FadeIn delay={120} style={[card, { padding: 14, marginTop: 10 }]}>
                  <Text style={T.h3}>Productos para afeitarte</Text>
                  {PROD.afeitado.filter((x) => met === 'nada' ? false : met === 'trimmer' ? x[0].includes('OneBlade') || x[0].includes('Balm') : met === 'electrica' ? x[0].includes('Balm') : true).map((x) => <View key={x[0]} style={{ marginTop: 8 }}><Text selectable style={{ color: C.ink, fontWeight: '800' }}>{x[0]} <Text style={{ color: C.muted, fontWeight: '400' }}>{x[1]}</Text></Text><Text style={T.small}>{x[2]}</Text></View>)}
                  {met === 'nada' ? PROD.barba.map((x) => <View key={x[0]} style={{ marginTop: 8 }}><Text selectable style={{ color: C.ink, fontWeight: '800' }}>{x[0]} <Text style={{ color: C.muted, fontWeight: '400' }}>{x[1]}</Text></Text><Text style={T.small}>{x[2]}</Text></View>) : null}
                </FadeIn>
                {met === 'cuchilla' ? (
                  <FadeIn delay={160} style={[card, { padding: 14, marginTop: 10 }]}>
                    <Text style={T.h3}>Tu cuchilla</Text>
                    <Text style={[T.body, { marginTop: 4 }]}>{cuchilla.usos >= usosMax ? 'Ya toca cambiarla: una cuchilla gastada jala el pelo, corta e irrita.' : `Llevas ${cuchilla.usos} ${cuchilla.usos === 1 ? 'afeitada' : 'afeitadas'} con esta cuchilla. Cámbiala cada ${usosMax} más o menos.`}</Text>
                    <View style={{ height: 10, borderRadius: 5, backgroundColor: C.chip, marginTop: 8, overflow: 'hidden' }}><View style={{ height: 10, width: `${Math.min(1, cuchilla.usos / usosMax) * 100}%`, backgroundColor: cuchilla.usos >= usosMax ? C.bad : cuchilla.usos >= usosMax - 1 ? C.accent : C.good, borderRadius: 5 }} /></View>
                    <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
                      <Button title="Me afeité hoy" onPress={afeite} style={{ flex: 1 }} />
                      <Button title="Cuchilla nueva" kind="light" onPress={nueva} style={{ flex: 1 }} />
                    </View>
                  </FadeIn>
                ) : null}
                {met !== 'nada' ? (
                  <FadeIn delay={200} style={[card, { padding: 14, marginTop: 10 }]}>
                    <Text style={T.h3}>Pelos encarnados</Text>
                    <Text style={[T.body, { marginTop: 4 }]}>Son pelos que al crecer se doblan y entran otra vez en la piel: salen bultitos rojos que pican. Son muy comunes con pelo rizado.</Text>
                    <Text style={[T.label, { marginTop: 10 }]}>Para que no salgan</Text>
                    {['Aféitate siempre a favor del pelo.', 'Usa una cuchilla de 1 o 2 hojas, o mejor una máquina con peine de 0.5 a 1 mm: las de 5 hojas cortan debajo de la piel.', 'No estires la piel cuando uses cuchilla.', 'Exfolia 2 veces por semana con ácido salicílico.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                    <Text style={[T.label, { marginTop: 10 }]}>Si ya te salieron</Text>
                    {['No los pellizques ni los saques con pinzas: dejan marcas.', 'Pon una toalla con agua tibia 5 minutos, 2 o 3 veces al día.', 'Deja de afeitar esa zona unos días.', 'Si duelen mucho, tienen pus o salen muy seguido, ve al médico o al dermatólogo.'].map((t, i) => <Text key={i} style={[T.body, { marginTop: 4 }]}>•  {t}</Text>)}
                  </FadeIn>
                ) : null}
              </FadeIn>
            ) : null}

            {tab === 'avisos' ? (
              <FadeIn key="v" style={[card, { padding: 14, marginTop: 10 }]}>
                <Text style={T.h3}>Recordarme la rutina</Text>
                <Text style={T.small}>Un aviso al día para que se te haga costumbre. Después de 3 o 4 semanas ya no lo vas a necesitar.</Text>
                <Text style={[T.label, { marginTop: 10 }]}>En la mañana</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[null, 5.5, 6, 6.5, 7, 7.5, 8].map((h) => <Chip key={String(h)} label={hTxt(h)} active={avisos.m === h} onPress={() => programar('m', h)} />)}</View>
                <Text style={[T.label, { marginTop: 8 }]}>En la noche</Text>
                <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>{[null, 20, 21, 21.5, 22, 22.5, 23].map((h) => <Chip key={String(h)} label={hTxt(h)} active={avisos.n === h} onPress={() => programar('n', h)} />)}</View>
                {msg ? <FadeIn key={msg}><Text style={[T.body, { marginTop: 10, color: C.good, fontWeight: '700' }]}>{msg}</Text></FadeIn> : null}
              </FadeIn>
            ) : null}
            <Text style={[T.small, { marginTop: 16 }]}>Son recomendaciones generales de cuidado, no un diagnóstico. Si tienes un problema de piel que no mejora, o la picazón no se va, consulta a un médico o dermatólogo.</Text>
          </>
        ) : null}
      </ScrollView>
    </Modal>
  );
}
function EscaneoFoto({ uri }) {
  const a = useRef(new Animated.Value(0)).current;
  const lado = W - 60;
  useEffect(() => { const l = Animated.loop(Animated.sequence([Animated.timing(a, { toValue: 1, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true }), Animated.timing(a, { toValue: 0, duration: 1300, easing: Easing.inOut(Easing.quad), useNativeDriver: true })])); l.start(); return () => l.stop(); }, []);
  return (
    <View style={{ width: lado, height: lado * 1.25, borderRadius: 20, overflow: 'hidden', marginTop: 14, backgroundColor: '#000' }}>
      <Image source={{ uri }} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
      <Animated.View style={{ position: 'absolute', left: 0, right: 0, height: 3, backgroundColor: C.accent, shadowColor: C.accent, shadowOpacity: 1, shadowRadius: 10, elevation: 6, transform: [{ translateY: a.interpolate({ inputRange: [0, 1], outputRange: [10, lado * 1.25 - 12] }) }] }} />
    </View>
  );
}
const hTxt = (h) => { if (h == null) return 'Apagado'; const H = Math.floor(h); return `${H > 12 ? H - 12 : H}:${h % 1 ? '30' : '00'} ${H >= 12 ? 'pm' : 'am'}`; };
