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
    --color-canvas: ${({ theme }) => theme.colors.canvas};
    --color-surface: ${({ theme }) => theme.colors.surface};
    --color-surface-subtle: ${({ theme }) => theme.colors.surfaceSubtle};
    --color-surface-raised: ${({ theme }) => theme.colors.surfaceRaised};
    --color-border: ${({ theme }) => theme.colors.border};
    --color-border-strong: ${({ theme }) => theme.colors.borderStrong};
    --color-text: ${({ theme }) => theme.colors.text};
    --color-text-strong: ${({ theme }) => theme.colors.textStrong};
    --color-text-muted: ${({ theme }) => theme.colors.textMuted};
    --color-text-subtle: ${({ theme }) => theme.colors.textSubtle};
    --color-accent: ${({ theme }) => theme.colors.accent};
    --color-accent-strong: ${({ theme }) => theme.colors.accentStrong};
    --color-accent-contrast: ${({ theme }) => theme.colors.accentContrast};
    --color-success: ${({ theme }) => theme.colors.success};
    --color-warning: ${({ theme }) => theme.colors.warning};
    --color-danger: ${({ theme }) => theme.colors.danger};
    --color-info: ${({ theme }) => theme.colors.info};
    --color-scrim: ${({ theme }) => theme.colors.scrim};
    --shadow-overlay: ${({ theme }) => theme.colors.shadow};

    --font-sans: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    --radius-xs: 4px;
    --radius-sm: 6px;
    --radius-md: 10px;
    --radius-lg: 12px;
    --radius-pill: 999px;
    --space-1: 4px;
    --space-2: 8px;
    --space-3: 12px;
    --space-4: 16px;
    --space-5: 20px;
    --space-6: 24px;
    --space-8: 32px;
    --container-max: 1440px;
    --transition-fast: 140ms ease;
    --transition-base: 200ms ease;
  }

  html,
  body,
  #root {
    min-height: 100%;
    background: ${({ theme }) => theme.colors.canvas};
    color: ${({ theme }) => theme.colors.text};
  }

  body {
    margin: 0;
    transition: background-color 200ms ease, color 200ms ease;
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
