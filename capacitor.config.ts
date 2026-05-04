import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.qhaleelahmad.statusserver',
  appName: 'Status Server',
  webDir: 'out', // Wannan ya dace da foldar da Next.js zai samar
  server: {
    androidScheme: 'https'
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      backgroundColor: "#ffffff",
      showSpinner: false,
      androidScaleType: "CENTER_CROP"
    },
    LocalNotifications: {
      smallIcon: "ic_stat_icon_config_sample",
      iconColor: "#00CC52",
      sound: "beep.wav"
    }
  }
};

export default config;
