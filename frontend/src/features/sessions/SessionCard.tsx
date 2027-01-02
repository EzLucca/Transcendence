import TextButton from "@/components/ui/TextButton";
import { formatDate, formatTime } from "./sessionsApi";
import type { Session } from "@/types";
import tennisIcon from "@/assets/icons/tennisIcon.svg";
import basketballIcon from "@/assets/icons/basketballIcon.svg";
import runningIcon from "@/assets/icons/runningIcon.svg";
import footballIcon from "@/assets/icons/footballIcon.svg";

type SessionCardProps = {
  session: Session;
  onJoin: () => void;
};

const sportColors = [
  "bg-sport-blue",
  "bg-sport-red",
  "bg-sport-green",
  "bg-sport-raspberry",
  "bg-sport-purple",
  "bg-sport-teal",
  "bg-sport-olive",
  "bg-sport-ocean",
  "bg-sport-maroon",
  "bg-sport-slate",
  "bg-sport-black",
  "bg-sport-brown"
];

const sportIcons: Record<string, string> = {
  Tennis: tennisIcon,
  Basketball: basketballIcon,
  Running: runningIcon,
  Football: footballIcon
};

function SessionCard({ session, onJoin }: SessionCardProps) {
  const icon = sportIcons[session.sport];

  return (
    <article className="h-full rounded-box bg-content-bg p-4 hover-lift" onClick={onJoin}>
      <div className="label-text mb-4 flex items-center justify-between gap-4">
        <p
          className={`flex items-center gap-1 px-2 py-1 text-white ${sportColors[session.sport_id % sportColors.length]}`}
        >
          {icon && <img src={icon} alt="" className="size-4" />}
          {session.sport}
        </p>
        <p>{session.max_participants - session.participants} spots left</p>
      </div>
      <p className="font-title text-intro">{session.title}</p>
      <div className="mt-4 flex items-baseline-last justify-between gap-4">
        <p className="font-mono text-label uppercase">
          {formatDate(session.date)} · {formatTime(session.date)}
          <br />
          {session.location}
        </p>
        <TextButton className={session.joined ? "whitespace-nowrap no-underline!" : ""}>
          {session.joined ? "✓ Joined" : "Join"}
        </TextButton>
      </div>
    </article>
  );
}

export default SessionCard;
