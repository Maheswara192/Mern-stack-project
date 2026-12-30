import { useMemo, useState } from "react";

import CreateIncidentModal from "./components/CreateIncidentModal";
import FilterBar from "./components/FilterBar";
import IncidentDrawer from "./components/IncidentDrawer";
import IncidentTable from "./components/IncidentTable";
import MetricsBar from "./components/MetricsBar";
import { useIncidents } from "./hooks/useIncidents";
import { useMetrics } from "./hooks/useMetrics";

export default function App() {
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    severity: "",
    service: "",
    page: 1,
    limit: 10,
    sort: "-createdAt"
  });
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const query = useMemo(() => {
    const clean = {};
    for (const [key, value] of Object.entries(filters)) {
      if (value !== "") clean[key] = value;
    }
    return clean;
  }, [filters]);

  const incidents = useIncidents(query);
  const metrics = useMetrics();

  function updateFilters(update) {
    setFilters((current) => ({ ...current, ...update }));
  }

  function refreshAll() {
    incidents.reload();
    metrics.reload();
  }

  return (
    <main className="app-shell">
      <header className="topbar">
        <div className="brand-mark">IP</div>
        <div>
          <h1>IncidentPulse</h1>
          <p>Engineering incident tracker</p>
        </div>
        <span className="environment-pill"><i /> Production view</span>
      </header>

      <div className="content">
        <section className="page-heading">
          <div>
            <span>Operations</span>
            <h2>Incident overview</h2>
          </div>
        </section>

        <MetricsBar {...metrics} onRetry={metrics.reload} />
        <FilterBar filters={filters} onChange={updateFilters} onCreate={() => setCreateOpen(true)} />
        <IncidentTable
          incidents={incidents.incidents}
          loading={incidents.loading}
          error={incidents.error}
          onRetry={incidents.reload}
          onSelect={setSelectedId}
          meta={incidents.meta}
          onPageChange={(page) => updateFilters({ page })}
        />
      </div>

      <CreateIncidentModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={refreshAll}
      />
      <IncidentDrawer
        incidentId={selectedId}
        open={Boolean(selectedId)}
        onClose={() => setSelectedId(null)}
        onChanged={refreshAll}
        onDeleted={refreshAll}
      />
    </main>
  );
}
