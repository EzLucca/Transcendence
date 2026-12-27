// Shape returned by GET /api/sessions (snake_case, like the backend JSON).
export type Session = {
  id: number;
  sport: string;
  title: string;
  description: string; // "" when there is none
  date: number; // unix timestamp in seconds: holds both the date and the time
  location: string;
  duration: number; // minutes
  max_participants: number;
  participants: number;
  joined: boolean; // true if the logged-in user has joined
};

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
