export type TimeTheme = "morning" | "day" | "evening";
export type ThemePreference = "auto" | TimeTheme;

export interface ThemeContextValue {
  theme: TimeTheme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}
