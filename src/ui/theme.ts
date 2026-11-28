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
  primary: string;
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
  muted: string;
};

export const theme: AppTheme = {
  primary: "#0891B2",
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
};
