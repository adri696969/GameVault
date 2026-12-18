import { getGameInitials, getGameTheme } from "@/utils/game-theme";

interface GameCoverProps {
  title: string;
  genre: string;
  variant?: "card" | "hero";
  className?: string;
}

export function GameCover({
  title,
  genre,
  variant = "card",
  className = "",
}: GameCoverProps) {
  const theme = getGameTheme(genre);
  const initials = getGameInitials(title);
  const isHero = variant === "hero";

  return (
    <div
      className={`relative overflow-hidden bg-zinc-950 ${className}`}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(120% 90% at 100% 0%, ${theme.glow} 0%, transparent 60%), linear-gradient(160deg, #18181b 0%, #09090b 55%, #1a1033 100%)`,
        }}
      />
      <div
        className="absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(167,139,250,0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(167,139,250,0.12) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />
      <div
        className="absolute -right-6 -top-6 rounded-full blur-2xl"
        style={{
          width: isHero ? 220 : 140,
          height: isHero ? 220 : 140,
          backgroundColor: theme.accent,
          opacity: 0.25,
        }}
      />
      <div
        className="absolute -bottom-10 -left-6 rounded-full blur-3xl"
        style={{
          width: isHero ? 200 : 120,
          height: isHero ? 200 : 120,
          backgroundColor: "#7c3aed",
          opacity: 0.2,
        }}
      />

      <div className="relative flex h-full flex-col justify-between p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <span
            className="inline-flex rounded-md border px-2 py-1 text-[10px] font-semibold tracking-[0.18em] uppercase"
            style={{
              color: theme.accentSoft,
              borderColor: `${theme.accentSoft}55`,
              backgroundColor: "rgba(9,9,11,0.45)",
            }}
          >
            {genre}
          </span>
          <span
            className={`font-black leading-none ${isHero ? "text-6xl sm:text-7xl" : "text-4xl"}`}
            style={{ color: `${theme.accentSoft}22` }}
          >
            {theme.glyph}
          </span>
        </div>

        <div className="flex items-end justify-between gap-4">
          <div>
            <p
              className={`font-black tracking-tight ${isHero ? "text-5xl sm:text-6xl" : "text-3xl"}`}
              style={{ color: theme.accentSoft }}
            >
              {initials}
            </p>
            <p className="mt-2 text-[10px] font-medium tracking-[0.25em] text-zinc-400 uppercase">
              GameVault
            </p>
          </div>
          <div
            className="h-px flex-1 self-end mb-2"
            style={{
              background: `linear-gradient(90deg, ${theme.accentSoft}88, transparent)`,
            }}
          />
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-zinc-950/70 to-transparent" />
    </div>
  );
}
