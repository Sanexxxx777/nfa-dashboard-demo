/**
 * Единые пороги для индикаторов здоровья (CPU, RAM, disk, win-rate, PnL).
 * Возвращают семантический цвет — компоненты сами мапят его на CSS-переменную.
 */

export type SemanticColor = "success" | "warning" | "danger" | "muted" | "info" | "accent";

/** % загрузки ресурса (CPU, RAM, disk) */
export function utilizationColor(percent: number): SemanticColor {
  if (percent >= 90) return "danger";
  if (percent >= 75) return "warning";
  if (percent >= 50) return "info";
  return "success";
}

/** Win-rate бота / прогресс */
export function performanceColor(percent: number): SemanticColor {
  if (percent >= 70) return "success";
  if (percent >= 55) return "accent";
  if (percent >= 40) return "warning";
  return "danger";
}

/** PnL — знак числа */
export function pnlColor(value: number): SemanticColor {
  if (value > 0) return "success";
  if (value < 0) return "danger";
  return "muted";
}

/** Hex под семантический цвет — для SVG fill и color-mix.
 * Жёстко прописан т.к. SVG fill="var()" и color-mix(in srgb, var()) не везде работают.
 * Синхронизировать с globals.css при смене палитры. */
export const colorVar: Record<SemanticColor, string> = {
  success: "#5dd9a3",
  warning: "#e8b44c",
  danger:  "#e87171",
  info:    "#6ac8db",
  accent:  "#e89558",
  muted:   "#b0b0b8",
};

/** Светлая версия (75% mix с белым) — для gradient-конца в ProgressBar. */
export const colorVarLight: Record<SemanticColor, string> = {
  success: "#a4eccc",
  warning: "#f3d191",
  danger:  "#f0aaaa",
  info:    "#a8dde6",
  accent:  "#f3bf9c",
  muted:   "#cfcfd5",
};

/** Glow (40% alpha) — для box-shadow. */
export const colorVarGlow: Record<SemanticColor, string> = {
  success: "rgba(93, 217, 163, 0.4)",
  warning: "rgba(232, 180, 76, 0.4)",
  danger:  "rgba(232, 113, 113, 0.4)",
  info:    "rgba(106, 200, 219, 0.4)",
  accent:  "rgba(232, 149, 88, 0.4)",
  muted:   "rgba(176, 176, 184, 0.4)",
};
