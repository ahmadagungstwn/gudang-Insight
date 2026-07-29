export function PageState({
  isLoading,
  error,
  children,
  loadingText = "Memuat data...",
  onRetry,
}) {
  if (isLoading) {
    return (
      <div className="page-state" role="status" aria-live="polite">
        <div className="page-state-copy">
          <strong>{loadingText}</strong>
          <span>Data terbaru sedang disiapkan.</span>
        </div>
        <div className="skeleton-stack" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-state is-error" role="alert">
        <div className="page-state-copy">
          <strong>Data belum dapat ditampilkan</strong>
          <span>{error}</span>
        </div>
        {onRetry ? (
          <button type="button" className="secondary-button" onClick={onRetry}>
            Coba lagi
          </button>
        ) : null}
      </div>
    );
  }

  return children;
}
