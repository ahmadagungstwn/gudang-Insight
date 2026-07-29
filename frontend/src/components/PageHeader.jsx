export function PageHeader({
  title,
  description,
  actions,
  searchPlaceholder = "Cari data",
  searchValue = "",
  onSearchChange,
}) {
  return (
    <header className="page-header">
      <div className="page-header-copy">
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="page-header-actions">
        {onSearchChange ? (
          <label className="header-search">
            <span className="sr-only">{searchPlaceholder}</span>
            <input
              className="search-field"
              type="search"
              value={searchValue}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder={searchPlaceholder}
              autoComplete="off"
            />
          </label>
        ) : null}
        {actions}
      </div>
    </header>
  );
}
