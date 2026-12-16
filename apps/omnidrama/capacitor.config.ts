import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.xv1da.omnidramahub',
  appName: 'OmniDrama',
  webDir: 'www',
  server: {
    // The Android shell loads the live AppDeploy app so its backend remains connected.
    url: 'https://omnidrama-dt9ogm.v2.appdeploy.ai',
    cleartext: false,
  },
};

export default config;
