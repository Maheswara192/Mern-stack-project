import { useCallback, useEffect, useState } from "react";

import { getErrorMessage, incidentApi } from "../api/incidentApi";

export function useIncidents(filters) {
  const [incidents, setIncidents] = useState([]);
  const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await incidentApi.list(filters);
      setIncidents(response.data.data);
      setMeta(response.data.meta);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    load();
  }, [load]);

  return { incidents, meta, loading, error, reload: load };
}
