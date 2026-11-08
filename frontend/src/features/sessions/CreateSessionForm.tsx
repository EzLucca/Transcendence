import { useState } from "react";
import Button from "../../components/ui/Button";

const sports = ["Climbing", "Running", "Skate", "Swim", "Judo", "Gym", "Cycling", "Other"] as const;

type CreateSessionFormProps = {
  popup: "Create" | "Messages";
  onClose: () => void;
};

function CreateSessionForm({ popup, onClose }: CreateSessionFormProps) {
  const [, setSport] = useState<string>("Climbing");
  const [visibility, setVisibility] = useState<"Everyone" | "Just me">("Everyone");
  const [participants, setParticipants] = useState(10);

  return (
    <div onClick={onClose}>
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-form-title"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Header */}
        <div>
          <h2 id="create-form-title">New Session</h2>

          <Button onClick={onClose}>Close ✕</Button>
        </div>

        {popup === "Create" && (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              // Connect your session creation logic here.
            }}
          >
            {/* Sport */}
            <fieldset>
              <legend>Sport</legend>

              <div>
                {sports.map((item) => (
                  <div key={item}>
                    <Button onClick={() => setSport(item)} type="button">
                      {item}
                    </Button>
                  </div>
                ))}
              </div>
            </fieldset>

            {/* Visibility */}
            <fieldset>
              <legend>Who can see it</legend>

              <div>
                {(["Everyone", "Just me"] as const).map((item) => (
                  <div key={item}>
                    <Button onClick={() => setVisibility(item)} type="button">
                      {item}
                    </Button>
                  </div>
                ))}
              </div>

              <p>
                {visibility === "Everyone"
                  ? "Shown in Discover so others can join."
                  : "Only you can see this session."}
              </p>
            </fieldset>

            {/* Title */}
            <label>
              <span>Title</span>
              <input name="title" required placeholder="Sunday long run" />
            </label>

            {/* Date and time */}
            <div>
              <label>
                <span>Date</span>
                <input name="date" type="date" required />
              </label>

              <label>
                <span>Time</span>
                <input name="time" type="time" required />
              </label>
            </div>

            {/* Location */}
            <label>
              <span>Location</span>
              <input name="location" required placeholder="e.g. Kallio" />
            </label>

            {/* Description */}
            <label>
              <span>Short description</span>
              <textarea name="description" rows={2} placeholder="Easy pace, 10 km. Coffee after." />
            </label>

            {/* Max participants */}
            <fieldset>
              <legend>Max participants</legend>

              <div>
                <button
                  type="button"
                  disabled={participants <= 1}
                  onClick={() => setParticipants((n) => Math.max(1, n - 1))}
                  aria-label="Decrease participants"
                >
                  −
                </button>

                <div>{participants}</div>

                <button
                  type="button"
                  disabled={participants >= 100}
                  onClick={() => setParticipants((n) => Math.min(100, n + 1))}
                  aria-label="Increase participants"
                >
                  +
                </button>
              </div>
            </fieldset>

            {/* Submit */}
            <button type="submit">Create session →</button>
          </form>
        )}
      </section>
    </div>
  );
}

export default CreateSessionForm;
