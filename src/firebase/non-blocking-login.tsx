'use client';
import {
  Auth, // Import Auth type for type hinting
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithRedirect,
  // Assume getAuth and app are initialized elsewhere
} from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { getSdks } from '@/firebase';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  // CRITICAL: Call signInAnonymously directly. Do NOT use 'await signInAnonymously(...)'.
  signInAnonymously(authInstance);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): void {
  const { firestore } = getSdks(authInstance.app);
  // CRITICAL: Call createUserWithEmailAndPassword directly. Do NOT use 'await createUserWithEmailAndPassword(...)'.
  createUserWithEmailAndPassword(authInstance, email, password)
    .then(userCredential => {
        // User created, now create their document in Firestore.
        const user = userCredential.user;
        const userDocRef = doc(firestore, 'users', user.uid);
        const name = user.displayName || email.split('@')[0];
        const username = name.toLowerCase().replace(/[^a-z0-9]/g, '');

        setDoc(userDocRef, {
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
    })
    .catch(error => {
        console.error("Errore durante la registrazione e la creazione del documento utente:", error);
    });
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): void {
  // CRITICAL: Call signInWithEmailAndPassword directly. Do NOT use 'await signInWithEmailAndPassword(...)'.
  signInWithEmailAndPassword(authInstance, email, password);
  // Code continues immediately. Auth state change is handled by onAuthStateChanged listener.
}

/** Initiate Google sign-in (non-blocking). */
export function initiateGoogleSignIn(authInstance: Auth): void {
  const provider = new GoogleAuthProvider();
  // CRITICAL: Call signInWithRedirect directly. Do NOT use 'await signInWithRedirect(...)'.
  signInWithRedirect(authInstance, provider);
}
