// Turn any axios error into a friendly message. Never show stack traces or raw objects.
export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.code === 'ERR_CANCELED') return null;
  if (!err?.response) {
    if (err?.code === 'ECONNABORTED') return 'The server took too long to respond. Please try again.';
    return 'Cannot reach the server. Check your connection or try again later.';
  }
  const { status, data } = err.response;
  const serverMsg = typeof data?.message === 'string' ? data.message : null;
  switch (status) {
    case 400: {
      const first = Array.isArray(data?.errors) && data.errors[0]?.message;
      return first || serverMsg || 'Some of the information is invalid.';
    }
    case 401:
      return serverMsg || 'Invalid credentials.';
    case 403:
      return 'You are not allowed to access this employee.';
    case 404:
      return serverMsg || 'Not found.';
    case 409:
      return serverMsg || 'That record already exists.';
    case 413:
      return 'The file is too large.';
    case 429:
      return serverMsg || 'Too many attempts. Please wait a few minutes and try again.';
    default:
      return status >= 500 ? 'The server had a problem. Please try again later.' : serverMsg || fallback;
  }
}

// Map backend field errors (400) to { field: message } for inline display.
export function getFieldErrors(err) {
  const out = {};
  const list = err?.response?.data?.errors;
  if (Array.isArray(list)) list.forEach((e) => { if (e.field && !out[e.field]) out[e.field] = e.message; });
  return out;
}
