import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { ThemeProvider, createGlobalStyle } from "styled-components";
import { darkTheme, lightTheme } from "./theme";

const THEME_STORAGE_KEY = "gudang-insight-theme";
const ThemeModeContext = createContext(null);
const AUTO_LIGHT_START_HOUR = 6;
const AUTO_DARK_START_HOUR = 18;

const GlobalThemeStyles = createGlobalStyle`
  :root {
    color-scheme: ${({ theme }) => theme.mode};
    --bg: ${({ theme }) => theme.colors.background};
    --panel: ${({ theme }) => theme.colors.panel};
    --panel-soft: ${({ theme }) => theme.colors.panelSoft};
    --panel-outline: ${({ theme }) => theme.colors.panelOutline};
    --muted: ${({ theme }) => theme.colors.textMuted};
    --subtle: ${({ theme }) => theme.colors.textSubtle};
    --teal: ${({ theme }) => theme.colors.teal};
    --blue: ${({ theme }) => theme.colors.blue};
    --amber: ${({ theme }) => theme.colors.amber};
    --red: ${({ theme }) => theme.colors.red};
    --green: ${({ theme }) => theme.colors.green};
    --shadow: ${({ theme }) => theme.colors.shadow};
    --text-main: ${({ theme }) => theme.colors.text};
    --text-strong: ${({ theme }) => theme.colors.textStrong};
    --brand-ink: ${({ theme }) => theme.colors.brandInk};
    --app-bg-start: ${({ theme }) => theme.colors.backgroundStart};
    --app-bg-end: ${({ theme }) => theme.colors.backgroundEnd};
    --app-glow: ${({ theme }) => theme.colors.appGlow};
    --sidebar-bg-start: ${({ theme }) => theme.colors.sidebarStart};
    --sidebar-bg-end: ${({ theme }) => theme.colors.sidebarEnd};
    --surface-elevated-start: ${({ theme }) => theme.colors.elevatedStart};
    --surface-elevated-end: ${({ theme }) => theme.colors.elevatedEnd};
    --surface-quiet: ${({ theme }) => theme.colors.quiet};
  }

  html,
  body,
  #root {
    background: ${({ theme }) => theme.colors.background};
    color: ${({ theme }) => theme.colors.text};
    transition:
      background-color 220ms ease,
      color 220ms ease;
  }
`;

function getInitialMode() {
  if (typeof window === "undefined") {
    return "dark";
  }

  const savedThemeState = window.localStorage.getItem(THEME_STORAGE_KEY);
  const now = new Date();

  if (savedThemeState) {
    try {
      const parsed = JSON.parse(savedThemeState);

      if (
        (parsed.mode === "dark" || parsed.mode === "light") &&
        parsed.overrideUntil &&
        Number(parsed.overrideUntil) > now.getTime()
      ) {
        return parsed.mode;
      }
    } catch {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    }
  }

  return getTimeBasedMode(now);
}

function getTimeBasedMode(date) {
  const hour = date.getHours();
  return hour >= AUTO_LIGHT_START_HOUR && hour < AUTO_DARK_START_HOUR
    ? "light"
    : "dark";
}

function getNextBoundaryTimestamp(date) {
  const nextBoundary = new Date(date);
  const hour = date.getHours();

  if (hour >= AUTO_LIGHT_START_HOUR && hour < AUTO_DARK_START_HOUR) {
    nextBoundary.setHours(AUTO_DARK_START_HOUR, 0, 0, 0);
    return nextBoundary.getTime();
  }

  if (hour < AUTO_LIGHT_START_HOUR) {
    nextBoundary.setHours(AUTO_LIGHT_START_HOUR, 0, 0, 0);
    return nextBoundary.getTime();
  }

  nextBoundary.setDate(nextBoundary.getDate() + 1);
  nextBoundary.setHours(AUTO_LIGHT_START_HOUR, 0, 0, 0);
  return nextBoundary.getTime();
}

export function AppThemeProvider({ children }) {
  const [mode, setMode] = useState(getInitialMode);
  const theme = mode === "light" ? lightTheme : darkTheme;

  useEffect(() => {
    document.documentElement.dataset.theme = mode;
    document.body.dataset.theme = mode;
  }, [mode]);

  useEffect(() => {
    function syncThemeToTime() {
      const savedThemeState = window.localStorage.getItem(THEME_STORAGE_KEY);
      const now = new Date();

      if (savedThemeState) {
        try {
          const parsed = JSON.parse(savedThemeState);

          if (parsed.overrideUntil && Number(parsed.overrideUntil) > now.getTime()) {
            if (parsed.mode !== mode) {
              setMode(parsed.mode);
            }
            return;
          }
        } catch {
          window.localStorage.removeItem(THEME_STORAGE_KEY);
        }
      }

      const nextMode = getTimeBasedMode(now);
      if (nextMode !== mode) {
        setMode(nextMode);
      }
    }

    syncThemeToTime();
    const intervalId = window.setInterval(syncThemeToTime, 60_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [mode]);

  const value = useMemo(
    () => ({
      mode,
      isDark: mode === "dark",
      toggleMode() {
        const now = new Date();
        const nextMode = mode === "dark" ? "light" : "dark";
        const overrideUntil = getNextBoundaryTimestamp(now);

        window.localStorage.setItem(
          THEME_STORAGE_KEY,
          JSON.stringify({
            mode: nextMode,
            overrideUntil,
          }),
        );

        setMode(nextMode);
      },
    }),
    [mode],
  );

  return (
    <ThemeModeContext.Provider value={value}>
      <ThemeProvider theme={theme}>
        <GlobalThemeStyles />
        {children}
      </ThemeProvider>
    </ThemeModeContext.Provider>
  );
}

export function useThemeMode() {
  const value = useContext(ThemeModeContext);

  if (!value) {
    throw new Error("useThemeMode must be used within AppThemeProvider.");
  }

  return value;
}
