import { useCallback, useState } from "react";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import type { Options } from "../types";
import { generatePassword } from "../utils/password";

export function usePasswordGenerator() {
  const [length, setLength] = useState(16);
  const [options, setOptions] = useState<Options>({
    lowercase: true,
    uppercase: true,
    numbers: true,
    symbols: true,
  });
  const [password, setPassword] = useState("");
  const [copied, setCopied] = useState(false);

  const toggle = (key: keyof Options) => {
    setOptions((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      return Object.values(next).some(Boolean) ? next : prev;
    });
  };

  const handleGenerate = useCallback(() => {
    setPassword(generatePassword(length, options));
    setCopied(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [length, options]);

  const handleCopy = async () => {
    if (!password) return;
    await Clipboard.setStringAsync(password);
    setCopied(true);
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setTimeout(() => setCopied(false), 2000);
  };

  const incrementLength = () => setLength((l) => Math.min(64, l + 1));
  const decrementLength = () => setLength((l) => Math.max(8, l - 1));

  return {
    length,
    options,
    password,
    copied,
    toggle,
    handleGenerate,
    handleCopy,
    incrementLength,
    decrementLength,
  };
}
