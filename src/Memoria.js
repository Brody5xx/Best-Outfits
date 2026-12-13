// 🧠 Memoria del estilista: junta lo que la app sabe de ti (cara, piel, eventos, presupuesto, mejores outfits…) para que la IA te responda pensando en ti
import { leer, tipoDe, nombreTipo, KEY_DIARIO } from './armario';
import { FORMAS, recomendar } from './Barba';
import { problemasDe } from './Piel';
import { gastoDelMes, K_PRES } from './Tienda';
import { puntuarOutfits } from './Mas144';
import { K_DESEOS } from './Nuevas';

const DIA = 86400000;
const N_PIEL = { seca: 'seca', grasa: 'grasa', mixta: 'mixta', normal: 'normal' };
const N_PROB = { 'nariz-bultos': 'puntos y bolitas de grasa en la nariz', frotar: 'se rasca o frota la nariz (piel irritada)', granos: 'granitos', poros: 'poros grandes y brillo', rojez: 'rojez', manchas: 'manchas oscuras', ojeras: 'ojeras', resequedad: 'resequedad', arrugas: 'líneas finas', encarnados: 'pelos encarnados al afeitarse' };

// Devuelve { texto, temas, sugerencias }
export async function memoriaEstilista(armario = []) {
  const partes = [], temas = [], sug = [];
  const byId = Object.fromEntries(armario.map((x) => [x.id, x]));
  const nombre = (x) => (x ? x.nombre || nombreTipo(tipoDe(x)) : '?');
  try {
    // Cara, barba y corte
    const b = await leer('barba:resultado', null);
    const cara = await leer('experto:cara', null);
    if (b && b.forma && FORMAS[b.forma]) {
      const r = recomendar(b);
      partes.push(`CARA: forma ${FORMAS[b.forma].n.toLowerCase()}, pelo ${b.pelo || 'liso'}${b.entradas ? ', tiene entradas' : ''}, barba crece ${b.densidad || 'normal'}. Le favorecen: barba "${r.barbas[0].n}" y corte "${r.cortes[0].n}". Evitar: ${r.evitar[0]}`);
      temas.push('tu cara');
    }
    if (cara && cara.r) {
      const c = cara.r, x = [];
      if (Array.isArray(c.barbas) && c.barbas[0]) x.push(`barba recomendada: ${c.barbas[0].nombre}`);
      if (Array.isArray(c.pelos) && c.pelos[0]) x.push(`corte recomendado: ${c.pelos[0].nombre}`);
      if (c.joyas && c.joyas.metal) x.push(`su metal: ${c.joyas.metal}`);
      if (c.gafas && c.gafas.formas) x.push(`gafas: ${[].concat(c.gafas.formas).join(', ')}`);
      if (x.length) { partes.push('ANÁLISIS DE SU CARA (Mi cara): ' + x.join('; ')); if (!temas.includes('tu cara')) temas.push('tu cara'); }
    }
    if (temas.includes('tu cara')) sug.push('¿Qué barba y corte me quedan mejor y qué le digo al barbero?');
    // Barbero
    const barb = await leer('barbero:datos', null);
    if (barb && barb.ultimo) {
      const falta = barb.cada - Math.floor((Date.now() - barb.ultimo) / DIA);
      partes.push(`BARBERO: se corta cada ${barb.cada} días; ${falta <= 0 ? 'ya le toca cortarse' : `le toca en ${falta} días`}.`);
    }
    // Piel
    const piel = await leer('piel:perfil', null);
    const esc = await leer('piel:escaneo', null);
    if (piel && piel.tipo) {
      const probs = problemasDe(piel, esc).map((k) => N_PROB[k]).filter(Boolean);
      partes.push(`PIEL: ${N_PIEL[piel.tipo] || piel.tipo}${piel.sensible === 2 ? ' y sensible' : ''}. Le preocupa: ${probs.join(', ') || 'nada en especial'}. Presupuesto para productos: ${piel.presupuesto || 'barato'}. Ya tiene una rutina armada en la app (sección Piel y afeitado); si pregunta de piel, da consejos coherentes con eso y recuerda que no eres médico.`);
      temas.push('tu piel');
      if (probs.length) sug.push(`¿Cómo mejoro ${probs[0]}?`);
    }
    // Eventos que vienen
    const evs = (await leer('prep:eventos', [])).filter((e) => e.fecha > Date.now() - DIA).sort((a, b2) => a.fecha - b2.fecha).slice(0, 3);
    if (evs.length) {
      partes.push('EVENTOS QUE VIENEN: ' + evs.map((e) => `${e.nombre} (${e.tipo}) el ${new Date(e.fecha).toLocaleDateString('es', { weekday: 'long', day: 'numeric', month: 'long' })}`).join('; '));
      temas.push('tus eventos');
      sug.unshift(`¿Qué me pongo para ${evs[0].nombre.toLowerCase()}?`);
    }
    // Presupuesto
    const pres = await leer(K_PRES, null);
    const g = gastoDelMes(armario);
    if (pres && pres.limite) {
      const queda = pres.limite - g.total;
      partes.push(`PRESUPUESTO DE ROPA: $${pres.limite} al mes; este mes gastó $${Math.round(g.total)}${queda >= 0 ? `, le quedan $${Math.round(queda)}` : `, se pasó por $${Math.round(-queda)}`}. Si recomiendas comprar algo, respétalo.`);
      temas.push('tu presupuesto');
      sug.push(queda > 0 ? `Tengo $${Math.round(queda)} este mes: ¿qué me conviene comprar?` : '¿Cómo me visto mejor sin comprar nada este mes?');
    }
    // Lista de deseos
    const des = await leer(K_DESEOS, []);
    if (des.length) partes.push('LISTA DE DESEOS: ' + des.slice(0, 8).map((d) => d.nombre || nombreTipo(d.tipo)).join(', '));
    // Mejores outfits y cumplidos
    const diario = await leer(KEY_DIARIO, []);
    const top = puntuarOutfits(diario, armario).slice(0, 3);
    if (top.length) {
      partes.push('SUS MEJORES OUTFITS (más estrellas y cumplidos): ' + top.map((o) => o.piezas.map(nombre).join(' + ') + (o.cumplidos ? ` (${o.cumplidos} cumplidos)` : '')).join('; ') + '. Úsalos como guía de lo que le funciona.');
      temas.push('tus mejores outfits');
    }
    const cumpl = diario.flatMap((d) => (d.cumplidos || []).map((c) => ({ ...c, ids: d.ids }))).slice(0, 3);
    if (cumpl.length) partes.push('ÚLTIMOS CUMPLIDOS: ' + cumpl.map((c) => (c.ids || []).map((id) => nombre(byId[id])).join(' + ') + (c.nota ? ` ("${c.nota}")` : '')).join('; '));
    // Recibos por devolver
    const dev = armario.filter((x) => x.compraFecha && x.devolverDias && x.compraFecha + x.devolverDias * DIA > Date.now()).slice(0, 4);
    if (dev.length) partes.push('TODAVÍA PUEDE DEVOLVER: ' + dev.map((x) => `${nombre(x)} (${Math.ceil((x.compraFecha + x.devolverDias * DIA - Date.now()) / DIA)} días)`).join(', ') + '. Si no le convence algo de esto, recuérdale que aún puede devolverlo.');
    // Ropa que no usa
    const ultimo = {}; diario.forEach((d) => d.ids.forEach((id) => { if (!ultimo[id] || d.fecha > ultimo[id]) ultimo[id] = d.fecha; }));
    const olvid = armario.filter((x) => ['Arriba', 'Abajo', 'Zapatos', 'Encima'].includes(x.cat) && (!x.estado || x.estado === 'disponible') && ultimo[x.id] && (Date.now() - new Date(ultimo[x.id] + 'T12:00:00')) / DIA > 60).slice(0, 5);
    if (olvid.length) { partes.push('ROPA QUE HACE MESES NO USA (aprovéchala cuando puedas): ' + olvid.map(nombre).join(', ')); sug.push('Arma un outfit con ropa que hace mucho no me pongo'); }
  } catch (e) {}
  return { texto: partes.join('\n'), temas, sugerencias: sug.slice(0, 4) };
}
