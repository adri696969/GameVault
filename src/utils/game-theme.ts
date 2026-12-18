export interface GameTheme {
  accent: string;
  accentSoft: string;
  glow: string;
  glyph: string;
}

const THEMES: Record<string, GameTheme> = {
  Aventura: { accent: "#8b5cf6", accentSoft: "#c4b5fd", glow: "rgba(139,92,246,0.45)", glyph: "◈" },
  Acció: { accent: "#f97316", accentSoft: "#fdba74", glow: "rgba(249,115,22,0.4)", glyph: "⚔" },
  RPG: { accent: "#a855f7", accentSoft: "#d8b4fe", glow: "rgba(168,85,247,0.45)", glyph: "✦" },
  Roguelike: { accent: "#ef4444", accentSoft: "#fca5a5", glow: "rgba(239,68,68,0.35)", glyph: "⟳" },
  Simulació: { accent: "#22c55e", accentSoft: "#86efac", glow: "rgba(34,197,94,0.35)", glyph: "❖" },
  Sandbox: { accent: "#14b8a6", accentSoft: "#5eead4", glow: "rgba(20,184,166,0.35)", glyph: "▣" },
  Metroidvania: { accent: "#6366f1", accentSoft: "#a5b4fc", glow: "rgba(99,102,241,0.4)", glyph: "⬡" },
  Plataformes: { accent: "#38bdf8", accentSoft: "#7dd3fc", glow: "rgba(56,189,248,0.35)", glyph: "△" },
  Terror: { accent: "#f43f5e", accentSoft: "#fda4af", glow: "rgba(244,63,94,0.35)", glyph: "☾" },
  Conducció: { accent: "#eab308", accentSoft: "#fde047", glow: "rgba(234,179,8,0.35)", glyph: "➤" },
  JRPG: { accent: "#ec4899", accentSoft: "#f9a8d4", glow: "rgba(236,72,153,0.35)", glyph: "✧" },
};

const FALLBACK: GameTheme = {
  accent: "#8b5cf6",
  accentSoft: "#c4b5fd",
  glow: "rgba(139,92,246,0.45)",
  glyph: "◆",
};

export function getGameTheme(genre: string): GameTheme {
  return THEMES[genre] ?? FALLBACK;
}

export function getGameInitials(title: string): string {
  const parts = title
    .replace(/[^A-Za-zÀ-ÿ0-9\s]/g, " ")
    .split(/\s+/)
    .filter((p) => p.length > 0 && !/^\d+$/.test(p));
  if (parts.length === 0) {
    return "GV";
  }
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[1][0]).toUpperCase();
}
