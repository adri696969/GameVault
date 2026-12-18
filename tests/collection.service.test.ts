import { beforeEach, describe, expect, it, vi } from "vitest";

const {
  getFirebaseDbMock,
  collectionMock,
  docMock,
  getDocMock,
  getDocsMock,
  setDocMock,
  updateDocMock,
  deleteDocMock,
  onSnapshotMock,
  queryMock,
  whereMock,
  orderByMock,
  serverTimestampMock,
} = vi.hoisted(() => {
  return {
    getFirebaseDbMock: vi.fn(),
    collectionMock: vi.fn(),
    docMock: vi.fn(),
    getDocMock: vi.fn(),
    getDocsMock: vi.fn(),
    setDocMock: vi.fn(),
    updateDocMock: vi.fn(),
    deleteDocMock: vi.fn(),
    onSnapshotMock: vi.fn(),
    queryMock: vi.fn(),
    whereMock: vi.fn(),
    orderByMock: vi.fn(),
    serverTimestampMock: vi.fn(() => ({ __serverTimestamp: true })),
  };
});

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseDb: getFirebaseDbMock,
}));

vi.mock("firebase/firestore", () => ({
  collection: collectionMock,
  doc: docMock,
  getDoc: getDocMock,
  getDocs: getDocsMock,
  setDoc: setDocMock,
  updateDoc: updateDocMock,
  deleteDoc: deleteDocMock,
  onSnapshot: onSnapshotMock,
  query: queryMock,
  where: whereMock,
  orderBy: orderByMock,
  serverTimestamp: serverTimestampMock,
}));

import {
  addToCollection,
  getCollectionErrorMessage,
  getCollectionItem,
  getUserCollection,
  isValidCollectionStatus,
  removeFromCollection,
  subscribeToCollectionByStatus,
  subscribeToUserCollection,
  toggleFavorite,
  updateCollectionStatus,
} from "@/services/collection.service";

