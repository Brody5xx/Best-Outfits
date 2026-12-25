// Outfits completos para comprar: arriba, abajo, zapatos (y capa si hace frío), en los colores de tu paleta
import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView, Modal } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Button, Chip, FadeIn, Muneco, Press, Prenda, Text, NotaAnimada } from './ui';
import { leer, revisar, nombreTipo, catDe, extrasDe, det, zapRopa, paraVestir, tipoDe } from './armario';
import { evaluarCompra } from './Nuevas';
import { listasPaleta } from './perfil';
import { colorCercano } from './data';
import { consultaDe, abrirWeb, fotosReales, compararPrecios } from './Comprar';
import { baseOutfits, ganancia } from './PlanCompras';
import { lookParaComprar } from './ia';
import { ActivityIndicator } from 'react-native';
import { persona } from './ia';
import { familia, FotoEstudio } from './Catalogo';
import { aLab } from './ColorReal';
const luz = (h) => { try { return aLab(...[1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16)))[0]; } catch (e) { return 50; } };

// Estilos de outfit: [arriba, abajo, zapatos, capa]; cada parte con opciones
export const ESTILOS = [
  { k: 'casual', n: 'Casual de diario', a: ['camiseta', 'henley'], b: ['chino', 'jeans'], z: ['tenis'], e: ['overshirt', 'bomber'] },
  { k: 'trabajo', n: 'Elegante para trabajo', a: ['oxford', 'vestir'], b: ['vestir-pantalon', 'chino'], z: ['mocasines', 'derby'], e: ['blazer'] },
  { k: 'oldmoney', n: 'Old Money', a: ['polo', 'quarterzip', 'sueter'], b: ['vestir-pantalon', 'chino'], z: ['mocasines'], e: ['abrigo', 'cardigan'] },
  { k: 'cita', n: 'Cita o salir de noche', a: ['cuello-alto', 'henley', 'oxford'], b: ['jeans-slim', 'vestir-pantalon'], z: ['chukka', 'botas'], e: ['cuero', 'harrington'] },
  { k: 'street', n: 'Street', a: ['hoodie', 'oversize'], b: ['cargo', 'jeans-ancho'], z: ['tenis-alto', 'tenis-retro'], e: ['puffer', 'varsity'] },
  { k: 'deporte', n: 'Deportivo', a: ['camiseta', 'track'], b: ['joggers', 'track-pantalon'], z: ['tenis-correr'], e: ['cortavientos'] },
];
// Precio aproximado en tiendas de precio bajo a medio (USD)
const PRECIO = { camiseta: [10, 25], henley: [15, 35], oxford: [25, 50], vestir: [25, 55], polo: [20, 45], quarterzip: [30, 65], sueter: [25, 60], 'cuello-alto': [25, 55], hoodie: [25, 55], oversize: [15, 30], track: [30, 70],
  chino: [25, 50], jeans: [30, 70], 'jeans-slim': [30, 70], 'jeans-ancho': [30, 70], 'vestir-pantalon': [30, 70], cargo: [25, 55], joggers: [20, 45], 'track-pantalon': [25, 55],
  tenis: [40, 90], 'tenis-alto': [50, 110], 'tenis-retro': [50, 100], 'tenis-correr': [60, 130], mocasines: [50, 120], derby: [60, 130], chukka: [60, 140], botas: [70, 160],
  overshirt: [30, 70], bomber: [40, 90], blazer: [60, 150], abrigo: [80, 200], cardigan: [30, 70], cuero: [80, 200], harrington: [50, 110], puffer: [50, 130], varsity: [50, 120], cortavientos: [30, 70] };
export const precioLook = (ps) => ps.reduce(([a, b], p) => { const r = PRECIO[p.tipo] || [20, 60]; return [a + r[0], b + r[1]]; }, [0, 0]);
const r1 = (x) => ({ tipo: x.tipo, hex: x.hex, extras: extrasDe(x), ...det(x) });
const nueva = (tipo, hex, k) => { const cc = colorCercano(hex); return { id: 'oc-' + k, cat: catDe(tipo), tipo, hex, color: cc ? cc.name : '', other: cc ? cc.tipo === 'evitar' : false, nombre: nombreTipo(tipo) }; };

