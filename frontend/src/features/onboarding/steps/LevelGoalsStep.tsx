import type { SportOption } from "@/features/onboarding/onboardingApi";

export type Level = "" | "beginner" | "intermediate" | "advanced";
export type Goal = "learn" | "practice" | "teach";

export type SportPreferences = {
  level: Level;
  // Grray of goals, a sport can have both Practice and Teach.
  goals: Goal[];
};

type LevelGoalsStepProps = {
  sports: SportOption[];
  // Record maps sport IDs (number keys) to their level and goals (SportPreferences values).
  // Example: { 1: { level: "beginner", goals: ["learn"] } }
  preferences: Record<number, SportPreferences>;
  // These callbacks update the parent form's state. void means they return no value.
  onLevelChange: (sportId: number, level: Level) => void;
  onToggleGoal: (sportId: number, goal: Goal) => void;
};

function LevelGoalsStep({ sports, preferences, onLevelChange, onToggleGoal }: LevelGoalsStepProps) {
  return (
    <div className="space-y-6">
      {sports.map((sport) => {
        // [sport.id] finds this sport's entry. ?. reads a property only if the entry exists.
        // ?? supplies a default when the result is null or undefined (no preferences yet).
        const level = preferences[sport.id]?.level ?? "";
        const goals = preferences[sport.id]?.goals ?? [];

        return (
          <fieldset key={sport.id} className="space-y-3">
            <legend className="label-text">{sport.name}</legend>

            {/* The browser returns a string; "as Level" tells TypeScript which values we expect. */}
            <label className="grid gap-2">
              <span className="label-text">Level</span>
              <select
                name={`level-${sport.id}`}
                className="field-input focus-ring min-h-11 px-3"
                value={level}
                onChange={(event) => onLevelChange(sport.id, event.target.value as Level)}
                required
              >
                <option value="">Choose your level</option>
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </label>

            {/* && renders the content only when the condition is true. Learn is set by the parent. */}
            {level === "beginner" && <p>Goal: Learn</p>}

            {(level === "intermediate" || level === "advanced") && (
              <fieldset>
                <legend className="label-text">Goals — choose at least one</legend>
                {/* "as const" keeps these specific goal types instead of the general string type. */}
                {(["practice", "teach"] as const).map((goal) => (
                  <label key={goal} className="flex min-h-11 items-center gap-3">
                    {/* includes checks whether this goal is selected; onChange asks the parent to toggle it. */}
                    <input
                      type="checkbox"
                      name={`goals-${sport.id}`}
                      value={goal}
                      checked={goals.includes(goal)}
                      onChange={() => onToggleGoal(sport.id, goal)}
                      className="focus-ring h-5 w-5"
                    />
                    <span>{goal === "practice" ? "Practice" : "Teach"}</span>
                  </label>
                ))}
              </fieldset>
            )}
          </fieldset>
        );
      })}
    </div>
  );
}

export default LevelGoalsStep;
