import { createContext, useState, useEffect } from 'react';
import { 
  signInWithPopup,
  signOut, 
  onAuthStateChanged
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../services/firebase';

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Escucha en tiempo real del estado de autenticación de Firebase
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          // Consultar el perfil de usuario extendido en Firestore
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnapshot = await getDoc(userDocRef);
          
          if (userDocSnapshot.exists()) {
            const userData = userDocSnapshot.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || userData.displayName,
              role: userData.role || 'customer',
              phoneNumber: userData.phoneNumber || '',
              shippingAddress: userData.shippingAddress || {},
              createdAt: userData.createdAt,
              updatedAt: userData.updatedAt
            });
          } else {
            // Si el documento de usuario no existe, se trata de un nuevo registro con Google.
            const defaultUserData = {
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || 'Usuario de MR. RABBIT',
              role: 'customer',
              phoneNumber: firebaseUser.phoneNumber || '',
              shippingAddress: {},
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            
            await setDoc(userDocRef, defaultUserData);
            
            setUser({
              uid: firebaseUser.uid,
              ...defaultUserData
            });
          }
        } catch (err) {
          console.error("Error al recuperar el perfil del usuario en Firestore:", err);
          // Fallback seguro si hay errores de conexión o reglas de Firestore desactivadas temporalmente
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            role: 'customer'
          });
        }
      } else {
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Inicio de sesión usando ventana emergente de Google.
  // No se toca `loading`: el Provider oculta a sus hijos mientras carga, y hacerlo aquí
  // desmontaría el Router a mitad del login (la navegación posterior se perdería).
  // `onAuthStateChanged` actualiza `user` (con su rol) en cuanto termina el popup.
  const loginWithGoogle = async () => {
    const userCredential = await signInWithPopup(auth, googleProvider);
    return userCredential.user;
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error("Error al cerrar sesión:", err);
    }
  };

  const value = {
    user,
    loading,
    loginWithGoogle,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
}