// Elige colores bien distintos entre sí (para no tener 8 tonos de beige)
function variados(l, k) {
  const ok = l.filter((h) => /^#[0-9a-f]{6}$/i.test(h));
  if (ok.length <= k) return ok;
  const lab = (h) => aLab(...[1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16)));
  const P = ok.map(lab);
  const sel = [0];
  while (sel.length < k) {
    let mejor = -1, d = -1;
    P.forEach((p, i) => { if (sel.includes(i)) return; const m = Math.min(...sel.map((j) => Math.hypot(p[0] - P[j][0], p[1] - P[j][1], p[2] - P[j][2]))); if (m > d) { d = m; mejor = i; } });
    sel.push(mejor);
  }
  return sel.sort((a, b) => a - b).map((i) => ok[i]);
}
// Con qué ropa que YA tienes combina una pieza nueva (lo extra)
function vaCon(p, o, items) {
  const d = paraVestir(items);
  const ok = (r) => { try { return revisar(r).nota >= 8; } catch (e) { return false; } };
  const R = { arriba: r1(o.A), abajo: r1(o.B), zapatos: zapRopa(o.Z) };
  let l = [];
  if (p.cat === 'Arriba') l = d.filter((x) => x.cat === 'Abajo' && ok({ ...R, abajo: r1(x) }));
  else if (p.cat === 'Abajo') l = d.filter((x) => x.cat === 'Arriba' && ok({ ...R, arriba: r1(x) }));
  else if (p.cat === 'Zapatos') l = d.filter((x) => (x.cat === 'Abajo' && ok({ ...R, abajo: r1(x) })) || (x.cat === 'Arriba' && ok({ ...R, arriba: r1(x) })));
  else if (p.cat === 'Encima') l = d.filter((x) => x.cat === 'Arriba' && ok({ ...R, arriba: r1(x), encima: r1(p) }));
  return l;
}

// Busca la mejor combinación de colores de tu paleta para cada estilo
export function armarOutfitsCompra(items, estilo, frio, semilla = 0) {
  let pal = { mejores: [], neutros: [] };
  try { pal = listasPaleta(); } catch (e) {}
  const M = variados((pal.mejores || []).map((x) => x[1]), 7);
  const N = variados((pal.neutros || []).map((x) => x[1]), 6);
  const base = N.length ? N : ['#1F2A44', '#F7F7F5', '#8A8A8A', '#D7C4A0', '#1A1A1A'];
  const colA = [...M.slice(0, 7), ...base.slice(0, 2)], colB = base.slice(0, 6).concat(M.slice(0, 1)), colZ0 = base.filter((h) => { const p = aLab(...[1, 3, 5].map((j) => parseInt(h.slice(j, j + 2), 16))); return Math.hypot(p[1], p[2]) < 20 || familia(h) === 'tierra'; }).slice(0, 5);
  // zapatos en colores clásicos: neutros y cafés
  const colZ = colZ0.length >= 2 ? colZ0 : ['#1A1A1A', '#F7F7F5', '#5A3A22', '#8A8A8A'];
  let rnd = semilla * 7919 + 17; const azar = () => { rnd = (rnd * 9301 + 49297) % 233280; return rnd / 233280; };
  const ops = [];
  // solo piezas NUEVAS: nada parecido a lo que ya tienes
  const yaTengo = {};
  const tengo = (tipo, hex) => { const k = tipo + hex; if (yaTengo[k] == null) { try { yaTengo[k] = evaluarCompra(nueva(tipo, hex, 'x'), items).parecidas.length > 0; } catch (e) { yaTengo[k] = false; } } return yaTengo[k]; };
  estilo.a.slice(0, 2).forEach((ta) => estilo.b.slice(0, 2).forEach((tb) => estilo.z.slice(0, 1).forEach((tz) => {
    colA.forEach((ha) => colB.forEach((hb) => colZ.forEach((hz) => {
      if (ha === hb || tengo(ta, ha) || tengo(tb, hb) || tengo(tz, hz)) return;
      // que se note cada pieza: arriba y abajo distintos en color o en luz
      const igual = familia(ha) === familia(hb) && Math.abs(luz(ha) - luz(hb)) < 20;
      const A = nueva(ta, ha, 'a'), B = nueva(tb, hb, 'b'), Z = nueva(tz, hz, 'z');
      let nota = 0;
      try { nota = revisar({ arriba: r1(A), abajo: r1(B), zapatos: zapRopa(Z) }).nota; } catch (e) { return; }
      if (nota < 8) return;
      ops.push({ A, B, Z, nota, s: nota + (M.includes(ha) ? 0.8 : 0) - (igual ? 2.5 : 0) + (familia(hz) === familia(hb) && Math.abs(luz(hz) - luz(hb)) < 12 ? -0.6 : 0) + (semilla ? azar() * 2.5 : 0) });
    })));
  })));
  ops.sort((x, y) => y.s - x.s);
  const out = [];
  for (const o of ops) {
    if (out.length >= 2) break;
    if (out.some((p) => familia(p.A.hex) === familia(o.A.hex) || (p.B.hex === o.B.hex && p.Z.hex === o.Z.hex))) continue;
    let E = null;
    if (frio && estilo.e.length) {
      let mejor = -1;
      estilo.e.forEach((te) => [...base, ...M.slice(0, 3)].forEach((he) => {
        if (he === o.A.hex || he === o.B.hex || tengo(te, he)) return;
        const e = nueva(te, he, 'e');
        try { const n = revisar({ arriba: r1(o.A), abajo: r1(o.B), zapatos: zapRopa(o.Z), encima: r1(e) }).nota; if (n > mejor) { mejor = n; E = e; } } catch (er) {}
      }));
    }
    const piezas = [E, o.A, o.B, o.Z].filter(Boolean).map((p) => ({ p, va: vaCon(p, o, items) }));
    const ropa = { arriba: r1(o.A), abajo: r1(o.B), zapatos: zapRopa(o.Z), ...(E ? { encima: r1(E) } : {}) };
    let nota = o.nota; try { nota = revisar(ropa).nota; } catch (e) {}
    out.push({ piezas, ropa, nota, A: o.A, B: o.B, Z: o.Z, precio: precioLook(piezas.map((x) => x.p)) });
  }
  if (out.length) {
    const base = baseOutfits(items);
    out.forEach((x) => { x.mas = x.piezas.reduce((a, { p }) => a + ganancia(p, base, items), 0); });
  }
  return out;
}

