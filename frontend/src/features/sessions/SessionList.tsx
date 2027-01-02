import { useEffect, useState } from "react";
import SessionCard from "./SessionCard";
import SessionPopup from "./SessionPopup";
import CreateSessionForm from "./CreateSessionForm";
import { useAuth } from "../users/AuthProvider";
import { fetchSessions } from "./sessionsApi";
import type { Session } from "@/types";

function SessionList() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [showCreateSession, setShowCreateSession] = useState(false);
  const selectedSession = sessions.find((s) => s.id === selectedId) ?? null;

  useEffect(() => {
    // Every run of this effect makes its own new flag.
    let isLatestLoad = true;

    async function loadSessions() {
      setError("");
      try {
        const data = await fetchSessions();
        // Only use the answer if no newer load has started in the meantime.
        if (isLatestLoad) setSessions(data);
      } catch {
        if (isLatestLoad) setError("Could not load sessions. Please refresh to try again.");
      } finally {
        if (isLatestLoad) setLoading(false);
      }
    }

    loadSessions();

    return () => {
      isLatestLoad = false;
    };
  }, [user?.id]);

  const handleJoined = (joinedSession: Session) => {
    const sessionsAfterJoin = sessions.map((s) => {
      if (s.id === joinedSession.id) return joinedSession;
      return s;
    });
    setSessions(sessionsAfterJoin);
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
        <button
          className="focus-ring hover-lift rounded-box border-dashed p-4 text-left"
          onClick={() => setShowCreateSession(true)}
        >
          <p className="label-text mb-4">Nothing fits?</p>
          <p className="font-title text-intro">Create your own session +</p>
        </button>
      </div>
      {showCreateSession && (
        <CreateSessionForm popup="Create" onClose={() => setShowCreateSession(false)} />
      )}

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
