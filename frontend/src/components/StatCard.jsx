export function StatCard({
  label,
  title,
  value,
  hint,
  caption,
  trend,
  tone = "default",
}) {
  const resolvedLabel = label || title;
  const resolvedHint = hint || caption;

  return (
    <article className={`stat-card tone-${tone}`}>
      <div className="stat-label">{resolvedLabel}</div>
      <strong className="stat-value">{value}</strong>
      {resolvedHint ? <div className="stat-hint">{resolvedHint}</div> : null}
      {trend ? <div className="stat-trend">{trend}</div> : null}
    </article>
  );
}
