export function PageState({ isLoading, error, children, loadingText = "Memuat data..." }) {
  if (isLoading) {
    return <div className="page-feedback">{loadingText}</div>;
  }

  if (error) {
    return <div className="page-feedback is-error">{error}</div>;
  }

  return children;
}
