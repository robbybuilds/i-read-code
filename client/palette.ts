import type { PluginHostProps } from "@getpaseo/plugin/client";

type PluginTheme = PluginHostProps["theme"];

export interface CodeShapePalette {
  isDark: boolean;
  canvasBg: string;
  headingBg: string;
  headingBorder: string;
  border: string;
  guide: string;
  gutter: string;
  text: string;
  heading: string;
  connector: string;
  negation: string;
  number: string;
  string: string;
  codeBg: string;
  aside: string;
  link: string;
  marker: string;
  actionText: string;
}

function isDarkHex(hex: string): boolean {
  const clean = hex.trim().replace(/^#/, "");
  if (!/^[0-9a-f]{6}$/i.test(clean)) return true;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.5;
}

export function resolvePalette(theme: PluginTheme): CodeShapePalette {
  const dark = isDarkHex(theme.colors.surface0);

  if (dark) {
    return {
      isDark: true,
      canvasBg: theme.colors.surface0,
      headingBg: "#111624",
      headingBorder: "#1d2438",
      border: theme.colors.border,
      guide: "#262b38",
      gutter: "#525866",
      text: "#e4e4e7",
      heading: "#f8fafc",
      connector: "#a78bfa",
      negation: "#fb7185",
      number: "#f59e0b",
      string: "#6ee7b7",
      codeBg: "#121722",
      aside: "#71717a",
      link: "#60a5fa",
      marker: "#71717a",
      actionText: theme.colors.foregroundMuted,
    };
  }

  return {
    isDark: false,
    canvasBg: theme.colors.surface0,
    headingBg: "#f1f5f9",
    headingBorder: "#e2e8f0",
    border: theme.colors.border,
    guide: "#e2e8f0",
    gutter: "#94a3b8",
    text: "#18181b",
    heading: "#09090b",
    connector: "#7c3aed",
    negation: "#e11d48",
    number: "#d97706",
    string: "#059669",
    codeBg: "#f4f4f5",
    aside: "#71717a",
    link: "#2563eb",
    marker: "#71717a",
    actionText: theme.colors.foregroundMuted,
  };
}
