import { useState } from "react";
import Popup from "../../components/ui/Popup";
import Button from "../../components/ui/Button";
import AuthPopup from "../users/AuthPopup";
import { useAuth } from "../users/AuthProvider";
import { formatDate, formatTime, joinSession } from "./sessionsApi";
import type { Session } from "../../types";

type SessionPopupProps = {
  session: Session;
  onClose: () => void;
  onJoined: (joinedSession: Session) => void;
};

function SessionPopup({ session, onClose, onJoined }: SessionPopupProps) {
  const { user } = useAuth();
  const [showLogin, setShowLogin] = useState(false);
  const [joining, setJoining] = useState(false);
  const [error, setError] = useState("");

  const isFull = session.participants >= session.max_participants;

  const handleJoin = async () => {
    // Guests log in first, then come back to this popup.
    if (!user) {
      setShowLogin(true);
      return;
    }

    setError("");
    setJoining(true);
    try {
      // The backend answers with this session's fresh data (participants, joined).
      const joinedSession = await joinSession(session.id);
      onJoined(joinedSession); //handleJoined(joinedSession);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Failed to join session");
    } finally {
      setJoining(false);
    }
  };

  if (showLogin) {
    return <AuthPopup onClose={() => setShowLogin(false)} />;
  }

  let buttonText = "Join session";
  if (session.joined) buttonText = "Joined";
  else if (isFull) buttonText = "Session full";
  else if (joining) buttonText = "Joining…";

  return (
    <Popup title={session.title} onClose={onClose}>
      <div className="space-y-2">
        <p className="label-text">{session.sport}</p>
        <p>
          {formatDate(session.date)} · {formatTime(session.date)} · {session.location}
        </p>
        {session.description && <p>{session.description}</p>}
        <p>
          {session.participants} / {session.max_participants} going
        </p>
        {error && (
          <p role="alert" className="text-error">
            {error}
          </p>
        )}
        <Button
          className="mt-2 bg-highlight"
          onClick={handleJoin}
          disabled={session.joined || isFull || joining}
        >
          {buttonText}
        </Button>
      </div>
    </Popup>
  );
}

export default SessionPopup;
