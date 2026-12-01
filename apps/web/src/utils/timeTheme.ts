import type { TimeTheme } from "../types/theme";

export function getTimeTheme(date: Date = new Date()): TimeTheme {
  const hour = date.getHours();

  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 18) return "day";

  return "evening";
}

export function getGreeting(theme: TimeTheme): string {
  switch (theme) {
    case "morning":
      return "Günaydın";
    case "day":
      return "İyi günler";
    case "evening":
      return "İyi akşamlar";
  }
}
