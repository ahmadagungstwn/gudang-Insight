export function Panel({ title, subtitle, extra, className = "", children }) {
  return (
    <section className={`panel ${className}`.trim()}>
      {(title || subtitle || extra) && (
        <div className="panel-header">
          <div>
            {title ? <h2>{title}</h2> : null}
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          {extra ? <div className="panel-extra">{extra}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}
