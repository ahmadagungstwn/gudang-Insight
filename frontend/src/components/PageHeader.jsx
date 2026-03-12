export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  searchPlaceholder = "Cari data",
  searchValue = "",
  onSearchChange,
}) {
  return (
    <section className="page-header">
      <div className="page-header-copy">
        <div className="eyebrow">{eyebrow}</div>
        <h1>{title}</h1>
        <p>{description}</p>
      </div>
      <div className="page-header-actions">
        {onSearchChange ? (
          <input
            className="search-field search-input"
            value={searchValue}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder={searchPlaceholder}
          />
        ) : (
          <div className="search-field">{searchPlaceholder}</div>
        )}
        {actions}
      </div>
    </section>
  );
}
