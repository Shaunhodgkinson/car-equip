import { clsx, type ClassValue } from "clsx";

export const APP_NAME = "Drive Oracle";
export const PROFILE_STORAGE_KEY = "drive-oracle.profile.v1";
export const OPENAI_KEY_STORAGE_KEY = "drive-oracle.openai-key.v1";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function redactSecret(value: string) {
  if (!value) return "";
  if (value.length <= 10) return "redacted";
  return `${value.slice(0, 6)}...${value.slice(-4)}`;
}
