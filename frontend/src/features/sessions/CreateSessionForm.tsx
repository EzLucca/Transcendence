import { useState } from "react";
import ButtonNav from "../../components/ui/ButtonNav";

const sports = ["Climbing", "Running", "Skate", "Swim", "Judo", "Gym", "Cycling", "Other"] as const;

type CreateSessionFormProps = {
  popup: "Create" | "Messages";
  onClose: () => void;
};

function CreateSessionForm({ popup, onClose }: CreateSessionFormProps) {
  const [sport, setSport] = useState<string>("Climbing");
  const [visibility, setVisibility] = useState<"Everyone" | "Just me">("Everyone");
  const [participants, setParticipants] = useState(10);

  const inputClass =
    "w-full min-w-0 border-2 border-black bg-white px-3 py-2.5 font-mono text-sm outline-none focus:ring-2 focus:ring-[#C9503A]";

  const labelClass = "mb-2 block font-mono text-xs font-bold uppercase";

  return (
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-form-title"
        onClick={(event) => event.stopPropagation()}
        className="relative max-h-[90vh] max-w-[500px] overflow-y-auto border-2 border-black bg-[#EFEFEA] p-5 shadow-[10px_10px_0_#C9503A] sm:p-6"
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between gap-3 border-b-2 border-black pb-4 pr-1">
          <h2 id="create-form-title" className="font-mono text-xl font-bold uppercase">
            {" "}
            New Session{" "}
          </h2>

          <ButtonNav onClick={onClose}>Close ✕</ButtonNav>
        </div>

        {popup === "Create" && (
          <form
            className="flex flex-col gap-5"
            onSubmit={(event) => {
              event.preventDefault();
              // Connect your session creation logic here.
            }}
          >
            {/* Sport */}
            <fieldset>
              <legend className={labelClass}>Sport</legend>

              <div className="flex flex-wrap gap-2">
                {sports.map((item) => (
                  <div key={item} className="font-mono text-xs font-bold">
                    <ButtonNav
                      color={sport === item ? "#000" : "#FFFFFF"}
                      textColor={sport === item ? "#FFFFFF" : "#000000"}
                      onClick={() => setSport(item)}
                      type="button"
                    >
                      {item}
                    </ButtonNav>
                  </div>
                ))}
              </div>
            </fieldset>

            {/* Visibility */}
            <fieldset>
              <legend className={labelClass}>Who can see it</legend>

              <div className="flex flex-wrap gap-2">
                {(["Everyone", "Just me"] as const).map((item) => (
                  <div key={item} className="font-mono text-xs font-bold">
                    <ButtonNav
                      color={visibility === item ? "#000" : "#FFFFFF"}
                      textColor={visibility === item ? "#FFFFFF" : "#000000"}
                      onClick={() => setVisibility(item)}
                      type="button"
                    >
                      {item}
                    </ButtonNav>
                  </div>
                ))}
              </div>

              <p className="mt-2 pt-5 font-mono text-xs opacity-60">
                {visibility === "Everyone"
                  ? "Shown in Discover so others can join."
                  : "Only you can see this session."}
              </p>
            </fieldset>

            {/* Title */}
            <label>
              <span className={labelClass}>Title</span>
              <input name="title" required placeholder="Sunday long run" className={inputClass} />
            </label>

            {/* Date and time */}
            <div className="grid grid-cols-2 gap-3">
              <label>
                <span className={labelClass}>Date</span>
                <input name="date" type="date" required className={inputClass} />
              </label>

              <label>
                <span className={labelClass}>Time</span>
                <input name="time" type="time" required className={inputClass} />
              </label>
            </div>

            {/* Location */}
            <label>
              <span className={labelClass}>Location</span>
              <input name="location" required placeholder="e.g. Kallio" className={inputClass} />
            </label>

            {/* Description */}
            <label>
              <span className={labelClass}>Short description</span>
              <textarea
                name="description"
                rows={2}
                placeholder="Easy pace, 10 km. Coffee after."
                className={`${inputClass} resize-y`}
              />
            </label>

            {/* Max participants */}
            <fieldset>
              <legend className={labelClass}>Max participants</legend>

              <div className="flex min-h-11">
                <button
                  type="button"
                  disabled={participants <= 1}
                  onClick={() => setParticipants((n) => Math.max(1, n - 1))}
                  className="w-[52px] border-2 border-black bg-white font-mono text-xl font-bold hover:bg-[#FFD400] disabled:opacity-40"
                  aria-label="Decrease participants"
                >
                  −
                </button>

                <div className="flex flex-1 items-center justify-center border-y-2 border-black font-mono font-bold">
                  {participants}
                </div>

                <button
                  type="button"
                  disabled={participants >= 100}
                  onClick={() => setParticipants((n) => Math.min(100, n + 1))}
                  className="w-[52px] border-2 border-black bg-white font-mono text-xl font-bold hover:bg-[#FFD400] disabled:opacity-40"
                  aria-label="Increase participants"
                >
                  +
                </button>
              </div>
            </fieldset>

            {/* Submit */}
            <button
              type="submit"
              className="min-h-[52px] border-2 border-black bg-[#0A0A0A] px-4 font-mono font-bold uppercase text-white transition-colors hover:scale-105 hover:bg-[#C9503A] hover:shadow-[5px_5px_0_#0A0A0A]"
            >
              Create session →
            </button>
          </form>
        )}
      </section>
    </div>
  );
}

export default CreateSessionForm;
