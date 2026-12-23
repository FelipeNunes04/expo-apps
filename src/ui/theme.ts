export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 999,
} as const;

export const typography = {
  title: { fontSize: 28, fontWeight: "700" as const },
  subtitle: { fontSize: 16, fontWeight: "500" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
  large: { fontSize: 36, fontWeight: "700" as const },
  section: { fontSize: 13, fontWeight: "600" as const, letterSpacing: 0.5, textTransform: "uppercase" as const },
};

export type AppTheme = {
  /** Decorative brand color (water, progress, dots). Not for text or filled buttons: 3.7:1 on white. */
  primary: string;
  /** Filled buttons, selected chips and links: 5.4:1 with white, 5.1:1 on background. */
  action: string;
  onAction: string;
  disabledBg: string;
  disabledText: string;
  primaryDark: string;
  primaryLight: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  danger: string;
  streak: string;
  streakLight: string;
  /** Decorative only (icons, placeholders): 2.5:1. Use mutedText for readable secondary text. */
  muted: string;
  mutedText: string;
  /** Text versions of streak/success (4.5:1+ on white and background). */
  streakText: string;
  successText: string;
};

/** Caps Dynamic Type growth for large numbers and headings so they don't overflow at AX sizes. */
export const MAX_FONT_SCALE = 1.4;

export const theme: AppTheme = {
  primary: "#0891B2",
  action: "#0E7490",
  onAction: "#FFFFFF",
  disabledBg: "#E2E8F0",
  disabledText: "#475569",
  primaryDark: "#0E7490",
  primaryLight: "#CFFAFE",
  background: "#F0FDFA",
  surface: "#FFFFFF",
  text: "#134E4A",
  textSecondary: "#0F766E",
  border: "#CCFBF1",
  success: "#059669",
  danger: "#DC2626",
  streak: "#F97316",
  streakLight: "#FFEDD5",
  muted: "#94A3B8",
  mutedText: "#64748B",
  streakText: "#C2410C",
  successText: "#047857",
};
