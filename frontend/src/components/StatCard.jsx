export function StatCard({ label, value, hint, trend, tone = "default" }) {
  return (
    <article className={`stat-card tone-${tone}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-hint">{hint}</div>
      {trend ? <div className="stat-trend">{trend}</div> : null}
    </article>
  );
}
