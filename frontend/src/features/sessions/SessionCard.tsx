import TextButton from "../../components/ui/TextButton";
import type { Session } from "./sessionTypes";

type SessionCardProps = {
  session: Session;
  onJoin: () => void;
};

function SessionCard({ session, onJoin }: SessionCardProps) {
  return (
    <article className="h-full rounded-box bg-content-bg p-4 hover-lift">
      <div className="label-text mb-4 flex justify-between gap-4">
        <p className="bg-highlight px-2">{session.sport}</p>
        <p>{session.maxParticipants - session.participants} spots left</p>
      </div>
      <p className="intro-text font-bold">{session.title}</p>
      <div className="mt-4 flex justify-between gap-4">
        <p>
          {session.date} · {session.time} · {session.location}
        </p>
        <TextButton onClick={onJoin}>Join</TextButton>
      </div>
    </article>
  );
}

export default SessionCard;
