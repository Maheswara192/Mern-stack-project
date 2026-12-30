export function sendSuccess(response, statusCode, data, meta) {
  const body = { success: true, data };
  if (meta !== undefined) {
    body.meta = meta;
  }
  return response.status(statusCode).json(body);
}
