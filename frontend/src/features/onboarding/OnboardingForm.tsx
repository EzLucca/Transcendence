import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import Button from "@/components/ui/Button";
import { useAuth } from "@/features/users/AuthProvider";
import {
  fetchSports,
  saveOnboarding,
  type SportOption,
  type AvailabilitySlot
} from "./onboardingApi";
import LocationStep from "./steps/LocationStep";
import SportsStep from "./steps/SportsStep";
import TimesStep from "./steps/TimesStep";
import LevelGoalsStep, {
  type Level,
  type Goal,
  type SportPreferences
} from "./steps/LevelGoalsStep";

const steps = ["Location", "Sports", "Level and goals", "Times"];
const headings = [
  "Where do you train?",
  "What sports do you play?",
  "What is your level and goal?",
  "When are you available?"
];
const descriptions = [
  "Choose your city and area to find people nearby.",
  "Choose one or more sports.",
  "Choose a level and goals for each sport. Beginners start with Learn.",
  "Select the times you are usually free each week. Choose at least one slot."
];

function OnboardingForm() {
  const navigate = useNavigate();
  const { user, loading: checkingLogin, markOnboardingComplete } = useAuth();

  // Current step and form selections
  const [currentStep, setCurrentStep] = useState(0);
  // Store database IDs. Zero means no city or area has been selected yet.
  const [cityId, setCityId] = useState(0);
  const [areaId, setAreaId] = useState(0);
  const [selectedSports, setSelectedSports] = useState<number[]>([]);
  // An object keyed by sport ID, holding each sport's level and goals. It starts empty.
  const [sportPreferences, setSportPreferences] = useState<Record<number, SportPreferences>>({});
  const [availability, setAvailability] = useState<AvailabilitySlot[]>([]);

  // Final submission status
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  // Sports data and request status
  const [sports, setSports] = useState<SportOption[]>([]);
  const [sportsLoading, setSportsLoading] = useState(true);
  const [sportsError, setSportsError] = useState("");
  const [sportsRetry, setSportsRetry] = useState(0);

  // Load sports on mount and retry
  useEffect(() => {
    // Cleanup marks this request's result as outdated, so it cannot update state.
    let ignore = false;

    async function loadSports() {
      setSportsLoading(true);
      setSportsError("");

      try {
        const data = await fetchSports();
        if (!ignore) setSports(data);
      } catch {
        if (!ignore) setSportsError("Could not load sports. Please try again.");
      } finally {
        if (!ignore) setSportsLoading(false);
      }
    }

    loadSports();

    return () => {
      ignore = true;
    };
  }, [sportsRetry]);

  // Location validation
  const locationIsValid = cityId !== 0 && areaId !== 0;

  // Sports validation
  // Require a successful load and at least one selection.
  const sportsAreValid = !sportsLoading && !sportsError && selectedSports.length > 0;

  // Each selected sport needs a level and at least one goal.
  const preferencesAreValid = selectedSports.every((sportId) => {
    const preference = sportPreferences[sportId];
    return preference && preference.level !== "" && preference.goals.length > 0;
  });

  const canContinue =
    (currentStep === 0 && locationIsValid) ||
    (currentStep === 1 && sportsAreValid) ||
    (currentStep === 2 && preferencesAreValid);

  // Final submission requires a signed-in user and all four steps filled in.
  const canSave =
    !checkingLogin &&
    user !== null &&
    locationIsValid &&
    sportsAreValid &&
    preferencesAreValid &&
    availability.length > 0;

  let submitLabel = "Continue";
  if (currentStep === 3) submitLabel = "Start exploring";
  if (saving) submitLabel = "Saving…";

  // Select or deselect a sport
  function toggleSport(sportId: number) {
    setSelectedSports((previousSports) => {
      if (previousSports.includes(sportId)) {
        return previousSports.filter((id) => id !== sportId);
      }

      return [...previousSports, sportId];
    });
  }

  // Keep goals valid when a sport's level changes
  function changeLevel(sportId: number, level: Level) {
    setSportPreferences((previousPreferences) => {
      const currentPreference = previousPreferences[sportId];
      let updatedGoals: Goal[] = [];

      if (level === "beginner") {
        updatedGoals = ["learn"];
      } else if (level === "intermediate" || level === "advanced") {
        if (currentPreference) {
          updatedGoals = currentPreference.goals.filter((goal) => goal !== "learn");
        }
      }

      const updatedPreference: SportPreferences = {
        level: level,
        goals: updatedGoals
      };

      // Copy the state object before replacing this sport's entry.
      const updatedPreferences = { ...previousPreferences };
      updatedPreferences[sportId] = updatedPreference;

      return updatedPreferences;
    });
  }

  // Select or deselect a goal for an intermediate or advanced sport
  function toggleGoal(sportId: number, goal: Goal) {
    setSportPreferences((previousPreferences) => {
      const currentPreference = previousPreferences[sportId];

      const currentGoals = currentPreference.goals;
      let updatedGoals: Goal[];

      if (currentGoals.includes(goal)) {
        updatedGoals = currentGoals.filter((selectedGoal) => selectedGoal !== goal);
      } else {
        updatedGoals = [...currentGoals, goal];
      }

      const updatedPreference: SportPreferences = {
        level: currentPreference.level,
        goals: updatedGoals
      };

      const updatedPreferences = { ...previousPreferences };
      updatedPreferences[sportId] = updatedPreference;

      return updatedPreferences;
    });
  }

  // Select or deselect a day/time pair in the weekly grid.
  function toggleAvailabilitySlot(dayId: number, timeSlotId: number) {
    setAvailability((previousSlots) => {
      const alreadySelected = previousSlots.some(
        (slot) => slot.day_id === dayId && slot.time_slot_id === timeSlotId
      );

      if (alreadySelected) {
        // Keep pairs where either the day or the time is different.
        return previousSlots.filter(
          (slot) => slot.day_id !== dayId || slot.time_slot_id !== timeSlotId
        );
      }

      return [...previousSlots, { day_id: dayId, time_slot_id: timeSlotId }];
    });
  }

  // Advance through the steps, or save the complete form from Times.
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;

    if (currentStep < 3) {
      if (canContinue) setCurrentStep(currentStep + 1);
      return;
    }

    if (!canSave) return;

    setSaving(true);
    setSaveError("");

    try {
      // Send preferences for selected sports only, leaving out any deselected sports.
      const selectedSportData = selectedSports.map((sportId) => {
        const preference = sportPreferences[sportId];
        return {
          sport_id: sportId,
          level: preference.level,
          goals: preference.goals
        };
      });

      await saveOnboarding({
        city_id: cityId,
        area_id: areaId,
        sports: selectedSportData,
        availability: availability
      });

      // Update the shared user and replace onboarding in browser history after success.
      markOnboardingComplete();
      navigate("/", { replace: true });
    } catch (error) {
      setSaveError(
        error instanceof Error ? error.message : "Could not save onboarding. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  // Form and step navigation
  return (
    <form aria-labelledby="onboarding-heading" className="space-y-8" onSubmit={handleSubmit}>
      {/* Disable all form controls while the save request is in progress. */}
      <fieldset disabled={saving} className="min-w-0 space-y-8">
        {/* Progress indicator */}
        <ol aria-label="Onboarding progress" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {steps.map((label, index) => (
            <li
              key={label}
              aria-current={index === currentStep ? "step" : undefined}
              className={`border-t-4 pt-2 ${index === currentStep ? "border-main-text" : "border-main-text/20"}`}
            >
              <span className="label-text">
                {index + 1}. {label}
              </span>
            </li>
          ))}
        </ol>

        {/* Current step heading and instructions */}
        <div>
          <p className="label-text mb-3">
            Set up your profile · Step {currentStep + 1} of {steps.length}
          </p>
          <h1 id="onboarding-heading" className="section-title">
            {headings[currentStep]}
          </h1>
          <p className="mt-3">{descriptions[currentStep]}</p>
        </div>

        {/* Step 1: Location */}
        {currentStep === 0 && (
          <LocationStep
            cityId={cityId}
            areaId={areaId}
            onCityChange={(cityId) => {
              setCityId(cityId);
              setAreaId(0);
            }}
            onAreaChange={setAreaId}
          />
        )}

        {/* Step 2: Sports */}
        {currentStep === 1 && (
          <SportsStep
            sports={sports}
            selectedSports={selectedSports}
            loading={sportsLoading}
            error={sportsError}
            onToggleSport={toggleSport}
            onRetry={() => setSportsRetry(sportsRetry + 1)}
          />
        )}

        {/* Step 3: Level and goals */}
        {currentStep === 2 && (
          <LevelGoalsStep
            sports={sports.filter((sport) => selectedSports.includes(sport.id))}
            preferences={sportPreferences}
            onLevelChange={changeLevel}
            onToggleGoal={toggleGoal}
          />
        )}

        {/* Step 4: Times */}
        {currentStep === 3 && (
          <TimesStep
            availability={availability}
            onToggleAvailabilitySlot={toggleAvailabilitySlot}
          />
        )}

        {/* Save feedback */}
        {saveError && (
          <p role="alert" className="text-error">
            {saveError}
          </p>
        )}
        {currentStep === 3 && !checkingLogin && !user && (
          <p role="alert">Please log in to save your profile.</p>
        )}
        {/* Navigation buttons */}
        <div className="flex justify-between gap-3">
          <Button disabled={currentStep === 0} onClick={() => setCurrentStep(currentStep - 1)}>
            Back
          </Button>
          <Button
            type="submit"
            className="bg-highlight"
            disabled={currentStep === 3 ? !canSave : !canContinue}
          >
            {submitLabel}
          </Button>
        </div>
      </fieldset>
    </form>
  );
}

export default OnboardingForm;
