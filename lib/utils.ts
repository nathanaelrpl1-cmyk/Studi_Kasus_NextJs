import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Menggabungkan kelas Tailwind secara aman tanpa bentrok utilitas. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
