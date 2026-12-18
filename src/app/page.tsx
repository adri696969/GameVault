import { connection } from "next/server";
import { CatalogExplorer } from "@/components/catalog/CatalogExplorer";
import { getAllGames } from "@/services/catalog.service";
import { getAllGenres, getAllPlatforms } from "@/utils/catalog";

export default async function HomePage() {
  await connection();
  const games = getAllGames();
  const genres = getAllGenres(games);
  const platforms = getAllPlatforms(games);

  return (
    <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="relative mb-10 overflow-hidden rounded-3xl border border-violet-500/20 bg-zinc-900/70 shadow-2xl shadow-black/30">
        <div className="absolute inset-0 bg-[url('/images/cover-pattern.svg')] bg-cover bg-center opacity-60" />
        <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/85 to-zinc-950/30" />
        <div className="relative grid gap-8 px-6 py-10 sm:px-10 lg:grid-cols-[1.5fr_1fr] lg:items-end lg:py-14">
          <div>
            <p className="inline-flex rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-violet-200 uppercase">
              Catàleg públic
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
              Descobreix, organitza i juga.
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-300 sm:text-lg">
              Explora el catàleg de GameVault i troba el proper joc per a la
              teva col·lecció. Cerca per nom, filtra per gènere o plataforma i
              guarda els teus favorits.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-sm text-zinc-300">
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                Biblioteca personal al núvol
              </span>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
                Filtres instantanis
              </span>
            </div>
          </div>

          <dl className="grid grid-cols-3 gap-3 sm:gap-4">
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
              <dt className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Jocs</dt>
              <dd className="mt-2 text-3xl font-semibold text-zinc-50">{games.length}</dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
              <dt className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Gèneres</dt>
              <dd className="mt-2 text-3xl font-semibold text-zinc-50">{genres.length}</dd>
            </div>
            <div className="rounded-2xl border border-white/10 bg-black/25 p-4 backdrop-blur-sm">
              <dt className="text-xs font-medium tracking-wide text-zinc-400 uppercase">Plataf.</dt>
              <dd className="mt-2 text-3xl font-semibold text-zinc-50">{platforms.length}</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-zinc-50">Explora el catàleg</h2>
          <p className="mt-1 text-sm text-zinc-400">Tria un joc per veure&apos;n la fitxa completa.</p>
        </div>
      </div>

      <CatalogExplorer games={games} />
    </main>
  );
}
