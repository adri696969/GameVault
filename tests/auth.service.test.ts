import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "firebase/auth";

const {
  getFirebaseAuthMock,
  googleProviderMock,
  providerSetCustomParametersMock,
  setPersistenceMock,
  signInWithPopupMock,
  signOutMock,
  onAuthStateChangedMock,
} = vi.hoisted(() => {
  const providerSetCustomParametersMock = vi.fn();
  const googleProviderMock = vi.fn(function GoogleAuthProviderMock(this: {
    setCustomParameters: (params: Record<string, string>) => void;
  }) {
    this.setCustomParameters = providerSetCustomParametersMock;
  });

  return {
    getFirebaseAuthMock: vi.fn(),
    googleProviderMock,
    providerSetCustomParametersMock,
    setPersistenceMock: vi.fn(),
    signInWithPopupMock: vi.fn(),
    signOutMock: vi.fn(),
    onAuthStateChangedMock: vi.fn(),
  };
});

vi.mock("@/lib/firebase/client", () => ({
  getFirebaseAuth: getFirebaseAuthMock,
}));

vi.mock("firebase/auth", () => ({
  GoogleAuthProvider: googleProviderMock,
  browserLocalPersistence: { type: "LOCAL" },
  setPersistence: setPersistenceMock,
  signInWithPopup: signInWithPopupMock,
  signOut: signOutMock,
  onAuthStateChanged: onAuthStateChangedMock,
}));

import {
  getAuthErrorMessage,
  mapAuthUser,
  signInWithGoogle,
  signOutUser,
  subscribeToAuthChanges,
} from "@/services/auth.service";

describe("auth.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("mapAuthUser transforma l'usuari de Firebase", () => {
    const user = {
      uid: "uid-1",
      displayName: "Ada Lovelace",
      email: "ada@example.com",
      photoURL: "https://example.com/avatar.png",
    } as unknown as User;

    expect(mapAuthUser(user)).toEqual({
      uid: "uid-1",
      displayName: "Ada Lovelace",
      email: "ada@example.com",
      photoURL: "https://example.com/avatar.png",
    });
  });

  it("getAuthErrorMessage retorna missatges coneguts per codi", () => {
    expect(getAuthErrorMessage({ code: "auth/popup-closed-by-user" })).toContain(
      "tancat la finestra",
    );
    expect(getAuthErrorMessage({ code: "auth/popup-blocked" })).toContain(
      "bloquejat",
    );
    expect(getAuthErrorMessage({ code: "auth/network-request-failed" })).toContain(
      "xarxa",
    );
  });

  it("getAuthErrorMessage retorna un missatge genèric per errors desconeguts", () => {
    expect(getAuthErrorMessage(new Error("boom"))).toBe(
      "No s'ha pogut completar l'operació d'autenticació. Torna-ho a provar.",
    );
  });

  it("signInWithGoogle configura persistència i retorna l'usuari mapejat", async () => {
    const fakeAuth = { name: "auth" };
    const fakeUser = {
      uid: "uid-2",
      displayName: "Nom",
      email: "nom@example.com",
      photoURL: null,
    } as unknown as User;

    getFirebaseAuthMock.mockReturnValue(fakeAuth);
    signInWithPopupMock.mockResolvedValue({ user: fakeUser });
    setPersistenceMock.mockResolvedValue(undefined);

    const result = await signInWithGoogle();

    expect(getFirebaseAuthMock).toHaveBeenCalledTimes(1);
    expect(googleProviderMock).toHaveBeenCalledTimes(1);
    expect(providerSetCustomParametersMock).toHaveBeenCalledWith({
      prompt: "select_account",
    });
    expect(setPersistenceMock).toHaveBeenCalledWith(fakeAuth, { type: "LOCAL" });
    expect(signInWithPopupMock).toHaveBeenCalledTimes(1);
    expect(result).toEqual({
      uid: "uid-2",
      displayName: "Nom",
      email: "nom@example.com",
      photoURL: null,
    });
  });

  it("signOutUser tanca la sessió amb l'auth actual", async () => {
    const fakeAuth = { name: "auth" };
    getFirebaseAuthMock.mockReturnValue(fakeAuth);
    signOutMock.mockResolvedValue(undefined);

    await signOutUser();

    expect(getFirebaseAuthMock).toHaveBeenCalledTimes(1);
    expect(signOutMock).toHaveBeenCalledWith(fakeAuth);
  });

  it("subscribeToAuthChanges notifica canvis d'usuari i errors", () => {
    const fakeAuth = { name: "auth" };
    const unsubscribe = vi.fn();
    const onUser = vi.fn();
    const onError = vi.fn();

    getFirebaseAuthMock.mockReturnValue(fakeAuth);
    onAuthStateChangedMock.mockImplementation((_auth, next, error) => {
      next({
        uid: "uid-3",
        displayName: "Usuari",
        email: "u@example.com",
        photoURL: null,
      } as unknown as User);
      next(null);
      error(new Error("auth fail"));
      return unsubscribe;
    });

    const result = subscribeToAuthChanges(onUser, onError);

    expect(getFirebaseAuthMock).toHaveBeenCalledWith();
    expect(onAuthStateChangedMock).toHaveBeenCalledWith(
      fakeAuth,
      expect.any(Function),
      expect.any(Function),
    );
    expect(onUser).toHaveBeenNthCalledWith(1, {
      uid: "uid-3",
      displayName: "Usuari",
      email: "u@example.com",
      photoURL: null,
    });
    expect(onUser).toHaveBeenNthCalledWith(2, null);
    expect(onError).toHaveBeenCalledWith(expect.any(Error));
    expect(result).toBe(unsubscribe);
  });
});
