import {
  GoogleAuthProvider,
  browserLocalPersistence,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from "firebase/auth";
import { getFirebaseAuth } from "@/lib/firebase/client";
import type { AuthUser } from "@/types/user";

export type AuthUnsubscribe = () => void;

function requireAuth(): Auth {
  if (typeof window === "undefined") {
    throw new Error("L'autenticació només està disponible al navegador.");
  }
  return getFirebaseAuth();
}

export function mapAuthUser(user: User): AuthUser {
  return {
    uid: user.uid,
    displayName: user.displayName,
    email: user.email,
    photoURL: user.photoURL,
  };
}

export async function signInWithGoogle(): Promise<AuthUser> {
  const auth = requireAuth();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  await setPersistence(auth, browserLocalPersistence);
  const credential = await signInWithPopup(auth, provider);
  return mapAuthUser(credential.user);
}

export async function signOutUser(): Promise<void> {
  const auth = requireAuth();
  await signOut(auth);
}

export function subscribeToAuthChanges(
  onUser: (user: AuthUser | null) => void,
  onError: (error: Error) => void,
): AuthUnsubscribe {
  const auth = requireAuth();
  return onAuthStateChanged(
    auth,
    (user) => {
      onUser(user ? mapAuthUser(user) : null);
    },
    (error) => {
      onError(error instanceof Error ? error : new Error(String(error)));
    },
  );
}

export function getAuthErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code ?? "");
    switch (code) {
      case "auth/popup-closed-by-user":
        return "Has tancat la finestra d'inici de sessió abans de completar el procés.";
      case "auth/cancelled-popup-request":
        return "S'ha cancel·lat la sol·licitud d'inici de sessió.";
      case "auth/popup-blocked":
        return "El navegador ha bloquejat la finestra emergent. Permet les finestres emergents i torna-ho a provar.";
      case "auth/network-request-failed":
        return "Error de xarxa en iniciar sessió. Comprova la connexió i torna-ho a provar.";
      case "auth/unauthorized-domain":
        return "Aquest domini no està autoritzat per a l'autenticació.";
      case "auth/invalid-api-key":
      case "auth/api-key-not-valid.-please-pass-a-valid-api-key.":
        return "La configuració de Firebase no és vàlida.";
      case "auth/internal-error":
        return "S'ha produït un error intern d'autenticació. Torna-ho a provar.";
      default:
        break;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return "No s'ha pogut completar l'operació d'autenticació. Torna-ho a provar.";
  }

  return "S'ha produït un error d'autenticació desconegut.";
}