export function OutfitsParaComprar({ items, onComprar, onAgregar }) {
  const [est, setEst] = useState('casual');
  const [semilla, setSemilla] = useState(0);
  const [clima, setClima] = useState(null);
  const [ia, setIa] = useState({});
  const [pensando, setPensando] = useState(null);
  const [max, setMax] = useState(null);
  const [verVa, setVerVa] = useState(null);
  useEffect(() => { leer('clima:ultimo', null).then(setClima); }, []);
  const frio = !clima || (clima.sens ?? clima.temp) < 20;
  const estilo = ESTILOS.find((x) => x.k === est);
  const lista = useMemo(() => { try { return armarOutfitsCompra(items, estilo, frio, semilla); } catch (e) { return []; } }, [items, est, semilla, frio]);
  const nombreP = (p) => p.nombre + (p.color ? ' ' + p.color.toLowerCase() : '');
  const fotosLook = (o) => {
    const q = `${persona().m ? "women's" : "men's"} outfit ` + o.piezas.map(({ p }) => consultaDe(p).replace(/^(men's|women's) /, '')).join(' ');
    abrirWeb(fotosReales(q));
  };
  const pedirIA = async (o, k) => {
    setPensando(k);
    try { const r = await lookParaComprar(o.piezas.map(({ p }) => consultaDe(p)).join(', '), max); setIa((x) => ({ ...x, [k]: r })); Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {}); }
    catch (e) { setIa((x) => ({ ...x, [k]: { error: e.message || 'La IA no contestó.' } })); }
    setPensando(null);
  };
  return (
    <View>
      <Text style={[T.body, { marginTop: 8 }]}>Looks completos para comprar, todo nuevo y en los colores de tu paleta. Nada se parece a lo que ya tienes. Y de extra te digo con qué ropa tuya combina cada pieza.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {ESTILOS.map((e) => <Chip key={e.k} label={e.n} active={est === e.k} onPress={() => { setEst(e.k); setSemilla(0); setIa({}); Haptics.selectionAsync().catch(() => {}); }} />)}
      </ScrollView>
      <Text style={[T.label, { marginTop: 12 }]}>Presupuesto del look completo</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 }}>
        {[[null, 'Sin límite'], [150, 'Hasta $150'], [250, 'Hasta $250'], [400, 'Hasta $400']].map(([v, n]) => <Chip key={n} label={n} active={max === v} onPress={() => { setMax(v); setIa({}); }} />)}
      </View>
      {!lista.length ? <Text style={[T.body, { marginTop: 14 }]}>Para este estilo ya tienes casi todo en tus colores. Prueba otro estilo o toca Otras combinaciones.</Text> : null}
      {lista.map((o, i) => {
        const k = est + semilla + i;
        const r = ia[k];
        return (
          <FadeIn key={k} delay={i * 120} style={[card, { padding: 14, marginTop: 14 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <View style={{ flex: 1 }}>
                <Text style={T.h3}>{estilo.n}{lista.length > 1 ? ' · look ' + (i + 1) : ''}</Text>
                <Text style={[T.small, { color: C.accent, fontWeight: '700' }]}>Look nuevo: {o.piezas.length} piezas para comprar</Text>
              </View>
              <NotaAnimada nota={o.nota} style={{ fontSize: 20 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 10 }}>
              <View style={{ backgroundColor: C.chip, borderRadius: 18, padding: 6, alignItems: 'center', alignSelf: 'flex-start' }}><Muneco ropa={o.ropa} height={210} /></View>
              <View style={{ flex: 1, gap: 10 }}>
                {o.piezas.map(({ p, va }) => (
                  <View key={p.id} style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={p.tipo} hex={p.hex} size={32} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: C.ink }} numberOfLines={2}>{nombreP(p)}</Text>
                      <Press onPress={() => onComprar({ nombre: nombreP(p), tipo: p.tipo, hex: p.hex })}><Text selectable={false} style={{ fontSize: 12, color: C.accent, fontWeight: '700' }}>Dónde comprar</Text></Press>
                      {va.length ? <Press onPress={() => setVerVa({ o, solo: p.id })}><Text selectable={false} style={{ fontSize: 11.5, color: C.good, fontWeight: '600', marginTop: 1, textDecorationLine: 'underline' }} numberOfLines={2}>Va con tu {(va[0].nombre || nombreTipo(tipoDe(va[0]))).toLowerCase()}{va.length > 1 ? ` y ${va.length - 1} más` : ''}</Text></Press> : null}
                    </View>
                  </View>
                ))}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 12 }}>
              <View style={{ flex: 1, backgroundColor: C.chip, borderRadius: 14, padding: 10 }}>
                <Text style={{ fontSize: 11.5, color: C.muted }}>Precio aproximado</Text>
                <Text style={{ fontSize: 16, fontWeight: '800', color: C.ink }}>${o.precio[0]}–${o.precio[1]}</Text>
              </View>
              <Press onPress={() => setVerVa({ o })} style={{ flex: 1, backgroundColor: C.okBg, borderRadius: 14, padding: 10, borderWidth: 1, borderColor: C.okLine }}>
                <Text selectable={false} style={{ fontSize: 11.5, color: C.muted }}>Extra con tu ropa</Text>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text selectable={false} style={{ flex: 1, fontSize: 16, fontWeight: '800', color: C.good }}>+{o.mas} outfits</Text>
                  <Text selectable={false} style={{ fontSize: 12, fontWeight: '700', color: C.good }}>Ver ›</Text>
                </View>
              </Press>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Button title="Ver el look en fotos" kind="light" onPress={() => fotosLook(o)} style={{ flex: 1, paddingHorizontal: 8 }} />
              <Button title="A mi lista" kind="light" onPress={() => onAgregar(o.piezas.map(({ p }) => ({ nombre: nombreP(p), tipo: p.tipo, hex: p.hex, nuevos: 0 })))} style={{ flex: 1, paddingHorizontal: 8 }} />
            </View>
            {/* La IA arma el look con marcas y modelos reales */}
            {r && r.piezas ? (
              <FadeIn style={{ marginTop: 12, borderTopWidth: 1, borderColor: C.line, paddingTop: 12 }}>
                <Text style={T.h3}>Tu look con marcas reales</Text>
                {r.piezas.map((m, j) => (
                  <FadeIn key={j} delay={j * 90} style={{ marginTop: 10 }}>
                    <Text style={{ fontSize: 12, color: C.muted }}>{m.pieza}</Text>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Text style={{ flex: 1, fontWeight: '700', color: C.ink }}>{m.marca} {m.modelo}</Text>
                      {m.precio ? <Text style={{ fontWeight: '800', color: C.accent }}>~${Math.round(m.precio)}</Text> : null}
                    </View>
                    <View style={{ flexDirection: 'row', gap: 16, marginTop: 2 }}>
                      <Press onPress={() => abrirWeb(fotosReales(`${m.marca} ${m.modelo}`, true))}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 12.5 }}>Fotos reales</Text></Press>
                      <Press onPress={() => abrirWeb(compararPrecios(`${m.marca} ${m.modelo}`, null, true))}><Text selectable={false} style={{ color: C.accent, fontWeight: '700', fontSize: 12.5 }}>Dónde venden{m.tienda ? ' (' + m.tienda + ')' : ''}</Text></Press>
                    </View>
                  </FadeIn>
                ))}
                <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 12, backgroundColor: C.tip, borderRadius: 14, padding: 10 }}>
                  <Text style={{ flex: 1, fontWeight: '700', color: C.ink }}>Total aproximado</Text>
                  <Text style={{ fontSize: 18, fontWeight: '800', color: C.accent }}>${Math.round(r.total)}</Text>
                </View>
                {r.consejo ? <Text style={[T.small, { marginTop: 8 }]}>Consejo: {r.consejo}</Text> : null}
                <Text style={[T.small, { marginTop: 4 }]}>Precios aproximados: revísalos en la tienda.</Text>
              </FadeIn>
            ) : null}
            {r && r.error ? <Text style={[T.small, { color: C.bad, marginTop: 10 }]}>{r.error}</Text> : null}
            {pensando === k ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}><ActivityIndicator color={C.accent} /><Text style={T.small}>La IA está eligiendo cada pieza…</Text></View>
              : <Button title={r && r.piezas ? 'Otras marcas' : 'Armar este look con marcas reales'} kind={r && r.piezas ? 'light' : 'dark'} onPress={() => pedirIA(o, k)} style={{ marginTop: 10 }} />}
          </FadeIn>
        );
      })}
      {lista.length ? (
        <View>
          <Button title="Otras combinaciones" kind="light" onPress={() => { setSemilla((x) => x + 1); setIa({}); }} style={{ marginTop: 10 }} />
        </View>
      ) : null}
      <VaConMiRopa v={verVa} onClose={() => setVerVa(null)} onTodas={() => setVerVa((x) => ({ o: x.o }))} />
    </View>
  );
}

