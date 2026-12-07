// Une los modelos de ML Kit que piden la cámara (barcode_ui) y quitar fondo (subject_segment)
const { withAndroidManifest } = require('@expo/config-plugins');

module.exports = function conMlkit(config) {
  return withAndroidManifest(config, (c) => {
    const m = c.modResults.manifest;
    m.$ = m.$ || {};
    m.$['xmlns:tools'] = m.$['xmlns:tools'] || 'http://schemas.android.com/tools';
    const app = m.application[0];
    app['meta-data'] = (app['meta-data'] || []).filter((x) => x.$['android:name'] !== 'com.google.mlkit.vision.DEPENDENCIES');
    app['meta-data'].push({ $: { 'android:name': 'com.google.mlkit.vision.DEPENDENCIES', 'android:value': 'barcode_ui,subject_segment', 'tools:replace': 'android:value' } });
    return c;
  });
};
