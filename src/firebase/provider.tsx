'use client';

import React, { DependencyList, createContext, useContext, ReactNode, useMemo, useState, useEffect } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Firestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { Auth, User, onAuthStateChanged, getRedirectResult, GoogleAuthProvider, linkWithCredential, AuthErrorCodes, signInWithCredential } from 'firebase/auth';
import { FirebaseStorage } from 'firebase/storage';
import { Database } from 'firebase/database';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener'
import { useRouter } from 'next/navigation';

interface FirebaseProviderProps {
  children: ReactNode;
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
  database: Database;
}

// Internal state for user authentication
interface UserAuthState {
  user: User | null;
  isUserLoading: boolean;
  isRedirectResultLoading: boolean;
  userError: Error | null;
}

// Combined state for the Firebase context
export interface FirebaseContextState {
  areServicesAvailable: boolean; // True if core services (app, firestore, auth instance) are provided
  firebaseApp: FirebaseApp | null;
  firestore: Firestore | null;
  auth: Auth | null; // The Auth service instance
  storage: FirebaseStorage | null;
  database: Database | null;
  // User authentication state
  user: User | null;
  isUserLoading: boolean; // True during initial auth check
  isRedirectResultLoading: boolean; // True while processing redirect result
  userError: Error | null; // Error from auth listener
}

// Return type for useFirebase()
export interface FirebaseServicesAndUser {
  firebaseApp: FirebaseApp;
  firestore: Firestore;
  auth: Auth;
  storage: FirebaseStorage;
  database: Database;
  user: User | null;
  isUserLoading: boolean;
  isRedirectResultLoading: boolean;
  userError: Error | null;
}

// Return type for useUser() - specific to user auth state
export interface UserHookResult { // Renamed from UserAuthHookResult for consistency if desired, or keep as UserAuthHookResult
  user: User | null;
  isUserLoading: boolean;
  isRedirectResultLoading: boolean;
  userError: Error | null;
}

// React Context
export const FirebaseContext = createContext<FirebaseContextState | undefined>(undefined);

// Function to create user document if it doesn't exist
const ensureUserDocument = async (firestore: Firestore, user: User) => {
    const userDocRef = doc(firestore, 'users', user.uid);
    const userDoc = await getDoc(userDocRef);

    if (!userDoc.exists()) {
        const email = user.email || '';
        const name = user.displayName || email.split('@')[0];
        const username = name.toLowerCase().replace(/[^a-z0-9]/g, '');

        try {
            await setDoc(userDocRef, {
                id: user.uid,
                email: user.email,
                name: name,
                username: username,
                bio: `Ciao, sono ${name}!`,
                followers: [],
                following: [],
                avatarId: `avatar-${(Math.floor(Math.random() * 4) + 1)}`,
                avatarUrl: user.photoURL || null,
            }, { merge: true });
        } catch (error) {
            console.error("Errore nella creazione del documento utente:", error);
        }
    }
};


/**
 * FirebaseProvider manages and provides Firebase services and user authentication state.
 */
