"use client";

import { useAuth } from "@/hooks/useAuth";
import { CollectionManager } from "@/components/collection/CollectionManager";

export function CollectionPageClient() {
  const { user, loading, signIn, error, clearError } = useAuth();

  if (loading) {
    return (
      <main className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <div className="animate-pulse rounded-3xl border border-white/10 bg-zinc-900/60 p-8 sm:p-10">
          <div className="h-6 w-32 rounded-full bg-zinc-800" />
          <div className="mt-6 h-10 w-72 max-w-full rounded-lg bg-zinc-800" />
          <div className="mt-4 h-4 w-full max-w-xl rounded bg-zinc-800" />
          <div className="mt-8 h-24 rounded-2xl bg-zinc-800/80" />
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="rounded-3xl border border-violet-500/20 bg-zinc-900/70 p-8 text-center shadow-2xl shadow-black/30 sm:p-10">
          <p className="inline-flex rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-violet-200 uppercase">
            Accés privat
          </p>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            Inicia sessió per veure la teva col·lecció
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-base leading-7 text-zinc-300">
            La col·lecció personal és privada. Inicia sessió amb Google per
            gestionar els teus videojocs i desar el teu progrés.
          </p>
          {error ? (
            <div
              role="alert"
              className="mx-auto mt-6 max-w-xl rounded-xl border border-red-500/30 bg-red-950/20 px-4 py-3 text-sm text-red-200"
            >
              <p>{error}</p>
              <button
                type="button"
                onClick={clearError}
                className="mt-2 text-xs font-medium underline underline-offset-2"
              >
                Tanca missatge
              </button>
            </div>
          ) : null}
          <div className="mt-8">
            <button
              type="button"
              onClick={() => void signIn()}
              className="inline-flex items-center rounded-xl bg-violet-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            >
              Inicia sessió amb Google
            </button>
          </div>
        </section>
      </main>
    );
  }

  return <CollectionManager user={user} />;
}
