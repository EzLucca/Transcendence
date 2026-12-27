import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import {
  fetchAvailabilityOptions,
  type AvailabilityOptions,
  type AvailabilitySlot
} from "@/features/onboarding/onboardingApi";

type TimesStepProps = {
  availability: AvailabilitySlot[];
  onToggleAvailabilitySlot: (dayId: number, timeSlotId: number) => void;
};

function TimesStep({ availability, onToggleAvailabilitySlot }: TimesStepProps) {
  // Grid options and request status
  const [options, setOptions] = useState<AvailabilityOptions>({ days: [], time_slots: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Load the grid options when this step opens or the user retries.
  useEffect(() => {
    let ignore = false;

    async function loadOptions() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchAvailabilityOptions();
        if (!ignore) setOptions(data);
      } catch {
        if (!ignore) setError("Could not load availability options. Please try again.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadOptions();

    return () => {
      ignore = true;
    };
  }, [retry]);

  // Loading state
  if (loading) return <p role="status">Loading availability options…</p>;

  // Error and retry
  if (error) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-error">
          {error}
        </p>
        <Button onClick={() => setRetry(retry + 1)}>Retry</Button>
      </div>
    );
  }

  // Empty options
  if (options.days.length === 0 || options.time_slots.length === 0) {
    return <p>No availability options are available yet.</p>;
  }

  // Weekly availability grid
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-center">
          <caption className="sr-only">Weekly availability</caption>
          {/* Day headings */}
          <thead>
            <tr>
              <th scope="col" className="label-text text-left">
                Time
              </th>
              {options.days.map((day) => (
                <th key={day.id} scope="col" className="label-text">
                  {day.name}
                </th>
              ))}
            </tr>
          </thead>
          {/* Time rows and selection checkboxes */}
          <tbody>
            {options.time_slots.map((slot) => (
              <tr key={slot.id}>
                <th scope="row" className="whitespace-nowrap pr-3 text-left font-normal">
                  {slot.start_time}–{slot.end_time}
                </th>
                {options.days.map((day) => (
                  <td key={day.id}>
                    <label className="flex min-h-11 min-w-11 items-center justify-center">
                      <input
                        type="checkbox"
                        name="availability"
                        value={`${day.id}-${slot.id}`}
                        aria-label={`${day.name}, ${slot.start_time}–${slot.end_time}`}
                        checked={availability.some(
                          (selected) =>
                            selected.day_id === day.id && selected.time_slot_id === slot.id
                        )}
                        onChange={() => onToggleAvailabilitySlot(day.id, slot.id)}
                        className="focus-ring h-5 w-5"
                      />
                    </label>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {/* Selection count */}
      <p role="status">
        {availability.length === 0
          ? "Choose at least one availability slot."
          : `${availability.length} slot${availability.length === 1 ? "" : "s"} selected.`}
      </p>
    </div>
  );
}

export default TimesStep;
