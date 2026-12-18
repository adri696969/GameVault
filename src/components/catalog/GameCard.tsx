import Link from "next/link";
import type { Game } from "@/types/game";
import { GameCover } from "./GameCover";

interface GameCardProps {
  game: Game;
}

export function GameCard({ game }: GameCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/70 shadow-lg shadow-black/20 transition duration-300 hover:-translate-y-1 hover:border-violet-400/50 hover:shadow-xl hover:shadow-violet-950/30">
      <Link
        href={`/games/${game.id}`}
        className="relative block overflow-hidden outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-violet-400"
        aria-label={`Obrir fitxa de ${game.title}`}
        tabIndex={-1}
      >
        <GameCover
          title={game.title}
          genre={game.genre}
          className="aspect-[16/10] transition duration-500 group-hover:scale-[1.03]"
        />
        <div className="absolute left-3 top-3">
          <span className="inline-flex rounded-full border border-white/15 bg-zinc-950/70 px-2.5 py-1 text-[11px] font-medium text-zinc-100 backdrop-blur">
            {game.genre}
          </span>
        </div>
        <div className="absolute right-3 top-3">
          <span className="inline-flex rounded-full bg-zinc-950/70 px-2.5 py-1 text-[11px] font-medium tabular-nums text-zinc-200 backdrop-blur">
            {game.releaseYear}
          </span>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <h2 className="text-lg font-semibold leading-tight text-zinc-50">
          <Link
            href={`/games/${game.id}`}
            className="outline-none transition group-hover:text-violet-200 focus-visible:rounded focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
          >
            {game.title}
          </Link>
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-zinc-400">
          {game.description}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Plataformes">
          {game.platforms.slice(0, 3).map((platform) => (
            <span
              key={platform}
              className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-zinc-300 ring-1 ring-white/5"
            >
              {platform}
            </span>
          ))}
          {game.platforms.length > 3 ? (
            <span className="rounded-md bg-white/5 px-2 py-1 text-[11px] text-zinc-400 ring-1 ring-white/5">
              +{game.platforms.length - 3}
            </span>
          ) : null}
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-white/5 pt-4">
          <span className="text-xs text-zinc-500">{game.platforms.length} plataformes</span>
          <Link
            href={`/games/${game.id}`}
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-violet-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2 focus-visible:ring-offset-zinc-950"
            aria-label={`Veure detalls de ${game.title}`}
          >
            Veure fitxa
            <span aria-hidden="true" className="transition-transform group-hover:translate-x-0.5">
              →
            </span>
          </Link>
        </div>
      </div>
    </article>
  );
}
