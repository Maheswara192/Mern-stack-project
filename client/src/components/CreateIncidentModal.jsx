import { useState } from "react";

import Modal from "./Modal";
import { getErrorMessage, incidentApi } from "../api/incidentApi";

const emptyForm = {
  title: "",
  description: "",
  service: "",
  severity: "SEV3"
};

export default function CreateIncidentModal({ open, onClose, onCreated }) {
  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
  }

  function validate() {
    const nextErrors = {};
    if (form.title.trim().length < 3) nextErrors.title = "Title must be at least 3 characters.";
    if (form.description.trim().length < 10) nextErrors.description = "Description must be at least 10 characters.";
    if (form.service.trim().length < 2) nextErrors.service = "Service must be at least 2 characters.";
    return nextErrors;
  }

  async function submit(event) {
    event.preventDefault();
    const nextErrors = validate();
    if (Object.keys(nextErrors).length) {
      setErrors(nextErrors);
      return;
    }

    setSaving(true);
    try {
      const response = await incidentApi.create(form);
      setForm(emptyForm);
      setErrors({});
      onCreated(response.data.data);
      onClose();
    } catch (error) {
      setErrors({ form: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} title="Create incident" onClose={onClose}>
      <form className="incident-form" onSubmit={submit}>
        {errors.form && <div className="form-error">{errors.form}</div>}
        <label>
          <span>Title</span>
          <input value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="Brief incident summary" />
          {errors.title && <small>{errors.title}</small>}
        </label>
        <label>
          <span>Description</span>
          <textarea value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="What is happening, who is affected, and how was it detected?" />
          {errors.description && <small>{errors.description}</small>}
        </label>
        <div className="form-grid">
          <label>
            <span>Service</span>
            <input value={form.service} onChange={(event) => update("service", event.target.value)} placeholder="checkout-api" />
            {errors.service && <small>{errors.service}</small>}
          </label>
          <label>
            <span>Severity</span>
            <select value={form.severity} onChange={(event) => update("severity", event.target.value)}>
              {["SEV1", "SEV2", "SEV3", "SEV4"].map((severity) => <option key={severity}>{severity}</option>)}
            </select>
          </label>
        </div>
        <footer>
          <button className="secondary-button" type="button" onClick={onClose}>Cancel</button>
          <button className="primary-button" type="submit" disabled={saving}>{saving ? "Creating…" : "Create incident"}</button>
        </footer>
      </form>
    </Modal>
  );
}
