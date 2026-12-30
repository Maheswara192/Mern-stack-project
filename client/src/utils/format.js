export function formatRelative(dateString) {
  if (!dateString) return "Not yet";
  const date = new Date(dateString);
  const minutes = Math.max(0, Math.round((Date.now() - date.getTime()) / 60000));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (minutes < 1440) return `${Math.floor(minutes / 60)}h ago`;
  return `${Math.floor(minutes / 1440)}d ago`;
}

export function formatStatus(status) {
  return status.charAt(0).toUpperCase() + status.slice(1);
}
