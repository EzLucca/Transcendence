import Popup from "../../components/ui/Popup";
import Button from "../../components/ui/Button";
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
          {session.date} · {session.time} · {session.location}
        </p>
        {session.description && <p>{session.description}</p>}
        <p>
          {session.participants} / {session.maxParticipants} going
        </p>
        {/* TODO: call the sessions API */}
        <Button className="mt-2 bg-highlight">Join session</Button>
      </div>
    </Popup>
  );
}

export default SessionPopup;
