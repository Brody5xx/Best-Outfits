// 📱 Widget de la pantalla de inicio: "Outfit de hoy"
import React from 'react';
import { FlexWidget, TextWidget } from 'react-native-android-widget';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { leerArmario, leer, KEY_DIARIO, hoyStr, queMePongo, climaDe } from './armario';

const K = 'widget:hoy';

export function WidgetHoy({ datos }) {
  const d = datos || {};
  return (
    <FlexWidget clickAction="OPEN_APP" clickActionData={{ ir: 'armario' }} style={{ height: 'match_parent', width: 'match_parent', backgroundColor: '#2B1E16', borderRadius: 22, padding: 14, flexDirection: 'column' }}>
      <FlexWidget style={{ flexDirection: 'row', alignItems: 'center', width: 'match_parent' }}>
        <TextWidget text="☀️ Outfit de hoy" style={{ fontSize: 15, color: '#C9A24A', fontWeight: 'bold' }} />
        <FlexWidget style={{ flex: 1 }} />
        {d.nota != null ? <TextWidget text={`${d.nota}/10`} style={{ fontSize: 14, color: '#F7F2E8', fontWeight: 'bold' }} /> : null}
      </FlexWidget>
      {d.piezas && d.piezas.length ? (
        d.piezas.slice(0, 4).map((p, i) => (
          <FlexWidget key={i} style={{ flexDirection: 'row', alignItems: 'center', marginTop: 6 }}>
            <FlexWidget style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: /^#[0-9a-fA-F]{6}$/.test(p.hex || '') ? p.hex : '#B9B2A6', borderWidth: 1, borderColor: '#F7F2E8' }} />
            <TextWidget text={`  ${p.cat}: ${p.nombre}`} style={{ fontSize: 13, color: '#F7F2E8' }} maxLines={1} truncate="END" />
          </FlexWidget>
        ))
      ) : (
        <TextWidget text="Agrega ropa a tu armario y aquí verás qué ponerte cada día." style={{ fontSize: 13, color: '#F7F2E8', marginTop: 8 }} />
      )}
      <FlexWidget style={{ flex: 1 }} />
      <TextWidget text={d.extra || 'Toca para abrir Best Outfits'} style={{ fontSize: 11, color: '#CBBBA4' }} maxLines={1} truncate="END" />
    </FlexWidget>
  );
}

// Arma (o reutiliza) el outfit de hoy con la ropa del armario
export async function datosDeHoy(forzar) {
  const hoy = hoyStr();
  try {
    const g = JSON.parse((await AsyncStorage.getItem(K)) || 'null');
    if (!forzar && g && g.fecha === hoy) return g;
  } catch (e) {}
  const items = await leerArmario();
  const diario = await leer(KEY_DIARIO, []);
  const clima = await leer('clima:ultimo', null);
  const dow = new Date().getDay();
  const o = queMePongo(items, dow === 0 || dow === 6 ? 'casual' : 'trabajo', climaDe(clima ? clima.max : null).k, {}, diario);
  const datos = o ? { fecha: hoy, nota: o.rev.nota, piezas: o.piezas.map((p) => ({ cat: p.cat, nombre: p.nombre || p.color, hex: p.hex })), extra: clima && clima.max != null ? `Máxima ${clima.max}°C · Toca para ver más` : undefined } : { fecha: hoy, piezas: [] };
  await AsyncStorage.setItem(K, JSON.stringify(datos));
  return datos;
}

// Lo llama la app cuando eliges outfit en "¿Qué me pongo hoy?"
export async function guardarParaWidget(piezas, nota) {
  const datos = { fecha: hoyStr(), nota, piezas: piezas.map((p) => ({ cat: p.cat, nombre: p.nombre || p.color, hex: p.hex })) };
  await AsyncStorage.setItem(K, JSON.stringify(datos));
  try {
    const { requestWidgetUpdate } = require('react-native-android-widget');
    await requestWidgetUpdate({ widgetName: 'OutfitHoy', renderWidget: () => <WidgetHoy datos={datos} />, widgetNotFound: () => {} });
  } catch (e) {}
}

export async function widgetTaskHandler(props) {
  switch (props.widgetAction) {
    case 'WIDGET_ADDED':
    case 'WIDGET_UPDATE':
    case 'WIDGET_RESIZED': {
      const datos = await datosDeHoy(false);
      props.renderWidget(<WidgetHoy datos={datos} />);
      break;
    }
    default:
      break;
  }
}
