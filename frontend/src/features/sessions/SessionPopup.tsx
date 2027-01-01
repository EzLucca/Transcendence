import { useState } from "react";
import Popup from "@/components/ui/Popup";
import Button from "@/components/ui/Button";
import AuthPopup from "../users/AuthPopup";
import { useAuth } from "../users/AuthProvider";
import { formatDate, formatTime, joinSession, leaveSession } from "./sessionsApi";
import type { Session } from "@/types";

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

  const handleJoinOrLeave = async () => {
    // Guests log in first, then come back to this popup.
    if (!user) {
      setShowLogin(true);
      return;
    }

    if (session.joined) {
      const wantsToLeave = window.confirm("Leave this session?");
      if (!wantsToLeave) return;
    }

    setError("");
    setJoining(true);
    try {
      // The backend answers with this session's fresh data (participants, joined).
      if (session.joined) {
        onJoined(await leaveSession(session.id));
      } else {
        onJoined(await joinSession(session.id));
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : "Something went wrong");
    } finally {
      setJoining(false);
    }
  };

  if (showLogin) {
    return <AuthPopup onClose={() => setShowLogin(false)} />;
  }

  let buttonText = "Join session";
  if (session.joined) buttonText = "Leave session";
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
          className={"mt-2 bg-highlight"}
          onClick={handleJoinOrLeave}
          disabled={(isFull && !session.joined) || joining}
        >
          {buttonText}
        </Button>
      </div>
    </Popup>
  );
}

export default SessionPopup;
