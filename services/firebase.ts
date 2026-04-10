
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { getAuth, signInAnonymously, onAuthStateChanged } from 'firebase/auth';

// Configuración actualizada con la API Key correcta para clientes Web/Android
const firebaseConfig = {
  apiKey: "AIzaSyCPjuOup4JM-C0A2UIy8b2_JMwy_p4jELY", 
  authDomain: "greenmaster-66c20.firebaseapp.com",
  databaseURL: "https://greenmaster-66c20-default-rtdb.firebaseio.com",
  projectId: "greenmaster-66c20",
  storageBucket: "greenmaster-66c20.firebasestorage.app",
  messagingSenderId: "161982126688",
  appId: "1:161982126688:android:a61dc19914b9cf53cbc105"
};

let app;
let db: any = undefined; 
let auth: any = undefined;

try {
    // Inicialización segura para evitar duplicados en Hot Reload
    if (getApps().length === 0) {
        app = initializeApp(firebaseConfig);
    } else {
        app = getApp();
    }
    
    db = getDatabase(app);
    auth = getAuth(app);
    
} catch (error) {
    console.error("Error inicializando Firebase:", error);
}

export { db, auth };

// Iniciar sesión anónima de forma segura
export const initAuth = () => {
    if (!auth) {
        console.warn("Firebase Auth no está disponible.");
        return;
    }

    try {
        onAuthStateChanged(auth, (user: any) => {
            if (!user) {
                console.log("Iniciando sesión anónima en Firebase...");
                signInAnonymously(auth).catch((error: any) => {
                    console.warn("Error Auth Anónimo:", error.message);
                });
            } else {
                console.log("Online - UID:", user.uid);
            }
        });
    } catch (e) {
        console.warn("Error en listener de Auth:", e);
    }
};