// Lista de tu ropa con la que combina cada prenda nueva del look
const ORDEN_CAT = [['Encima', 'Capas'], ['Arriba', 'Partes de arriba'], ['Abajo', 'Pantalones'], ['Zapatos', 'Zapatos']];
function VaConMiRopa({ v, onClose, onTodas }) {
  const o = v ? v.o : null;
  const piezas = o ? o.piezas.filter(({ p }) => !v.solo || p.id === v.solo) : [];
  return (
    <Modal visible={!!v} animationType="slide" onRequestClose={onClose}>
      <ScrollView style={{ backgroundColor: C.bg }} contentContainerStyle={{ padding: 20, paddingTop: 50, paddingBottom: 50 }}>
        <Button title="← Volver" kind="light" onPress={onClose} style={{ alignSelf: 'flex-start' }} />
        <FadeIn><Text style={[T.h1, { marginTop: 14 }]}>Combina con tu ropa</Text></FadeIn>
        {o ? <FadeIn delay={60}><Text style={[T.body, { marginTop: 6 }]}>{v.solo ? 'Estas prendas de tu armario quedan bien con esta pieza nueva.' : `Con estas piezas nuevas armas +${o.mas} outfits más con lo que ya tienes. Esta es tu ropa con la que combina cada una.`}</Text></FadeIn> : null}
        {piezas.map(({ p, va }, i) => (
          <FadeIn key={p.id} delay={100 + i * 110} style={[card, { padding: 14, marginTop: 14 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              <View style={{ width: 54, height: 54, borderRadius: 16, backgroundColor: C.tip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={p.tipo} hex={p.hex} size={44} /></View>
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 11.5, color: C.accent, fontWeight: '700' }}>Pieza nueva</Text>
                <Text style={{ fontWeight: '700', color: C.ink, fontSize: 15.5 }}>{p.nombre} {p.color ? p.color.toLowerCase() : ''}</Text>
                <Text style={[T.small, { color: C.good, fontWeight: '700' }]}>{va.length ? `Combina con ${va.length} ${va.length === 1 ? 'prenda tuya' : 'prendas tuyas'}` : 'Con tu ropa de ahora casi no combina'}</Text>
              </View>
            </View>
            {ORDEN_CAT.map(([c, n]) => {
              const l = va.filter((x) => x.cat === c);
              if (!l.length) return null;
              return (
                <View key={c} style={{ marginTop: 12 }}>
                  <Text style={T.label}>{n} ({l.length})</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 6, marginHorizontal: -4 }}>
                    {l.map((x, k) => (
                      <FadeIn key={x.id} delay={Math.min(k, 8) * 40} style={{ width: 84, marginHorizontal: 4 }}>
                        <FotoEstudio it={x} w={84} h={96} r={14} />
                        <Text style={{ fontSize: 11.5, color: C.ink, marginTop: 4 }} numberOfLines={2}>{x.nombre || nombreTipo(tipoDe(x))}</Text>
                      </FadeIn>
                    ))}
                  </ScrollView>
                </View>
              );
            })}
          </FadeIn>
        ))}
        {v && v.solo && o ? <Button title="Ver todas las piezas del look" kind="light" onPress={onTodas} style={{ marginTop: 16 }} /> : null}
      </ScrollView>
    </Modal>
  );
}
