// Outfits completos para comprar: arriba, abajo, zapatos (y capa si hace frío), en los colores de tu paleta
import React, { useEffect, useMemo, useState } from 'react';
import { View, ScrollView } from 'react-native';
import * as Haptics from 'expo-haptics';
import { C, T, card } from './theme';
import { Button, Chip, FadeIn, Muneco, Press, Prenda, Text, NotaAnimada } from './ui';
import { leer, revisar, nombreTipo, catDe, extrasDe, det, zapRopa } from './armario';
import { evaluarCompra } from './Nuevas';
import { listasPaleta } from './perfil';
import { colorCercano } from './data';
import { consultaDe, abrirWeb, colorIngles } from './Comprar';
import { persona } from './ia';
import { familia } from './Catalogo';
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
  estilo.a.slice(0, 2).forEach((ta) => estilo.b.slice(0, 2).forEach((tb) => estilo.z.slice(0, 1).forEach((tz) => {
    colA.forEach((ha) => colB.forEach((hb) => colZ.forEach((hz) => {
      if (ha === hb) return;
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
        if (he === o.A.hex || he === o.B.hex) return;
        const e = nueva(te, he, 'e');
        try { const n = revisar({ arriba: r1(o.A), abajo: r1(o.B), zapatos: zapRopa(o.Z), encima: r1(e) }).nota; if (n > mejor) { mejor = n; E = e; } } catch (er) {}
      }));
    }
    const piezas = [E, o.A, o.B, o.Z].filter(Boolean).map((p) => ({ p, ev: evaluarCompra(p, items) }));
    const ropa = { arriba: r1(o.A), abajo: r1(o.B), zapatos: zapRopa(o.Z), ...(E ? { encima: r1(E) } : {}) };
    let nota = o.nota; try { nota = revisar(ropa).nota; } catch (e) {}
    out.push({ piezas, ropa, nota, A: o.A, B: o.B, Z: o.Z });
  }
  return out;
}

export function OutfitsParaComprar({ items, onComprar, onAgregar }) {
  const [est, setEst] = useState('casual');
  const [semilla, setSemilla] = useState(0);
  const [clima, setClima] = useState(null);
  useEffect(() => { leer('clima:ultimo', null).then(setClima); }, []);
  const frio = !clima || (clima.sens ?? clima.temp) < 20;
  const estilo = ESTILOS.find((x) => x.k === est);
  const lista = useMemo(() => { try { return armarOutfitsCompra(items, estilo, frio, semilla); } catch (e) { return []; } }, [items, est, semilla, frio]);
  const fotosLook = (o) => {
    const q = `${persona().m ? "women's" : "men's"} outfit ` + o.piezas.map(({ p }) => consultaDe(p).replace(/^(men's|women's) /, '')).join(' ');
    abrirWeb(`https://www.google.com/search?tbm=isch&q=${encodeURIComponent(q)}`);
  };
  return (
    <View>
      <Text style={[T.body, { marginTop: 8 }]}>Outfits completos para comprar, en los colores de tu paleta. Si ya tienes una pieza parecida, te lo digo para que no la compres.</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 10, marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
        {ESTILOS.map((e) => <Chip key={e.k} label={e.n} active={est === e.k} onPress={() => { setEst(e.k); setSemilla(0); Haptics.selectionAsync().catch(() => {}); }} />)}
      </ScrollView>
      {!lista.length ? <Text style={[T.body, { marginTop: 14 }]}>Haz primero el test de colores para que arme outfits con tu paleta.</Text> : null}
      {lista.map((o, i) => {
        const comprar = o.piezas.filter((x) => !x.ev.parecidas.length);
        return (
          <FadeIn key={est + semilla + i} delay={i * 120} style={[card, { padding: 14, marginTop: 14 }]}>
            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
              <Text style={[T.h3, { flex: 1 }]}>{estilo.n} {lista.length > 1 ? i + 1 : ''}</Text>
              <NotaAnimada nota={o.nota} style={{ fontSize: 20 }} />
            </View>
            <View style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}>
              <View style={{ backgroundColor: C.chip, borderRadius: 18, padding: 6, alignItems: 'center' }}><Muneco ropa={o.ropa} height={210} /></View>
              <View style={{ flex: 1, gap: 8 }}>
                {o.piezas.map(({ p, ev }) => (
                  <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <View style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: C.chip, alignItems: 'center', justifyContent: 'center' }}><Prenda tipo={p.tipo} hex={p.hex} size={32} /></View>
                    <View style={{ flex: 1 }}>
                      <Text style={{ fontSize: 13, fontWeight: '700', color: C.ink }} numberOfLines={2}>{p.nombre} {p.color ? p.color.toLowerCase() : ''}</Text>
                      {ev.parecidas.length ? <Text style={{ fontSize: 11.5, color: C.good, fontWeight: '600' }}>Ya tienes: {ev.parecidas[0].nombre || nombreTipo(ev.parecidas[0].tipo)}</Text>
                        : <Press onPress={() => onComprar({ nombre: p.nombre + (p.color ? ' ' + p.color.toLowerCase() : ''), tipo: p.tipo, hex: p.hex })}><Text selectable={false} style={{ fontSize: 12, color: C.accent, fontWeight: '700' }}>Dónde comprar</Text></Press>}
                    </View>
                  </View>
                ))}
              </View>
            </View>
            <Text style={[T.small, { marginTop: 10 }]}>{comprar.length ? `Te faltan ${comprar.length} de ${o.piezas.length} piezas.` : 'Ya tienes todo: ¡arma este outfit hoy!'}</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
              <Button title="Ver el look en fotos" kind="light" onPress={() => fotosLook(o)} style={{ flex: 1, paddingHorizontal: 8 }} />
              {comprar.length ? <Button title="A mi lista" onPress={() => onAgregar(comprar.map(({ p }) => ({ nombre: p.nombre + (p.color ? ' ' + p.color.toLowerCase() : ''), tipo: p.tipo, hex: p.hex, nuevos: 0 })))} style={{ flex: 1, paddingHorizontal: 8 }} /> : null}
            </View>
          </FadeIn>
        );
      })}
      {lista.length ? <Button title="Otras combinaciones" kind="light" onPress={() => setSemilla((x) => x + 1)} style={{ marginTop: 14 }} /> : null}
    </View>
  );
}
