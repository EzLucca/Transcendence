import Button from "@/components/ui/Button";
import type { SportOption } from "@/features/onboarding/onboardingApi";

type SportsStepProps = {
  sports: SportOption[];
  selectedSports: number[];
  loading: boolean;
  error: string;
  onToggleSport: (sportId: number) => void;
  onRetry: () => void;
};

function SportsStep({
  sports,
  selectedSports,
  loading,
  error,
  onToggleSport,
  onRetry
}: SportsStepProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="label-text">Sports</legend>

      {loading && <p role="status">Loading sports…</p>}
      {error && (
        <div className="space-y-3">
          <p role="alert" className="text-error">
            {error}
          </p>
          <Button onClick={onRetry}>Retry</Button>
        </div>
      )}
      {!loading && !error && sports.length === 0 && <p>No sports are available yet.</p>}

      <div className="grid gap-3 sm:grid-cols-2">
        {sports.map((sport) => (
          <label key={sport.id} className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              name="sports"
              value={sport.id}
              checked={selectedSports.includes(sport.id)}
              onChange={() => onToggleSport(sport.id)}
              className="focus-ring h-5 w-5"
            />
            <span>{sport.name}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default SportsStep;
