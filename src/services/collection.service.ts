import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase/client";
import type { CollectionItem, CollectionStatus } from "@/types/collection";
import { COLLECTION_STATUSES } from "@/types/collection";

export type CollectionUnsubscribe = () => void;

function requireDb(): Firestore {
  if (typeof window === "undefined") {
    throw new Error("La col·lecció només està disponible al navegador.");
  }
  return getFirebaseDb();
}

function getCollectionRef(userId: string) {
  return collection(requireDb(), "users", userId, "collection");
}

function getCollectionDocRef(userId: string, gameId: string) {
  return doc(requireDb(), "users", userId, "collection", gameId);
}

function assertValidUserId(userId: string): void {
  if (!userId || userId.trim().length === 0) {
    throw new Error("L'identificador d'usuari no és vàlid.");
  }
}

function assertValidGameId(gameId: string): void {
  if (!gameId || gameId.trim().length === 0) {
    throw new Error("L'identificador del videojoc no és vàlid.");
  }
}

export function isValidCollectionStatus(value: unknown): value is CollectionStatus {
  return (
    typeof value === "string" &&
    (COLLECTION_STATUSES as readonly string[]).includes(value)
  );
}

function parseCollectionItem(
  userId: string,
  gameId: string,
  data: Record<string, unknown>,
): CollectionItem {
  const statusValue = data.status;
  const status = isValidCollectionStatus(statusValue) ? statusValue : "pending";

  return {
    gameId: typeof data.gameId === "string" ? data.gameId : gameId,
    userId: typeof data.userId === "string" ? data.userId : userId,
    favorite: typeof data.favorite === "boolean" ? data.favorite : false,
    status,
    createdAt: data.createdAt,
    updatedAt: data.updatedAt,
  };
}

export async function getCollectionItem(
  userId: string,
  gameId: string,
): Promise<CollectionItem | null> {
  assertValidUserId(userId);
  assertValidGameId(gameId);
  const snapshot = await getDoc(getCollectionDocRef(userId, gameId));
  if (!snapshot.exists()) {
    return null;
  }
  return parseCollectionItem(
    userId,
    gameId,
    snapshot.data() as Record<string, unknown>,
  );
}

export async function getUserCollection(userId: string): Promise<CollectionItem[]> {
  assertValidUserId(userId);
  const q = query(getCollectionRef(userId), orderBy("updatedAt", "desc"));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) =>
    parseCollectionItem(userId, item.id, item.data() as Record<string, unknown>),
  );
}

export function subscribeToUserCollection(
  userId: string,
  onItems: (items: CollectionItem[]) => void,
  onError: (error: Error) => void,
): CollectionUnsubscribe {
  assertValidUserId(userId);
  const q = query(getCollectionRef(userId), orderBy("updatedAt", "desc"));
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((item) =>
        parseCollectionItem(userId, item.id, item.data() as Record<string, unknown>),
      );
      onItems(items);
    },
    (error) => {
      onError(error instanceof Error ? error : new Error(String(error)));
    },
  );
}

export function subscribeToCollectionByStatus(
  userId: string,
  status: CollectionStatus,
  onItems: (items: CollectionItem[]) => void,
  onError: (error: Error) => void,
): CollectionUnsubscribe {
  assertValidUserId(userId);
  if (!isValidCollectionStatus(status)) {
    throw new Error("L'estat de la col·lecció no és vàlid.");
  }
  const q = query(
    getCollectionRef(userId),
    where("status", "==", status),
    orderBy("updatedAt", "desc"),
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((item) =>
        parseCollectionItem(userId, item.id, item.data() as Record<string, unknown>),
      );
      onItems(items);
    },
    (error) => {
      onError(error instanceof Error ? error : new Error(String(error)));
    },
  );
}

export async function addToCollection(
  userId: string,
  gameId: string,
): Promise<void> {
  assertValidUserId(userId);
  assertValidGameId(gameId);
  const ref = getCollectionDocRef(userId, gameId);
  const existing = await getDoc(ref);
  if (existing.exists()) {
    throw new Error("Aquest videojoc ja és a la col·lecció.");
  }
  await setDoc(ref, {
    gameId,
    userId,
    favorite: false,
    status: "pending",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

export async function removeFromCollection(
  userId: string,
  gameId: string,
): Promise<void> {
  assertValidUserId(userId);
  assertValidGameId(gameId);
  await deleteDoc(getCollectionDocRef(userId, gameId));
}

export async function toggleFavorite(
  userId: string,
  gameId: string,
  favorite: boolean,
): Promise<void> {
  assertValidUserId(userId);
  assertValidGameId(gameId);
  await updateDoc(getCollectionDocRef(userId, gameId), {
    favorite,
    updatedAt: serverTimestamp(),
  });
}

export async function updateCollectionStatus(
  userId: string,
  gameId: string,
  status: CollectionStatus,
): Promise<void> {
  assertValidUserId(userId);
  assertValidGameId(gameId);
  if (!isValidCollectionStatus(status)) {
    throw new Error("L'estat de la col·lecció no és vàlid.");
  }
  await updateDoc(getCollectionDocRef(userId, gameId), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export function getCollectionErrorMessage(error: unknown): string {
  if (typeof error === "object" && error !== null && "code" in error) {
    const code = String((error as { code?: unknown }).code ?? "");
    switch (code) {
      case "permission-denied":
        return "No tens permisos per accedir a aquesta col·lecció.";
      case "unavailable":
        return "El servei de la col·lecció no està disponible ara mateix. Torna-ho a provar.";
      case "not-found":
        return "No s'ha trobat l'element de la col·lecció.";
      case "already-exists":
        return "Aquest videojoc ja és a la col·lecció.";
      case "resource-exhausted":
        return "S'ha superat el límit de sol·licituds. Torna-ho a provar més tard.";
      default:
        break;
    }
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    const known = [
      "Aquest videojoc ja és a la col·lecció.",
      "L'identificador d'usuari no és vàlid.",
      "L'identificador del videojoc no és vàlid.",
      "L'estat de la col·lecció no és vàlid.",
      "La col·lecció només està disponible al navegador.",
    ];
    if (known.includes(error.message)) {
      return error.message;
    }
  }

  return "S'ha produït un error en gestionar la col·lecció. Torna-ho a provar.";
}
