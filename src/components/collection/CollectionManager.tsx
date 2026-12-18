"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { AuthUser } from "@/types/user";
import type { CollectionStatus } from "@/types/collection";
import { COLLECTION_STATUSES } from "@/types/collection";
import { getGameById } from "@/services/catalog.service";
import {
  getCollectionErrorMessage,
  removeFromCollection,
  subscribeToUserCollection,
  toggleFavorite,
  updateCollectionStatus,
} from "@/services/collection.service";

interface CollectionManagerProps {
  user: AuthUser;
}

interface Notice {
  type: "success" | "error";
  text: string;
}

const STATUS_LABELS: Record<CollectionStatus, string> = {
  pending: "Pendent",
  playing: "Jugant",
  completed: "Completat",
};

const STATUS_STYLES: Record<CollectionStatus, string> = {
  pending: "bg-amber-500/15 text-amber-200 ring-amber-400/30",
  playing: "bg-sky-500/15 text-sky-200 ring-sky-400/30",
  completed: "bg-emerald-500/15 text-emerald-200 ring-emerald-400/30",
};

type DisplayItem = {
  gameId: string;
  favorite: boolean;
  status: CollectionStatus;
  game: NonNullable<ReturnType<typeof getGameById>>;
};

function mapItems(
  raw: {
    gameId: string;
    favorite: boolean;
    status: CollectionStatus;
  }[],
): DisplayItem[] {
  return raw
    .map((item) => {
      const game = getGameById(item.gameId);
      if (!game) {
        return null;
      }
      return { ...item, game };
    })
    .filter((item): item is DisplayItem => item !== null);
}

