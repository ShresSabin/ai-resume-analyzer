import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
};


export const formatSize = (bytes: number): string => {
  if (bytes === 0) return "0 KB";

  const units = ["KB", "MB", "GB", "TB"];
  const unitIndex = Math.max(
    0,
    Math.floor(Math.log(bytes) / Math.log(1024)) - 1,
  );
  const value = bytes / 1024 ** (unitIndex + 1);

  return `${parseFloat(value.toFixed(2))} ${units[unitIndex]}`;
};

export const generateUUID =() => crypto.randomUUID()