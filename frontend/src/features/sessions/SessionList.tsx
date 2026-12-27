import { useEffect, useState } from "react";
import SessionCard from "./SessionCard";
import SessionPopup from "./SessionPopup";
import { useAuth } from "../users/AuthProvider";
import { fetchSessions } from "./sessionsApi";
import type { Session } from "./sessionTypes";

function SessionList() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // Store only the id, not a copy: the popup then always shows the latest
  // data from `sessions`, also after the list reloads on login.
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const selectedSession = sessions.find((s) => s.id === selectedId) ?? null;

  // Load sessions when the list first appears, and again when the user
  // logs in or out, so "joined" matches the current user.
  useEffect(() => {
    // Ignore a late response if the list was removed in the meantime.
    let active = true;

    // useEffect's function can't be async itself, so define one inside and call it.
    async function loadSessions() {
      // Clear an error from an earlier failed load, e.g. before logging in.
      setError("");
      try {
        const data = await fetchSessions();
        if (active) setSessions(data);
      } catch {
        if (active) setError("Could not load sessions. Please refresh to try again.");
      } finally {
        if (active) setLoading(false);
      }
    }

    loadSessions();

    return () => {
      active = false;
    };
  }, [user?.id]);

  // Replace the joined session with the updated one from the backend,
  // so spots left updates on the card and in the popup.
  const handleJoined = (updated: Session) => {
    setSessions((current) => current.map((s) => (s.id === updated.id ? updated : s)));
  };

  if (loading) return <p role="status">Loading sessions…</p>;
  if (error)
    return (
      <p role="alert" className="text-error">
        {error}
      </p>
    );
  if (sessions.length === 0) return <p>No sessions yet.</p>;

  return (
    <>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {sessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            onJoin={() => setSelectedId(session.id)}
          />
        ))}
      </div>

      {selectedSession && (
        <SessionPopup
          session={selectedSession}
          onClose={() => setSelectedId(null)}
          onJoined={handleJoined}
        />
      )}
    </>
  );
}

export default SessionList;
