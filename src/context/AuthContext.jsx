import { createContext, useState, useEffect } from 'react';
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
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
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          const userDocSnapshot = await getDoc(userDocRef);

          if (userDocSnapshot.exists()) {
            const userData = userDocSnapshot.data();
            setUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName || userData.displayName || 'Cliente MR. RABBIT',
              role: userData.role || 'customer',
              phoneNumber: userData.phoneNumber || '',
              shippingAddress: userData.shippingAddress || {},
              createdAt: userData.createdAt,
              updatedAt: userData.updatedAt
            });
          } else {
            const nowIso = new Date().toISOString();
            const defaultUserData = {
              email: firebaseUser.email || '',
              displayName: firebaseUser.displayName || 'Cliente MR. RABBIT',
              role: 'customer',
              phoneNumber: firebaseUser.phoneNumber || '',
              shippingAddress: {},
              createdAt: nowIso,
              updatedAt: nowIso
            };

            await setDoc(userDocRef, defaultUserData);

            setUser({
              uid: firebaseUser.uid,
              ...defaultUserData
            });
          }
        } catch (err) {
          console.error('Error al recuperar el perfil del usuario en Firestore:', err);
          setUser({
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName || 'Cliente MR. RABBIT',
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

  const loginWithGoogle = async () => {
    const userCredential = await signInWithPopup(auth, googleProvider);
    return userCredential.user;
  };

  const loginWithEmail = async (email, password) => {
    const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
    return userCredential.user;
  };

  const registerWithEmail = async (email, password, displayName = '') => {
    const cleanEmail = email.trim();
    const cleanName = displayName.trim() || 'Cliente MR. RABBIT';
    const userCredential = await createUserWithEmailAndPassword(auth, cleanEmail, password);

    try {
      await updateProfile(userCredential.user, { displayName: cleanName });
    } catch (profileErr) {
      console.warn('No se pudo actualizar displayName en Firebase Auth:', profileErr);
    }

    const nowIso = new Date().toISOString();
    const profileDoc = {
      email: cleanEmail,
      displayName: cleanName,
      role: 'customer',
      phoneNumber: '',
      shippingAddress: {},
      createdAt: nowIso,
      updatedAt: nowIso
    };

    try {
      await setDoc(doc(db, 'users', userCredential.user.uid), profileDoc);
    } catch (docErr) {
      console.warn('Perfil inicial sincronizado por listener:', docErr);
    }

    setUser({
      uid: userCredential.user.uid,
      ...profileDoc
    });

    return userCredential.user;
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.error('Error al cerrar sesión:', err);
    }
  };

  const value = {
    user,
    loading,
    loginWithGoogle,
    loginWithEmail,
    registerWithEmail,
    logout
  };

  // Renderiza siempre children para no bloquear toda la tienda pública mientras resuelve Auth
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
