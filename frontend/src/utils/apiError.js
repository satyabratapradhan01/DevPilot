/** Turns an axios/fetch error into a message a person can act on. */
export function apiError(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response?.data?.message) return err.response.data.message;
  if (err?.response?.status === 503) return 'The server is starting up. Please try again in a few seconds.';
  if (err?.code === 'ERR_NETWORK' || err?.message === 'Network Error' || err instanceof TypeError) {
    return "Can't reach the DevPilot server. Make sure the backend is running (cd backend && npm run dev).";
  }
  return err?.message || fallback;
}
