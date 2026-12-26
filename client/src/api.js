// In development the API runs on port 5000. In production we use "/api"
// on the same site, and Vercel rewrites that to the deployed server.
const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.DEV ? "http://localhost:5000/api" : "/api");

// One helper for every API call, so pages do not repeat the fetch setup.
export async function apiRequest(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    // credentials: "include" sends the login cookie with the request.
    // Without it, the server would not know who we are.
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  const data = response.status === 204 ? {} : await response.json();
  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong. Please try again.",
    );
  }
  return data;
}
