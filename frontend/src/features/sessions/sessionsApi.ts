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

// Join a session as the logged-in user. Returns the updated session.
// On failure, throws the backend's message, e.g. "This session is full".
export async function joinSession(id: number): Promise<Session> {
  const response = await fetch(`/api/sessions/${id}/join`, { method: "POST" });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to join session");
  }

  return response.json();
}