export function CollectionManager({ user }: CollectionManagerProps) {
  const [items, setItems] = useState<DisplayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | CollectionStatus>("all");
  const [notice, setNotice] = useState<Notice | null>(null);
  const [busyGameId, setBusyGameId] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = subscribeToUserCollection(
      user.uid,
      (nextItems) => {
        setItems(mapItems(nextItems));
        setLoading(false);
      },
      (error) => {
        setNotice({ type: "error", text: getCollectionErrorMessage(error) });
        setLoading(false);
      },
    );

    return () => {
      unsubscribe();
    };
  }, [user.uid]);

  const filteredItems = useMemo(() => {
    if (filter === "all") {
      return items;
    }
    return items.filter((item) => item.status === filter);
  }, [items, filter]);

  const counts = useMemo(() => {
    return {
      all: items.length,
      pending: items.filter((item) => item.status === "pending").length,
      playing: items.filter((item) => item.status === "playing").length,
      completed: items.filter((item) => item.status === "completed").length,
    };
  }, [items]);

  async function runAction(
    gameId: string,
    action: () => Promise<void>,
    successText: string,
  ) {
    setBusyGameId(gameId);
    setNotice(null);
    try {
      await action();
      setNotice({ type: "success", text: successText });
    } catch (error) {
      setNotice({ type: "error", text: getCollectionErrorMessage(error) });
    } finally {
      setBusyGameId(null);
    }
  }

  async function handleStatusChange(gameId: string, status: CollectionStatus) {
    await runAction(
      gameId,
      () => updateCollectionStatus(user.uid, gameId, status),
      "Estat actualitzat correctament.",
    );
  }

  async function handleToggleFavorite(gameId: string, favorite: boolean) {
    await runAction(
      gameId,
      () => toggleFavorite(user.uid, gameId, !favorite),
      !favorite ? "Afegit a favorits." : "Eliminat de favorits.",
    );
  }

  async function handleRemove(gameId: string) {
    await runAction(
      gameId,
      () => removeFromCollection(user.uid, gameId),
      "Videojoc eliminat de la col·lecció.",
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <section className="overflow-hidden rounded-3xl border border-violet-500/20 bg-zinc-900/70 shadow-2xl shadow-black/30">
        <div className="border-b border-white/10 bg-gradient-to-br from-violet-950/60 via-zinc-900 to-zinc-950 px-6 py-8 sm:px-10">
          <p className="inline-flex rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-violet-200 uppercase">
            Espai personal
          </p>
          <h1 className="mt-5 text-3xl font-bold tracking-tight text-zinc-50 sm:text-4xl">
            La meva col·lecció
          </h1>
          <p className="mt-3 text-base text-zinc-300">
            Sessió iniciada com a{" "}
            <span className="font-medium text-zinc-100">
              {user.displayName ?? user.email ?? "usuari"}
            </span>
            .
          </p>
        </div>

        <div className="space-y-6 px-6 py-8 sm:px-10">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" aria-label="Filtres d'estat">
              <FilterButton
                active={filter === "all"}
                onClick={() => setFilter("all")}
                label={`Tots (${counts.all})`}
              />
              {COLLECTION_STATUSES.map((status) => (
                <FilterButton
                  key={status}
                  active={filter === status}
                  onClick={() => setFilter(status)}
                  label={`${STATUS_LABELS[status]} (${counts[status]})`}
                />
              ))}
            </div>
            <p className="text-sm text-zinc-400" aria-live="polite">
              Mostrant {filteredItems.length} de {items.length} elements
            </p>
          </div>

          {notice ? (
            <div
              role={notice.type === "error" ? "alert" : "status"}
              className={`rounded-xl border px-4 py-3 text-sm ${
                notice.type === "error"
                  ? "border-red-500/30 bg-red-950/20 text-red-200"
                  : "border-emerald-500/30 bg-emerald-950/20 text-emerald-200"
              }`}
            >
              {notice.text}
            </div>
          ) : null}

          {loading ? (
            <div className="space-y-4" aria-label="Carregant col·lecció">
              {Array.from({ length: 3 }).map((_, index) => (
                <div
                  key={index}
                  className="h-32 animate-pulse rounded-2xl border border-white/10 bg-zinc-800/40"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-violet-400/30 bg-black/20 p-8 text-center">
              <p className="text-lg font-medium text-zinc-100">
                La teva col·lecció encara és buida
              </p>
              <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-zinc-400">
                Explora el catàleg i afegeix videojocs per gestionar-ne l&apos;estat
                i marcar els teus favorits.
              </p>
              <Link
                href="/"
                className="mt-5 inline-flex rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
              >
                Anar al catàleg
              </Link>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-violet-400/30 bg-black/20 p-8 text-center">
              <p className="text-lg font-medium text-zinc-100">
                No hi ha videojocs en aquest estat
              </p>
              <p className="mt-2 text-sm text-zinc-400">
                Canvia el filtre per veure altres elements de la col·lecció.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {filteredItems.map((item) => {
                const busy = busyGameId === item.gameId;
                return (
                  <li
                    key={item.gameId}
                    className="rounded-2xl border border-white/10 bg-black/20 p-5"
                  >
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Link
                            href={`/games/${item.gameId}`}
                            className="text-xl font-semibold text-zinc-50 transition hover:text-violet-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                          >
                            {item.game.title}
                          </Link>
                          <span
                            className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ${STATUS_STYLES[item.status]}`}
                          >
                            {STATUS_LABELS[item.status]}
                          </span>
                          {item.favorite ? (
                            <span className="inline-flex rounded-full bg-fuchsia-500/15 px-2.5 py-1 text-xs font-medium text-fuchsia-200 ring-1 ring-fuchsia-400/30">
                              Favorit
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-sm text-zinc-400">
                          {item.game.genre} · {item.game.releaseYear}
                        </p>
                        <p className="mt-3 line-clamp-2 text-sm leading-6 text-zinc-300">
                          {item.game.description}
                        </p>
                      </div>

                      <div className="flex w-full flex-col gap-3 lg:w-80">
                        <label className="block text-sm">
                          <span className="mb-1.5 block text-zinc-300">Estat</span>
                          <select
                            value={item.status}
                            onChange={(event) =>
                              void handleStatusChange(
                                item.gameId,
                                event.target.value as CollectionStatus,
                              )
                            }
                            disabled={busy}
                            className="w-full rounded-xl border border-white/10 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {COLLECTION_STATUSES.map((status) => (
                              <option key={status} value={status}>
                                {STATUS_LABELS[status]}
                              </option>
                            ))}
                          </select>
                        </label>

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              void handleToggleFavorite(item.gameId, item.favorite)
                            }
                            disabled={busy}
                            className="rounded-xl border border-violet-400/30 px-3 py-2 text-sm font-medium text-violet-100 transition hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            {item.favorite ? "Treure favorit" : "Marcar favorit"}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleRemove(item.gameId)}
                            disabled={busy}
                            className="rounded-xl border border-red-500/30 px-3 py-2 text-sm font-medium text-red-200 transition hover:bg-red-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Elimina
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </section>
    </main>
  );
}

interface FilterButtonProps {
  active: boolean;
  onClick: () => void;
  label: string;
}

function FilterButton({ active, onClick, label }: FilterButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 ${
        active
          ? "bg-violet-600 text-white"
          : "border border-white/10 bg-zinc-950/60 text-zinc-200 hover:bg-white/5"
      }`}
    >
      {label}
    </button>
  );
}
