import { useThemeMode } from "../theme/AppThemeProvider";

export function ThemeToggle({ compact = false }) {
  const { mode, toggleMode } = useThemeMode();
  const nextMode = mode === "dark" ? "terang" : "gelap";

  return (
    <button
      type="button"
      className={`theme-toggle${compact ? " is-compact" : ""}`}
      onClick={toggleMode}
      aria-label={`Aktifkan mode ${nextMode}`}
    >
      <span>
        <strong>Tampilan</strong>
        <small>{mode === "dark" ? "Gelap" : "Terang"}</small>
      </span>
      <span className="theme-toggle-indicator" aria-hidden="true">
        <span />
      </span>
    </button>
  );
}
