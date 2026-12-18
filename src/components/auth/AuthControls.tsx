"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";

export function AuthControls() {
  const { user, loading, error, signIn, signOut, clearError } = useAuth();
  const [pendingAction, setPendingAction] = useState<"sign-in" | "sign-out" | null>(
    null,
  );

  const isBusy = loading || pendingAction !== null;

  async function handleSignIn() {
    setPendingAction("sign-in");
    try {
      await signIn();
    } finally {
      setPendingAction(null);
    }
  }

  async function handleSignOut() {
    setPendingAction("sign-out");
    try {
      await signOut();
    } finally {
      setPendingAction(null);
    }
  }

  return (
    <div className="relative flex items-center gap-2 sm:gap-3">
      <Link
        href="/coleccio"
        className="hidden rounded-lg px-3 py-2 text-sm font-medium text-zinc-200 transition hover:bg-white/5 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 sm:inline-flex"
      >
        La meva col·lecció
      </Link>

      {loading ? (
        <div
          className="h-10 w-28 animate-pulse rounded-xl bg-zinc-800/80"
          aria-label="Carregant sessió"
          aria-hidden="true"
        />
      ) : user ? (
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 rounded-xl border border-white/10 bg-zinc-900/70 px-2 py-1.5 md:flex">
            {user.photoURL ? (
              // eslint-disable-next-line @next/next/no-img-element -- URL remota de perfil controlada per Firebase Auth.
              <img
                src={user.photoURL}
                alt={user.displayName ? `Foto de ${user.displayName}` : "Foto de perfil"}
                width={28}
                height={28}
                className="h-7 w-7 rounded-full object-cover ring-1 ring-violet-400/30"
                referrerPolicy="no-referrer"
              />
            ) : (
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-semibold text-white">
                {(user.displayName ?? user.email ?? "U").charAt(0).toUpperCase()}
              </span>
            )}
            <span className="max-w-36 truncate text-sm text-zinc-200">
              {user.displayName ?? user.email ?? "Usuari"}
            </span>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isBusy}
            className="rounded-xl border border-violet-400/30 px-3 py-2 text-sm font-medium text-violet-100 transition hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pendingAction === "sign-out" ? "Sortint..." : "Tanca sessió"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleSignIn}
          disabled={isBusy}
          className="rounded-xl bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pendingAction === "sign-in" ? "Iniciant..." : "Inicia sessió amb Google"}
        </button>
      )}

      {error ? (
        <div
          role="alert"
          className="absolute right-0 top-full z-30 mt-2 w-72 max-w-[calc(100vw-2rem)] rounded-xl border border-red-500/30 bg-zinc-900 p-3 text-sm text-red-200 shadow-xl"
        >
          <p>{error}</p>
          <button
            type="button"
            onClick={clearError}
            className="mt-2 text-xs font-medium text-zinc-300 underline underline-offset-2 hover:text-white"
          >
            Tanca missatge
          </button>
        </div>
      ) : null}
    </div>
  );
}
