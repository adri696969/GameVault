import { describe, expect, it } from "vitest";
import { games } from "@/data/games";
import { getAllGames, getGameById, getGameIds } from "@/services/catalog.service";
import { filterGames, getAllGenres, getAllPlatforms, normalizeText } from "@/utils/catalog";

describe("catàleg de dades", () => {
  it("conté almenys 18 videojocs", () => {
    expect(games.length).toBeGreaterThanOrEqual(18);
  });

  it("cada videojoc té els camps obligatoris", () => {
    for (const game of games) {
      expect(game.id).toBeTypeOf("string");
      expect(game.id.length).toBeGreaterThan(0);
      expect(game.title).toBeTypeOf("string");
      expect(game.description.length).toBeGreaterThan(0);
      expect(game.genre).toBeTypeOf("string");
      expect(Array.isArray(game.platforms)).toBe(true);
      expect(game.platforms.length).toBeGreaterThan(0);
      expect(Number.isInteger(game.releaseYear)).toBe(true);
    }
  });

  it("no té identificadors duplicats", () => {
    const ids = games.map((game) => game.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("catalog.service", () => {
  it("retorna tot el catàleg", () => {
    const result = getAllGames();
    expect(result).toHaveLength(games.length);
    expect(result[0]?.title).toBe(games[0]?.title);
  });

  it("retorna un joc per id existent", () => {
    const game = getGameById("hades");
    expect(game?.title).toBe("Hades");
  });

  it("retorna undefined per un id inexistent", () => {
    expect(getGameById("joc-que-no-existeix")).toBeUndefined();
  });

  it("retorna la llista d'identificadors", () => {
    const ids = getGameIds();
    expect(ids).toContain("minecraft");
    expect(ids).toHaveLength(games.length);
  });
});

describe("utils/catalog", () => {
  it("normalitza text amb majúscules i accents", () => {
    expect(normalizeText("  The Légend Óf Zelda  ")).toBe("the legend of zelda");
  });

  it("filtra per nom de manera insensible a majúscules i accents", () => {
    const result = filterGames(games, {
      query: "zelda",
      genre: "",
      platform: "",
    });
    expect(result).toHaveLength(1);
    expect(result[0]?.id).toBe("the-legend-of-zelda-tears-of-the-kingdom");
  });

  it("filtra per gènere", () => {
    const result = filterGames(games, { query: "", genre: "RPG", platform: "" });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((game) => game.genre === "RPG")).toBe(true);
  });

  it("filtra per plataforma", () => {
    const result = filterGames(games, {
      query: "",
      genre: "",
      platform: "Nintendo Switch",
    });
    expect(result.length).toBeGreaterThan(0);
    expect(
      result.every((game) => game.platforms.includes("Nintendo Switch")),
    ).toBe(true);
  });

  it("combina cerca, gènere i plataforma", () => {
    const result = filterGames(games, {
      query: "ring",
      genre: "RPG",
      platform: "PC",
    });
    expect(result.map((game) => game.id)).toEqual(["elden-ring"]);
  });

  it("retorna buit quan no hi ha coincidències", () => {
    const result = filterGames(games, {
      query: "no-hi-es",
      genre: "",
      platform: "",
    });
    expect(result).toEqual([]);
  });

  it("retorna gèneres únics ordenats", () => {
    const genres = getAllGenres(games);
    expect(genres.length).toBe(new Set(genres).size);
    expect(genres).toContain("Aventura");
    expect([...genres].sort((a, b) => a.localeCompare(b, "ca"))).toEqual(genres);
  });

  it("retorna plataformes úniques ordenades", () => {
    const platforms = getAllPlatforms(games);
    expect(platforms.length).toBe(new Set(platforms).size);
    expect(platforms).toContain("PC");
    expect([...platforms].sort((a, b) => a.localeCompare(b, "ca"))).toEqual(
      platforms,
    );
  });
});
