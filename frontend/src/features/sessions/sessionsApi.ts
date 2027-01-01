import type { Session } from "../../types";

// Fetch all sessions. The login cookie is sent automatically,
export async function fetchSessions(): Promise<Session[]> {
  const response = await fetch("/api/sessions");

  if (!response.ok) {
    throw new Error("Failed to fetch sessions");
  }

  return response.json();
}

// Join a session as the logged-in user
export async function joinSession(id: number): Promise<Session> {
  const response = await fetch(`/api/sessions/${id}/join`, { method: "POST" });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to join session");
  }

  return response.json();
}

// Leave a session as the joined user
export async function leaveSession(id: number): Promise<Session> {
  const response = await fetch(`/api/sessions/${id}/join`, { method: "DELETE" });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? "Failed to leave session");
  }

  return response.json();
}

// The date part of a session's timestamp, e.g. "Sun 10 Jan".
export function formatDate(date: number): string {
  return new Date(date * 1000).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short"
  });
}

// The time part of a session's timestamp, e.g. "10:00".
export function formatTime(date: number): string {
  return new Date(date * 1000).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit"
  });
}
