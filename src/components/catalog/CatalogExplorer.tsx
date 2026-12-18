"use client";

import { useMemo, useState } from "react";
import type { Game } from "@/types/game";
import { filterGames, getAllGenres, getAllPlatforms } from "@/utils/catalog";
import { GameCard } from "./GameCard";

interface CatalogExplorerProps {
  games: Game[];
}

export function CatalogExplorer({ games }: CatalogExplorerProps) {
  const [query, setQuery] = useState("");
  const [genre, setGenre] = useState("");
  const [platform, setPlatform] = useState("");

  const genres = useMemo(() => getAllGenres(games), [games]);
  const platforms = useMemo(() => getAllPlatforms(games), [games]);

  const filteredGames = useMemo(
    () => filterGames(games, { query, genre, platform }),
    [games, query, genre, platform],
  );

  const hasActiveFilters =
    query.trim().length > 0 || genre.length > 0 || platform.length > 0;

  function handleReset() {
    setQuery("");
    setGenre("");
    setPlatform("");
  }

  return (
    <section className="space-y-6">
      <div className="rounded-2xl border border-white/10 bg-zinc-900/70 p-5 shadow-lg shadow-black/20 ring-1 ring-violet-500/10 backdrop-blur-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
          <div className="flex-1">
            <label
              htmlFor="search"
              className="mb-2 block text-sm font-medium text-zinc-200"
            >
              Cerca per nom
            </label>
            <div className="relative">
              <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" aria-hidden="true">
                <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
              </span>
              <input
                id="search"
                name="search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Ex.: Zelda, Hades, Minecraft..."
                className="w-full rounded-xl border border-white/10 bg-zinc-950/80 py-3 pl-10 pr-4 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none transition focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
                autoComplete="off"
              />
            </div>
          </div>

          <div className="w-full lg:w-60">
            <label
              htmlFor="genre"
              className="mb-2 block text-sm font-medium text-zinc-200"
            >
              Gènere
            </label>
            <select
              id="genre"
              name="genre"
              value={genre}
              onChange={(event) => setGenre(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-zinc-100 outline-none transition hover:border-white/20 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
            >
              <option value="">Tots els gèneres</option>
              {genres.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full lg:w-64">
            <label
              htmlFor="platform"
              className="mb-2 block text-sm font-medium text-zinc-200"
            >
              Plataforma
            </label>
            <select
              id="platform"
              name="platform"
              value={platform}
              onChange={(event) => setPlatform(event.target.value)}
              className="w-full rounded-xl border border-white/10 bg-zinc-950/80 px-4 py-3 text-sm text-zinc-100 outline-none transition hover:border-white/20 focus:border-violet-400 focus:ring-2 focus:ring-violet-400/40"
            >
              <option value="">Totes les plataformes</option>
              {platforms.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:w-auto">
            <button
              type="button"
              onClick={handleReset}
              disabled={!hasActiveFilters}
              className="w-full rounded-xl border border-violet-400/30 bg-violet-500/5 px-4 py-3 text-sm font-medium text-violet-100 transition hover:border-violet-400/50 hover:bg-violet-500/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 disabled:cursor-not-allowed disabled:opacity-40 lg:w-auto"
            >
              Neteja filtres
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-zinc-400">
          <p aria-live="polite">
            Mostrant{" "}
            <span className="font-semibold text-zinc-100">
              {filteredGames.length}
            </span>{" "}
            de{" "}
            <span className="font-semibold text-zinc-100">{games.length}</span>{" "}
            videojocs
          </p>
          {hasActiveFilters ? (
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-violet-500/10 px-3 py-1 text-xs text-violet-200 ring-1 ring-violet-400/20">
                Filtres actius
              </span>
              {query.trim() ? (
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-300 ring-1 ring-white/10">
                  Nom: {query.trim()}
                </span>
              ) : null}
              {genre ? (
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-300 ring-1 ring-white/10">
                  {genre}
                </span>
              ) : null}
              {platform ? (
                <span className="rounded-full bg-white/5 px-2.5 py-1 text-xs text-zinc-300 ring-1 ring-white/10">
                  {platform}
                </span>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      {filteredGames.length > 0 ? (
        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filteredGames.map((game) => (
            <li key={game.id} className="min-w-0">
              <GameCard game={game} />
            </li>
          ))}
        </ul>
      ) : (
        <div className="rounded-2xl border border-dashed border-violet-400/30 bg-zinc-900/40 px-6 py-14 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-200 ring-1 ring-violet-400/20">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </div>
          <p className="text-lg font-medium text-zinc-100">
            No s&apos;ha trobat cap videojoc
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-zinc-400">
            Prova de canviar la cerca o netejar els filtres per veure més
            resultats del catàleg.
          </p>
          <button
            type="button"
            onClick={handleReset}
            className="mt-5 inline-flex rounded-lg bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
          >
            Mostrar tot el catàleg
          </button>
        </div>
      )}
    </section>
  );
}