describe("collection.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    getFirebaseDbMock.mockReturnValue({ name: "db" });
    collectionMock.mockReturnValue({ path: "users/u1/collection" });
    docMock.mockReturnValue({ path: "users/u1/collection/g1" });
    queryMock.mockImplementation((...args: unknown[]) => ({ args }));
    whereMock.mockImplementation((...args: unknown[]) => ({ where: args }));
    orderByMock.mockImplementation((...args: unknown[]) => ({ orderBy: args }));
  });

  it("valida estats de col·lecció", () => {
    expect(isValidCollectionStatus("pending")).toBe(true);
    expect(isValidCollectionStatus("playing")).toBe(true);
    expect(isValidCollectionStatus("completed")).toBe(true);
    expect(isValidCollectionStatus("other")).toBe(false);
    expect(isValidCollectionStatus(null)).toBe(false);
  });

  it("getCollectionItem retorna null si no existeix", async () => {
    getDocMock.mockResolvedValue({ exists: () => false });

    const result = await getCollectionItem("u1", "g1");

    expect(docMock).toHaveBeenCalledWith({ name: "db" }, "users", "u1", "collection", "g1");
    expect(result).toBeNull();
  });

  it("getCollectionItem retorna l'element mapejat", async () => {
    getDocMock.mockResolvedValue({
      exists: () => true,
      id: "g1",
      data: () => ({
        gameId: "g1",
        userId: "u1",
        favorite: true,
        status: "playing",
        createdAt: "t1",
        updatedAt: "t2",
      }),
    });

    const result = await getCollectionItem("u1", "g1");

    expect(result).toEqual({
      gameId: "g1",
      userId: "u1",
      favorite: true,
      status: "playing",
      createdAt: "t1",
      updatedAt: "t2",
    });
  });

  it("getUserCollection retorna els elements de l'usuari", async () => {
    getDocsMock.mockResolvedValue({
      docs: [
        {
          id: "g1",
          data: () => ({ gameId: "g1", userId: "u1", favorite: false, status: "pending" }),
        },
      ],
    });

    const result = await getUserCollection("u1");

    expect(collectionMock).toHaveBeenCalledWith({ name: "db" }, "users", "u1", "collection");
    expect(orderByMock).toHaveBeenCalledWith("updatedAt", "desc");
    expect(queryMock).toHaveBeenCalled();
    expect(result).toHaveLength(1);
    expect(result[0]?.gameId).toBe("g1");
  });

  it("addToCollection crea un document amb timestamps de servidor", async () => {
    getDocMock.mockResolvedValue({ exists: () => false });
    setDocMock.mockResolvedValue(undefined);

    await addToCollection("u1", "g1");

    expect(setDocMock).toHaveBeenCalledWith(
      { path: "users/u1/collection/g1" },
      {
        gameId: "g1",
        userId: "u1",
        favorite: false,
        status: "pending",
        createdAt: { __serverTimestamp: true },
        updatedAt: { __serverTimestamp: true },
      },
    );
  });

  it("addToCollection evita duplicats", async () => {
    getDocMock.mockResolvedValue({ exists: () => true });

    await expect(addToCollection("u1", "g1")).rejects.toThrow(
      "Aquest videojoc ja és a la col·lecció.",
    );
    expect(setDocMock).not.toHaveBeenCalled();
  });

  it("removeFromCollection elimina el document", async () => {
    deleteDocMock.mockResolvedValue(undefined);

    await removeFromCollection("u1", "g1");

    expect(deleteDocMock).toHaveBeenCalledWith({ path: "users/u1/collection/g1" });
  });

  it("toggleFavorite actualitza el favorit i updatedAt", async () => {
    updateDocMock.mockResolvedValue(undefined);

    await toggleFavorite("u1", "g1", true);

    expect(updateDocMock).toHaveBeenCalledWith(
      { path: "users/u1/collection/g1" },
      { favorite: true, updatedAt: { __serverTimestamp: true } },
    );
  });

  it("updateCollectionStatus actualitza l'estat i updatedAt", async () => {
    updateDocMock.mockResolvedValue(undefined);

    await updateCollectionStatus("u1", "g1", "completed");

    expect(updateDocMock).toHaveBeenCalledWith(
      { path: "users/u1/collection/g1" },
      { status: "completed", updatedAt: { __serverTimestamp: true } },
    );
  });

  it("updateCollectionStatus rebutja estats no vàlids", async () => {
    await expect(
      updateCollectionStatus("u1", "g1", "invalid" as never),
    ).rejects.toThrow("L'estat de la col·lecció no és vàlid.");
    expect(updateDocMock).not.toHaveBeenCalled();
  });

  it("subscribeToUserCollection retorna unsubscribe i mapeja dades", () => {
    const unsubscribe = vi.fn();
    const onItems = vi.fn();
    const onError = vi.fn();

    onSnapshotMock.mockImplementation((_q, next) => {
      next({
        docs: [
          {
            id: "g2",
            data: () => ({ gameId: "g2", userId: "u1", favorite: false, status: "completed" }),
          },
        ],
      });
      return unsubscribe;
    });

    const result = subscribeToUserCollection("u1", onItems, onError);

    expect(onSnapshotMock).toHaveBeenCalled();
    expect(onItems).toHaveBeenCalledWith([
      expect.objectContaining({ gameId: "g2", status: "completed", userId: "u1" }),
    ]);
    expect(result).toBe(unsubscribe);
  });

  it("subscribeToCollectionByStatus filtra per estat", () => {
    const unsubscribe = vi.fn();
    onSnapshotMock.mockReturnValue(unsubscribe);

    const result = subscribeToCollectionByStatus("u1", "playing", vi.fn(), vi.fn());

    expect(whereMock).toHaveBeenCalledWith("status", "==", "playing");
    expect(result).toBe(unsubscribe);
  });

  it("getCollectionErrorMessage mapeja errors coneguts", () => {
    expect(getCollectionErrorMessage({ code: "permission-denied" })).toContain("permisos");
    expect(getCollectionErrorMessage({ code: "unavailable" })).toContain("no està disponible");
    expect(getCollectionErrorMessage(new Error("Aquest videojoc ja és a la col·lecció."))).toBe(
      "Aquest videojoc ja és a la col·lecció.",
    );
    expect(getCollectionErrorMessage(new Error("x"))).toContain("error");
  });
});
