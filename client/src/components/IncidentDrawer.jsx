import { useEffect, useState } from "react";

import Modal from "./Modal";
import { getErrorMessage, incidentApi } from "../api/incidentApi";
import { formatRelative, formatStatus } from "../utils/format";

const allowedTransitions = {
  open: ["investigating", "mitigated", "resolved"],
  investigating: ["mitigated", "resolved"],
  mitigated: ["resolved", "investigating"],
  resolved: ["investigating"]
};

export default function IncidentDrawer({ incidentId, open, onClose, onChanged, onDeleted }) {
  const [incident, setIncident] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [toast, setToast] = useState("");
  const [timeline, setTimeline] = useState({ message: "", author: "" });
  const [rootCause, setRootCause] = useState("");
  const [resolving, setResolving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  async function load() {
    if (!incidentId) return;
    setLoading(true);
    setError("");
    try {
      const response = await incidentApi.get(incidentId);
      setIncident(response.data.data);
      setEditForm({
        title: response.data.data.title,
        description: response.data.data.description,
        service: response.data.data.service,
        severity: response.data.data.severity
      });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (open) load();
  }, [open, incidentId]);

  function notify(message) {
    setToast(message);
    window.setTimeout(() => setToast(""), 3000);
  }

  async function transition(nextStatus) {
    if (nextStatus === "resolved") {
      setResolving(true);
      return;
    }
    await applyTransition(nextStatus);
  }

  async function applyTransition(nextStatus, requiredRootCause) {
    if (nextStatus === "resolved" && (!requiredRootCause || requiredRootCause.trim().length < 10)) {
      setError("A rootCause summary of at least 10 characters is required.");
      return;
    }
    setError("");
    try {
      const payload = { status: nextStatus };
      if (requiredRootCause) payload.rootCause = requiredRootCause;
      const response = await incidentApi.update(incidentId, payload);
      setIncident(response.data.data);
      setResolving(false);
      setRootCause("");
      notify(`Incident moved to ${formatStatus(nextStatus)}.`);
      onChanged();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function addTimeline(event) {
    event.preventDefault();
    setError("");
    try {
      await incidentApi.addUpdate(incidentId, timeline);
      setTimeline({ message: "", author: "" });
      await load();
      notify("Timeline update added.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function saveEdit(event) {
    event.preventDefault();
    setError("");
    try {
      const response = await incidentApi.update(incidentId, editForm);
      setIncident(response.data.data);
      setEditing(false);
      notify("Incident updated.");
      onChanged();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  async function deleteIncident() {
    try {
      await incidentApi.delete(incidentId);
      setConfirmDelete(false);
      notify("Incident deleted.");
      onDeleted();
      onClose();
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    }
  }

  if (!open) return null;

  return (
    <div className="drawer-backdrop" role="presentation" onMouseDown={onClose}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label="Incident detail" onMouseDown={(event) => event.stopPropagation()}>
        <header className="drawer-header">
          <div>
            <span className="drawer-kicker">Incident detail</span>
            <h2>{loading ? "Loading…" : incident?.title}</h2>
          </div>
          <button className="icon-button" type="button" aria-label="Close" onClick={onClose}>×</button>
        </header>

        {toast && <div className="toast">{toast}</div>}
        {error && <div className="error-banner drawer-error"><span>{error}</span><button type="button" onClick={() => setError("")}>Dismiss</button></div>}

        {incident && (
          <div className="drawer-content">
            {!editing ? (
              <>
                <div className="incident-summary">
                  <div><span>Severity</span><strong className={`severity severity-${incident.severity.toLowerCase()}`}>{incident.severity}</strong></div>
                  <div><span>Status</span><strong className={`status status-${incident.status}`}>{formatStatus(incident.status)}</strong></div>
                  <div><span>Service</span><strong>{incident.service}</strong></div>
                </div>
                <p className="incident-description">{incident.description}</p>
              </>
            ) : (
              <form className="incident-form edit-form" onSubmit={saveEdit}>
                <label><span>Title</span><input value={editForm.title} onChange={(event) => setEditForm({ ...editForm, title: event.target.value })} /></label>
                <label><span>Description</span><textarea value={editForm.description} onChange={(event) => setEditForm({ ...editForm, description: event.target.value })} /></label>
                <div className="form-grid">
                  <label><span>Service</span><input value={editForm.service} onChange={(event) => setEditForm({ ...editForm, service: event.target.value })} /></label>
                  <label><span>Severity</span><select value={editForm.severity} onChange={(event) => setEditForm({ ...editForm, severity: event.target.value })}>{["SEV1","SEV2","SEV3","SEV4"].map((severity) => <option key={severity}>{severity}</option>)}</select></label>
                </div>
                <footer><button className="secondary-button" type="button" onClick={() => setEditing(false)}>Cancel</button><button className="primary-button" type="submit">Save changes</button></footer>
              </form>
            )}

            <section className="drawer-section">
              <div className="section-heading"><h3>Status</h3></div>
              <div className="transition-actions">
                {(allowedTransitions[incident.status] || []).map((status) => (
                  <button className={status === "resolved" ? "resolve-button" : "secondary-button"} type="button" key={status} onClick={() => transition(status)}>
                    → {formatStatus(status)}
                  </button>
                ))}
              </div>
              {resolving && (
                <div className="resolve-panel">
                  <label>
                    <span>Root cause summary</span>
                    <textarea value={rootCause} onChange={(event) => setRootCause(event.target.value)} placeholder="Minimum 10 characters" />
                  </label>
                  <div>
                    <button className="secondary-button" type="button" onClick={() => setResolving(false)}>Cancel</button>
                    <button className="resolve-button" type="button" onClick={() => applyTransition("resolved", rootCause)}>Resolve incident</button>
                  </div>
                </div>
              )}
            </section>

            <section className="drawer-section">
              <div className="section-heading"><h3>Timeline</h3></div>
              <div className="timeline">
                {[...(incident.timeline || [])].reverse().map((entry) => (
                  <article key={entry._id}>
                    <div className="timeline-dot" />
                    <div><p>{entry.message}</p><span>{entry.author} · {formatRelative(entry.createdAt)}</span></div>
                  </article>
                ))}
              </div>
              <form className="timeline-form" onSubmit={addTimeline}>
                <input value={timeline.message} onChange={(event) => setTimeline({ ...timeline, message: event.target.value })} placeholder="Timeline update" />
                <input value={timeline.author} onChange={(event) => setTimeline({ ...timeline, author: event.target.value })} placeholder="Author name" />
                <button className="secondary-button" type="submit" disabled={timeline.message.trim().length < 3 || timeline.author.trim().length < 2}>Add update</button>
              </form>
            </section>

            <footer className="drawer-footer">
              <button className="secondary-button" type="button" onClick={() => setEditing(true)}>Edit incident</button>
              <button className="danger-button" type="button" onClick={() => setConfirmDelete(true)}>Delete</button>
            </footer>
          </div>
        )}
      </aside>

      <Modal open={confirmDelete} title="Delete incident?" onClose={() => setConfirmDelete(false)} size="small">
        <div className="confirm-content">
          <p>This permanently removes the incident and its timeline.</p>
          {error && <div className="form-error">{error}</div>}
          <footer>
            <button className="secondary-button" type="button" onClick={() => setConfirmDelete(false)}>Cancel</button>
            <button className="danger-button" type="button" onClick={deleteIncident}>Delete incident</button>
          </footer>
        </div>
      </Modal>
    </div>
  );
}
