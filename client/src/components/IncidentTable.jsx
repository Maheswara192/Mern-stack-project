import { formatRelative, formatStatus } from "../utils/format";

export default function IncidentTable({ incidents, loading, error, onRetry, onSelect, meta, onPageChange }) {
  if (loading) {
    return (
      <div className="table-shell" aria-label="Loading incidents">
        {[1, 2, 3, 4, 5].map((row) => <div className="table-skeleton skeleton" key={row} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state error-state">
        <h3>Could not load incidents</h3>
        <p>{error}</p>
        <button className="secondary-button" type="button" onClick={onRetry}>Try again</button>
      </div>
    );
  }

  if (!incidents.length) {
    return (
      <div className="empty-state">
        <h3>No incidents found</h3>
        <p>Try changing your filters or create a new incident.</p>
      </div>
    );
  }

  return (
    <div className="table-shell">
      <table>
        <thead>
          <tr>
            <th>Incident</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Service</th>
            <th>Updated</th>
          </tr>
        </thead>
        <tbody>
          {incidents.map((incident) => (
            <tr key={incident._id} onClick={() => onSelect(incident._id)}>
              <td>
                <strong>{incident.title}</strong>
                <span>{incident.description}</span>
              </td>
              <td><span className={`severity severity-${incident.severity.toLowerCase()}`}>{incident.severity}</span></td>
              <td><span className={`status status-${incident.status}`}>{formatStatus(incident.status)}</span></td>
              <td>{incident.service}</td>
              <td>{formatRelative(incident.updatedAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <footer className="pagination">
        <span>Page {meta.page} of {Math.max(meta.totalPages, 1)} · {meta.total} incidents</span>
        <div>
          <button type="button" disabled={meta.page <= 1} onClick={() => onPageChange(meta.page - 1)}>Previous</button>
          <button type="button" disabled={meta.page >= meta.totalPages} onClick={() => onPageChange(meta.page + 1)}>Next</button>
        </div>
      </footer>
    </div>
  );
}
