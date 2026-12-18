import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { getGameById } from "@/services/catalog.service";
import { CollectionActions } from "@/components/collection/CollectionActions";
import { GameCover } from "@/components/catalog/GameCover";

interface GameDetailPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: GameDetailPageProps): Promise<Metadata> {
  const { id } = await params;
  const game = getGameById(id);

  if (!game) {
    return {
      title: "Videojoc no trobat",
    };
  }

  return {
    title: game.title,
    description: game.description,
  };
}

export default async function GameDetailPage({ params }: GameDetailPageProps) {
  await connection();
  const { id } = await params;
  const game = getGameById(id);

  if (!game) {
    notFound();
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <div className="mb-6 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-violet-200 transition hover:bg-white/5 hover:text-violet-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
        >
          <span aria-hidden="true">←</span>
          Tornar al catàleg
        </Link>
        <p className="hidden text-sm text-zinc-500 sm:block">Fitxa de videojoc</p>
      </div>

      <article className="overflow-hidden rounded-3xl border border-white/10 bg-zinc-900/70 shadow-2xl shadow-black/30">
        <div className="grid border-b border-white/10 lg:grid-cols-[1.1fr_1fr]">
          <GameCover
            title={game.title}
            genre={game.genre}
            variant="hero"
            className="min-h-[260px] sm:min-h-[340px] lg:min-h-full"
          />
          <div className="flex flex-col justify-center bg-gradient-to-br from-violet-950/40 via-zinc-900 to-zinc-950 px-6 py-8 sm:px-10 sm:py-10">
            <p className="inline-flex w-fit rounded-full border border-violet-400/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold tracking-[0.2em] text-violet-200 uppercase">
              Fitxa del videojoc
            </p>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-zinc-50 sm:text-5xl">
              {game.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-zinc-300">
              {game.description}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <span className="rounded-full bg-violet-600/20 px-4 py-2 text-sm font-medium text-violet-100 ring-1 ring-violet-400/30">
                {game.genre}
              </span>
              <span className="rounded-full bg-white/5 px-4 py-2 text-sm font-medium text-zinc-100 ring-1 ring-white/10">
                {game.releaseYear}
              </span>
              <span className="rounded-full bg-white/5 px-4 py-2 text-sm font-medium text-zinc-100 ring-1 ring-white/10">
                {game.platforms.length} plataformes
              </span>
            </div>
          </div>
        </div>

        <div className="grid gap-8 px-6 py-8 sm:px-10 sm:py-10 lg:grid-cols-[1.7fr_1fr]">
          <section className="space-y-8">
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
                Sobre el joc
              </h2>
              <p className="mt-4 text-base leading-8 text-zinc-200">
                {game.description}
              </p>
            </div>

            <div>
              <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
                Plataformes disponibles
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {game.platforms.map((platform) => (
                  <span
                    key={platform}
                    className="rounded-xl border border-white/10 bg-zinc-950/70 px-3 py-2 text-sm text-zinc-200"
                  >
                    {platform}
                  </span>
                ))}
              </div>
            </div>
          </section>

          <div className="space-y-6">
            <CollectionActions gameId={game.id} />
            <aside className="rounded-2xl border border-white/10 bg-black/20 p-6">
              <h2 className="text-sm font-semibold tracking-wide text-zinc-400 uppercase">
                Detalls
              </h2>
              <dl className="mt-4 space-y-5">
                <div>
                  <dt className="text-sm text-zinc-400">Gènere</dt>
                  <dd className="mt-1 text-base font-medium text-zinc-100">
                    {game.genre}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-zinc-400">Any de llançament</dt>
                  <dd className="mt-1 text-base font-medium text-zinc-100">
                    {game.releaseYear}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm text-zinc-400">Plataformes</dt>
                  <dd className="mt-1 text-base font-medium text-zinc-100">
                    {game.platforms.length} compatibles
                  </dd>
                </div>
              </dl>
            </aside>
          </div>
        </div>
      </article>
    </main>
  );
}
