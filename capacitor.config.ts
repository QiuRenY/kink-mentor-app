import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.kinkmentor.app',
  appName: 'Kink Mentor',
  webDir: 'out',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    // Future: add Capacitor plugins for native features
  },
};

export default config;
