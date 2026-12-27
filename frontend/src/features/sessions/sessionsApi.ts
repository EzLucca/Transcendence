import type { Session } from "./sessionTypes";

// Fetch all sessions. The login cookie is sent automatically,
// so the backend can mark the ones the user has joined.
export async function fetchSessions(): Promise<Session[]> {
  const response = await fetch("/api/sessions");

  if (!response.ok) {
    throw new Error("Failed to fetch sessions");
  }

  return response.json();
}
