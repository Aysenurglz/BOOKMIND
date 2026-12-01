
import {
    Moon,
    Sun,
    SunMedium,
    Bell,
    Check,
  } from "lucide-react";
  
  import { getGreeting } from "../../utils/timeTheme";
  import { useTheme } from "../../contexts/ThemeContext";
  import type { ThemePreference } from "../../types/theme";
  
  interface HeaderProps {
    title: string;
  }
  
  const themeOptions: {
    value: ThemePreference;
    label: string;
  }[] = [
    { value: "auto", label: "Otomatik" },
    { value: "morning", label: "Sabah" },
    { value: "day", label: "Gündüz" },
    { value: "evening", label: "Akşam" },
  ];
  
  export default function Header({ title }: HeaderProps) {
    const { theme, preference, setPreference } = useTheme();
  
    const GreetingIcon =
      theme === "morning"
        ? Sun
        : theme === "day"
          ? SunMedium
          : Moon;
  
    const today = new Intl.DateTimeFormat("tr-TR", {
      weekday: "long",
      day: "numeric",
      month: "long",
    }).format(new Date());
  
    return (
      <header className="app-header">
        <div className="header-title">
          <div className="greeting">
            <GreetingIcon size={18} />
            <span>{getGreeting(theme)}, sevgili okur</span>
          </div>
  
          <h2>{title}</h2>
        </div>
  
        <div className="header-actions">
          <div className="theme-switcher" aria-label="Tema seçimi">
            {themeOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                title={option.label}
                aria-label={`${option.label} teması`}
                aria-pressed={preference === option.value}
                className={
                  preference === option.value
                    ? "theme-option selected"
                    : "theme-option"
                }
                onClick={() => setPreference(option.value)}
              >
                {option.value === "auto" && <Check size={15} />}
                {option.value === "morning" && <Sun size={15} />}
                {option.value === "day" && <SunMedium size={15} />}
                {option.value === "evening" && <Moon size={15} />}
  
                <span>{option.label}</span>
              </button>
            ))}
          </div>
  
          <button
            type="button"
            className="notification-button"
            aria-label="Bildirimler"
          >
            <Bell size={19} />
            <span className="notification-dot" />
          </button>
  
          <div className="header-date">{today}</div>
        </div>
      </header>
    );
  }
  