export const FirebaseProvider: React.FC<FirebaseProviderProps> = ({
  children,
  firebaseApp,
  firestore,
  auth,
  storage,
  database,
}) => {
  const [userAuthState, setUserAuthState] = useState<UserAuthState>({
    user: null,
    isUserLoading: true, // Start loading until first auth event
    isRedirectResultLoading: true, // Also start loading for redirect result
    userError: null,
  });

  // Effect to subscribe to Firebase auth state changes
  useEffect(() => {
    if (!auth || !firestore) { // If no Auth service instance, cannot determine user state
      setUserAuthState({ user: null, isUserLoading: false, isRedirectResultLoading: false, userError: new Error("Servizio di autenticazione o Firestore non fornito.") });
      return;
    }

    // Handle Google Sign In redirect result first
    getRedirectResult(auth)
      .then((result) => {
        // This will be null if there's no redirect result
        if (result && result.user) {
          // User has successfully signed in with Google.
          // The onAuthStateChanged listener will handle the user object update.
          // We can also ensure the user document exists here.
          ensureUserDocument(firestore, result.user);
        }
      })
      .catch((error) => {
        // Handle account linking if the user already exists with a different credential
        if (error.code === AuthErrorCodes.ACCOUNT_EXISTS) {
          const pendingCred = GoogleAuthProvider.credentialFromError(error);
          const email = error.customData.email;
          if (email && pendingCred) {
             // In a real app, you would prompt for the password.
             // For now, we'll log and let the user sign in with their original method.
             console.warn(`L'utente con email ${email} esiste già. Per collegare gli account, accedi prima con il tuo metodo originale.`);
          }
        } else {
          console.error("FirebaseProvider: errore getRedirectResult:", error);
          setUserAuthState(prevState => ({ ...prevState, userError: error }));
        }
      }).finally(() => {
        // Finished processing the redirect, whether it succeeded or failed.
        setUserAuthState(prevState => ({ ...prevState, isRedirectResultLoading: false }));
      });


    const unsubscribe = onAuthStateChanged(
      auth,
      (firebaseUser) => { // Auth state determined
        if (firebaseUser) {
          ensureUserDocument(firestore, firebaseUser);
        }
        setUserAuthState(prevState => ({ ...prevState, user: firebaseUser, isUserLoading: false }));
      },
      (error) => { // Auth listener error
        console.error("FirebaseProvider: errore onAuthStateChanged:", error);
        setUserAuthState({ user: null, isUserLoading: false, isRedirectResultLoading: false, userError: error });
      }
    );

    return () => unsubscribe(); // Cleanup
  }, [auth, firestore]); // Depends on the auth instance

  // Memoize the context value
  const contextValue = useMemo((): FirebaseContextState => {
    const servicesAvailable = !!(firebaseApp && firestore && auth && storage && database);
    return {
      areServicesAvailable: servicesAvailable,
      firebaseApp: servicesAvailable ? firebaseApp : null,
      firestore: servicesAvailable ? firestore : null,
      auth: servicesAvailable ? auth : null,
      storage: servicesAvailable ? storage : null,
      database: servicesAvailable ? database : null,
      ...userAuthState,
    };
  }, [firebaseApp, firestore, auth, storage, database, userAuthState]);

  return (
    <FirebaseContext.Provider value={contextValue}>
      <FirebaseErrorListener />
      {children}
    </FirebaseContext.Provider>
  );
};

/**
 * Hook to access core Firebase services and user authentication state.
 * Throws error if core services are not available or used outside provider.
 */
export const useFirebase = (): FirebaseServicesAndUser => {
  const context = useContext(FirebaseContext);

  if (context === undefined) {
    throw new Error('useFirebase deve essere usato all\'interno di un FirebaseProvider.');
  }

  if (!context.areServicesAvailable || !context.firebaseApp || !context.firestore || !context.auth || !context.storage || !context.database) {
    throw new Error('Servizi principali di Firebase non disponibili. Controlla le props di FirebaseProvider.');
  }

  return {
    firebaseApp: context.firebaseApp,
    firestore: context.firestore,
    auth: context.auth,
    storage: context.storage,
    database: context.database,
    user: context.user,
    isUserLoading: context.isUserLoading,
    isRedirectResultLoading: context.isRedirectResultLoading,
    userError: context.userError,
  };
};

/** Hook to access Firebase Auth instance. */
export const useAuth = (): Auth => {
  const { auth } = useFirebase();
  return auth;
};

/** Hook to access Firestore instance. */
export const useFirestore = (): Firestore => {
  const { firestore } = useFirebase();
  return firestore;
};

/** Hook to access Firebase Storage instance. */
export const useStorage = (): FirebaseStorage => {
  const { storage } = useFirebase();
  return storage;
};

/** Hook to access Firebase App instance. */
export const useFirebaseApp = (): FirebaseApp => {
  const { firebaseApp } = useFirebase();
  return firebaseApp;
};

/** Hook to access Realtime Database instance. */
export const useDatabase = (): Database => {
    const { database } = useFirebase();
    return database;
};

type MemoFirebase <T> = T & {__memo?: boolean};

export function useMemoFirebase<T>(factory: () => T, deps: DependencyList): T | (MemoFirebase<T>) {
  const memoized = useMemo(factory, deps);
  
  if(typeof memoized !== 'object' || memoized === null) return memoized;
  (memoized as MemoFirebase<T>).__memo = true;
  
  return memoized;
}

/**
 * Hook specifically for accessing the authenticated user's state.
 * This provides the User object, loading status, and any auth errors.
 * @returns {UserHookResult} Object with user, isUserLoading, userError.
 */
export const useUser = (): UserHookResult => {
  const { user, isUserLoading, isRedirectResultLoading, userError } = useFirebase();
  return { user, isUserLoading, isRedirectResultLoading, userError };
};

export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { user, isUserLoading, isRedirectResultLoading } = useUser();
  const router = useRouter();

  const isLoading = isUserLoading || isRedirectResultLoading;

  useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p>Caricamento...</p>
      </div>
    );
  }

  return <>{children}</>;
}
