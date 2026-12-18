"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/hooks/useAuth";
import {
  addToCollection,
  getCollectionErrorMessage,
  getCollectionItem,
  removeFromCollection,
} from "@/services/collection.service";

interface CollectionActionsProps {
  gameId: string;
}

type ActionState = "idle" | "working" | "loading";

export function CollectionActions({ gameId }: CollectionActionsProps) {
  const { user, loading: authLoading } = useAuth();
  const [inCollection, setInCollection] = useState<boolean | null>(null);
  const [state, setState] = useState<ActionState>("loading");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      if (authLoading) {
        return;
      }
      if (!user) {
        if (active) {
          setInCollection(null);
          setState("idle");
        }
        return;
      }
      setState("loading");
      setError(null);
      try {
        const item = await getCollectionItem(user.uid, gameId);
        if (active) {
          setInCollection(Boolean(item));
        }
      } catch (e) {
        if (active) {
          setError(getCollectionErrorMessage(e));
        }
      } finally {
        if (active) {
          setState("idle");
        }
      }
    }

    void load();
    return () => {
      active = false;
    };
  }, [authLoading, user, gameId]);

  async function handleAdd() {
    if (!user) return;
    setState("working");
    setError(null);
    setMessage(null);
    try {
      await addToCollection(user.uid, gameId);
      setInCollection(true);
      setMessage("Videojoc afegit a la teva col·lecció.");
    } catch (e) {
      setError(getCollectionErrorMessage(e));
    } finally {
      setState("idle");
    }
  }

  async function handleRemove() {
    if (!user) return;
    setState("working");
    setError(null);
    setMessage(null);
    try {
      await removeFromCollection(user.uid, gameId);
      setInCollection(false);
      setMessage("Videojoc eliminat de la col·lecció.");
    } catch (e) {
      setError(getCollectionErrorMessage(e));
    } finally {
      setState("idle");
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-black/20 p-6">
      <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
        La teva col·lecció
      </h2>

      {authLoading || state === "loading" ? (
        <p className="mt-4 text-sm text-zinc-400">Comprovant la col·lecció...</p>
      ) : !user ? (
        <div className="mt-4 space-y-3">
          <p className="text-sm text-zinc-300">
            Inicia sessió per afegir aquest videojoc a la teva col·lecció.
          </p>
          <Link
            href="/coleccio"
            className="inline-flex rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            Anar a la col·lecció
          </Link>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          {inCollection ? (
            <>
              <p className="text-sm text-emerald-200">
                Aquest videojoc ja és a la teva col·lecció.
              </p>
              <div className="flex flex-wrap gap-2">
                <Link
                  href="/coleccio"
                  className="inline-flex rounded-lg border border-violet-400/30 px-4 py-2 text-sm font-medium text-violet-100 transition hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                >
                  Veure col·lecció
                </Link>
                <button
                  type="button"
                  onClick={() => void handleRemove()}
                  disabled={state === "working"}
                  className="inline-flex rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-200 transition hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {state === "working" ? "Eliminant..." : "Elimina de la col·lecció"}
                </button>
              </div>
            </>
          ) : (
            <>
              <p className="text-sm text-zinc-300">
                Guarda aquest videojoc per fer-ne seguiment.
              </p>
              <button
                type="button"
                onClick={() => void handleAdd()}
                disabled={state === "working"}
                className="inline-flex rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {state === "working" ? "Afegint..." : "Afegeix a la col·lecció"}
              </button>
            </>
          )}
        </div>
      )}

      {message ? (
        <p className="mt-3 text-sm text-emerald-200" role="status">
          {message}
        </p>
      ) : null}
      {error ? (
        <p className="mt-3 text-sm text-red-200" role="alert">
          {error}
        </p>
      ) : null}
    </section>
  );
}
