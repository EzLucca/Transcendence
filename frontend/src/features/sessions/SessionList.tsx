import { useState } from "react";
import SessionCard from "./SessionCard";
import SessionPopup from "./SessionPopup";
import { mockSessions } from "./mockSessions";
import type { Session } from "./sessionTypes";

function SessionList() {
  const [selectedSession, setSelectedSession] = useState<Session | null>(null);

  return (
    <>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {mockSessions.map((session) => (
          <SessionCard
            key={session.id}
            session={session}
            onJoin={() => setSelectedSession(session)} // ← 3. Join stores this session
          />
        ))}
      </div>

      {selectedSession && (
        <SessionPopup session={selectedSession} onClose={() => setSelectedSession(null)} />
      )}
    </>
  );
}

export default SessionList;
