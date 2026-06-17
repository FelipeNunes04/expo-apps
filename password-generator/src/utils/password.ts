import * as Crypto from "expo-crypto";
import { themes } from "../../../shared/src";
import type { Options } from "../types";

const theme = themes.password;

const CHARSETS = {
  lowercase: "abcdefghijklmnopqrstuvwxyz",
  uppercase: "ABCDEFGHIJKLMNOPQRSTUVWXYZ",
  numbers: "0123456789",
  symbols: "!@#$%^&*()-_=+[]{}|;:,.<>?",
};

export function buildCharset(options: Options): string {
  let charset = "";
  if (options.lowercase) charset += CHARSETS.lowercase;
  if (options.uppercase) charset += CHARSETS.uppercase;
  if (options.numbers) charset += CHARSETS.numbers;
  if (options.symbols) charset += CHARSETS.symbols;
  return charset;
}

export function generatePassword(length: number, options: Options): string {
  const charset = buildCharset(options);
  const bytes = Crypto.getRandomBytes(length);
  return Array.from(bytes)
    .map((n) => charset[n % charset.length])
    .join("");
}

export function strengthLabel(
  password: string,
  options: Options,
): { label: string; color: string } {
  if (!password) return { label: "—", color: theme.textSecondary };
  let score = 0;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (options.uppercase && options.lowercase) score++;
  if (options.numbers) score++;
  if (options.symbols) score++;
  if (score <= 2) return { label: "Fraca", color: theme.danger };
  if (score <= 4) return { label: "Média", color: "#D97706" };
  return { label: "Forte", color: theme.success };
}
