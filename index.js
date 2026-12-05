import { registerRootComponent } from 'expo';
import { registerWidgetTaskHandler } from 'react-native-android-widget';

import App from './App';
import { widgetTaskHandler } from './src/widget';

registerRootComponent(App);
// 📱 Widget "Outfit de hoy" en la pantalla de inicio
registerWidgetTaskHandler(widgetTaskHandler);
