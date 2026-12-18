import { games } from "@/data/games";
import type { Game } from "@/types/game";

export function getAllGames(): Game[] {
  return games;
}

export function getGameById(id: string): Game | undefined {
  return games.find((game) => game.id === id);
}

export function getGameIds(): string[] {
  return games.map((game) => game.id);
}
