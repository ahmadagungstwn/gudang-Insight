import { useId } from "react";

export function Panel({ title, subtitle, extra, className = "", children }) {
  const titleId = useId();

  return (
    <section
      className={`panel ${className}`.trim()}
      aria-labelledby={title ? titleId : undefined}
    >
      {(title || subtitle || extra) && (
        <div className="panel-header">
          <div>
            {title ? <h2 id={titleId}>{title}</h2> : null}
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          {extra ? <div className="panel-extra">{extra}</div> : null}
        </div>
      )}
      {children}
    </section>
  );
}
