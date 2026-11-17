import { useState } from "react";
import Popup from "../../components/ui/Popup";
import Button from "../../components/ui/Button";
import InputField from "../../components/ui/InputField";
import TextAreaField from "../../components/ui/TextAreaField";
import NumberSelector from "../../components/ui/NumberSelector";

const sports = ["Climbing", "Running", "Skate", "Swim", "Judo", "Gym", "Cycling", "Other"] as const;

type CreateSessionFormProps = {
  popup: "Create" | "Messages";
  onClose: () => void;
};

function CreateSessionForm({ popup, onClose }: CreateSessionFormProps) {
  const [sport, setSport] = useState<string>("Climbing");
  const [visibility, setVisibility] = useState<"Everyone" | "Just me">("Everyone");
  const [participants, setParticipants] = useState(10);

  return (
    <Popup title="New Session" onClose={onClose}>
      {popup === "Create" && (
        <form
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault();
            // Connect your session creation logic here.
          }}
        >
          {/* Sport */}
          <fieldset className="space-y-3">
            <legend className="label-text">Sport</legend>

            <div className="option-list">
              {sports.map((item) => (
                <Button
                  key={item}
                  className={sport === item ? "bg-highlight" : ""}
                  aria-pressed={sport === item}
                  onClick={() => setSport(item)}
                  type="button"
                >
                  {item}
                </Button>
              ))}
            </div>
          </fieldset>

          {/* Visibility */}
          <fieldset className="space-y-3">
            <legend className="label-text">Who can see it</legend>

            <div className="option-list">
              {(["Everyone", "Just me"] as const).map((item) => (
                <Button
                  key={item}
                  className={visibility === item ? "bg-highlight" : ""}
                  aria-pressed={visibility === item}
                  onClick={() => setVisibility(item)}
                  type="button"
                >
                  {item}
                </Button>
              ))}
            </div>

            <p className="text-sm">
              {visibility === "Everyone"
                ? "Shown in Discover so others can join."
                : "Only you can see this session."}
            </p>
          </fieldset>

          <InputField label="Title" name="title" required placeholder="Sunday long run" />

          <div className="grid gap-4 sm:grid-cols-2">
            <InputField label="Date" name="date" type="date" required />
            <InputField label="Time" name="time" type="time" required />
          </div>

          <InputField label="Location" name="location" required placeholder="e.g. Kallio" />

          {/* Description */}
          <TextAreaField
            label="Short description"
            name="description"
            rows={2}
            placeholder="Easy pace, 10 km. Coffee after."
          />

          <NumberSelector
            label="Max participants"
            value={participants}
            min={1}
            max={100}
            onChange={setParticipants}
          />

          {/* Submit */}
          <Button type="submit">Create session →</Button>
        </form>
      )}
    </Popup>
  );
}

export default CreateSessionForm;
