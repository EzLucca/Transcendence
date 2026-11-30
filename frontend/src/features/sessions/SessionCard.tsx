import TextButton from "../../components/ui/TextButton";
import type { Session } from "./sessionTypes";

type SessionCardProps = {
  session: Session;
  onJoin: () => void;
};

function SessionCard({ session, onJoin }: SessionCardProps) {
  return (
    <article className="h-full border-2 border-main-text bg-content-bg p-4 hover-lift">
      <div className="label-text flex justify-between gap-4">
        <p>{session.sport}</p>
        <p>{session.maxParticipants - session.participants} spots left</p>
      </div>
      <p className="intro-text font-bold">{session.title}</p>
      <div className="mt-2 flex justify-between gap-4">
        <p>
          {session.date} · {session.time} · {session.location}
        </p>
        <TextButton onClick={onJoin}>Join</TextButton>
      </div>
    </article>
  );
}

export default SessionCard;
