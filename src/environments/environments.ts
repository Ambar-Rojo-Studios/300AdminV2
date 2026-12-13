import { isDevMode } from '@angular/core';

export interface FirebaseEnvironment {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId: string;
  vapidKey: string;
}

export interface AppEnvironment {
  production: boolean;
  apiBaseUrl: string;
  /** Dominio público de la web: canónicas y sitemap. Cambiar aquí al tener dominio propio. */
  siteUrl: string;
  tinymceApiKey: string;
  googleMapsApiKey: string;
  firebase: FirebaseEnvironment;
}

declare global {
  interface Window {
    __env?: Partial<AppEnvironment> & { firebase?: Partial<FirebaseEnvironment> };
  }
}

const defaults: AppEnvironment = {
  production: true,
  apiBaseUrl: 'https://ambarrojo-lugares-backend.yjuutv.easypanel.host',
  siteUrl: 'https://ambarrojo-lugares-front.yjuutv.easypanel.host',
  tinymceApiKey: 'vyd9f6lzy6nuczv9t2fywkmt9eqt1a105vfyi3l36zqqm5u7',
  googleMapsApiKey: 'AIzaSyCWNmsHV-WjD__L5gERIzsZh3983SoFtkg',
  firebase: {
    apiKey: 'AIzaSyAHwZU9K05QST_uX5oNT8LLYbE5nKRwwcY',
    authDomain: 'fir-ar-300lugares.firebaseapp.com',
    projectId: 'fir-ar-300lugares',
    storageBucket: 'fir-ar-300lugares.firebasestorage.app',
    messagingSenderId: '908646719757',
    appId: '1:908646719757:web:ec3a2bf5f201f7541fd044',
    measurementId: 'G-9XDR073PBH',
    vapidKey: 'BOd1R0MRTptxg2GSKrvFFP5ysyuR8nCBVNBUChNuqDZBd8GKBEoMMWKxpXF8DN2cYdPsin4CdVqQ5A69H2E6lsE'
  }
};

const runtimeConfig = typeof window !== 'undefined' ? window.__env : undefined;

/**
 * En localhost siempre pegamos al backend local, aunque runtime-config.js traiga
 * la URL de producción (ese archivo se sirve igual en `ng serve`). Sin esto, el
 * front en desarrollo autentica contra prod y el login con usuarios de prueba falla.
 *
 * El servidor de desarrollo usa también la API local: SSR no tiene window y
 * debe consultar el mismo origen de datos que el navegador. El build de
 * producción conserva su configuración remota.
 */
const LOCAL_HOSTNAMES = ['localhost', '127.0.0.1', '[::1]'];
const isLocalhost = typeof window !== 'undefined' && LOCAL_HOSTNAMES.includes(window.location.hostname);
const isLocalDevelopmentServer = typeof window === 'undefined' && isDevMode();

export const environment: AppEnvironment = {
  ...defaults,
  ...(runtimeConfig || {}),
  ...(isLocalhost || isLocalDevelopmentServer ? { apiBaseUrl: 'http://localhost:8080' } : {}),
  firebase: {
    ...defaults.firebase,
    ...(runtimeConfig?.firebase || {})
  }
};
