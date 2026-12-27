import Popup from "../../components/ui/Popup";
import Button from "../../components/ui/Button";
import { formatDate, formatTime } from "./sessionTypes";
import type { Session } from "./sessionTypes";

type SessionPopupProps = {
  session: Session;
  onClose: () => void;
};

function SessionPopup({ session, onClose }: SessionPopupProps) {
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
        {/* TODO: call the sessions API */}
        <Button className="mt-2 bg-highlight">Join session</Button>
      </div>
    </Popup>
  );
}

export default SessionPopup;
