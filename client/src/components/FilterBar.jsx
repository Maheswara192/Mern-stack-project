export default function FilterBar({ filters, onChange, onCreate }) {
  return (
    <section className="filter-bar">
      <label className="search-field">
        <span>Search</span>
        <input
          value={filters.search}
          onChange={(event) => onChange({ search: event.target.value, page: 1 })}
          placeholder="Search incidents or services"
        />
      </label>
      <label>
        <span>Status</span>
        <select value={filters.status} onChange={(event) => onChange({ status: event.target.value, page: 1 })}>
          <option value="">All statuses</option>
          <option value="open">Open</option>
          <option value="investigating">Investigating</option>
          <option value="mitigated">Mitigated</option>
          <option value="resolved">Resolved</option>
        </select>
      </label>
      <label>
        <span>Severity</span>
        <select value={filters.severity} onChange={(event) => onChange({ severity: event.target.value, page: 1 })}>
          <option value="">All severities</option>
          {["SEV1", "SEV2", "SEV3", "SEV4"].map((severity) => <option key={severity}>{severity}</option>)}
        </select>
      </label>
      <label>
        <span>Service</span>
        <input
          value={filters.service}
          onChange={(event) => onChange({ service: event.target.value, page: 1 })}
          placeholder="Any service"
        />
      </label>
      <button className="primary-button" type="button" onClick={onCreate}>+ New incident</button>
    </section>
  );
}
