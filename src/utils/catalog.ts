import type { Game } from "@/types/game";

export interface CatalogFilters {
  query: string;
  genre: string;
  platform: string;
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function filterGames(games: Game[], filters: CatalogFilters): Game[] {
  const normalizedQuery = normalizeText(filters.query);
  const normalizedGenre = normalizeText(filters.genre);
  const normalizedPlatform = normalizeText(filters.platform);

  return games.filter((game) => {
    const matchesQuery =
      normalizedQuery.length === 0 ||
      normalizeText(game.title).includes(normalizedQuery);

    const matchesGenre =
      normalizedGenre.length === 0 ||
      normalizeText(game.genre) === normalizedGenre;

    const matchesPlatform =
      normalizedPlatform.length === 0 ||
      game.platforms.some(
        (platform) => normalizeText(platform) === normalizedPlatform,
      );

    return matchesQuery && matchesGenre && matchesPlatform;
  });
}

export function getAllGenres(games: Game[]): string[] {
  return [...new Set(games.map((game) => game.genre))].sort((a, b) =>
    a.localeCompare(b, "ca"),
  );
}

export function getAllPlatforms(games: Game[]): string[] {
  return [...new Set(games.flatMap((game) => game.platforms))].sort((a, b) =>
    a.localeCompare(b, "ca"),
  );
}
