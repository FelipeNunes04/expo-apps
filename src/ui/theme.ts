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
  full: 999,
} as const;

export const typography = {
  title: { fontSize: 28, fontWeight: "700" as const },
  subtitle: { fontSize: 16, fontWeight: "500" as const },
  body: { fontSize: 15, fontWeight: "400" as const },
  caption: { fontSize: 13, fontWeight: "400" as const },
  large: { fontSize: 36, fontWeight: "700" as const },
};

export type AppTheme = {
  primary: string;
  primaryLight: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  danger: string;
};

export const theme: AppTheme = {
  primary: "#0891B2",
  primaryLight: "#CFFAFE",
  background: "#F0FDFA",
  surface: "#FFFFFF",
  text: "#134E4A",
  textSecondary: "#0F766E",
  border: "#CCFBF1",
  success: "#059669",
  danger: "#DC2626",
};
