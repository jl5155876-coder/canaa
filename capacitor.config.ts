
import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  // CRÍTICO: Debe coincidir con el "package_name" de tu google-services.json
  appId: 'com.greenmaster01', 
  appName: 'CannaCultivo AI',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
