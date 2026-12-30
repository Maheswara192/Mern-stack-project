export default function MetricsBar({ metrics, loading, error, onRetry }) {
  if (error) {
    return (
      <section className="error-banner">
        <span>{error}</span>
        <button type="button" onClick={onRetry}>Retry</button>
      </section>
    );
  }

  if (loading || !metrics) {
    return (
      <section className="metrics-grid" aria-label="Loading reliability metrics">
        {[1, 2, 3, 4].map((item) => <div className="metric-card skeleton" key={item} />)}
      </section>
    );
  }

  const severityCounts = metrics.severityCounts || metrics.bySeverity || {};
  const statusCounts = metrics.statusCounts || metrics.byStatus || {};

  const cards = [
    { label: "Open incidents", value: statusCounts.open ?? 0, tone: "blue" },
    { label: "Investigating", value: statusCounts.investigating ?? 0, tone: "amber" },
    { label: "SEV1 active", value: metrics.activeSev1Count ?? severityCounts.SEV1 ?? 0, tone: "red" },
    { label: "Avg MTTR", value: `${metrics.averageResolutionMinutes ?? metrics.mttrMinutes ?? 0}m`, tone: "green" }
  ];

  return (
    <section className="metrics-grid" aria-label="Reliability metrics">
      {cards.map((card) => (
        <article className="metric-card" key={card.label}>
          <div className={`metric-dot ${card.tone}`} />
          <div>
            <strong>{card.value}</strong>
            <span>{card.label}</span>
          </div>
        </article>
      ))}
    </section>
  );
}
