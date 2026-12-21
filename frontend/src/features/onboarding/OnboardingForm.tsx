import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import { areasByCity, type City } from "./locations";
import { fetchSports, type SportOption } from "./onboardingApi";

const steps = ["Location", "Sports", "Level and goals", "Times"];

function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [city, setCity] = useState<City | "">("");
  const [area, setArea] = useState("");
  const [selectedSports, setSelectedSports] = useState<number[]>([]);
  const [sports, setSports] = useState<SportOption[]>([]);
  const [sportsLoading, setSportsLoading] = useState(true);
  const [sportsError, setSportsError] = useState("");
  const [sportsRetry, setSportsRetry] = useState(0);

  useEffect(() => {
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

  const availableAreas = city ? areasByCity[city] : [];
  const locationIsValid = city !== "" && availableAreas.includes(area);

  function toggleSport(sportId: number) {
    setSelectedSports((previousSports) => {
      if (previousSports.includes(sportId)) {
        return previousSports.filter((id) => id !== sportId);
      }

      return [...previousSports, sportId];
    });
  }

  return (
    <form
      aria-labelledby="onboarding-heading"
      className="space-y-8"
      onSubmit={(event) => {
        event.preventDefault();
        if (currentStep === 0 && locationIsValid) {
          setCurrentStep(1);
        }
      }}
    >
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

      <div>
        <p className="label-text mb-3">
          Set up your profile · Step {currentStep + 1} of {steps.length}
        </p>
        <h1 id="onboarding-heading" className="section-title">
          {currentStep === 0 ? "Where do you train?" : "What sports do you play?"}
        </h1>
        <p className="mt-3">
          {currentStep === 0
            ? "Choose your city and area to find people nearby."
            : "Choose one or more sports."}
        </p>
      </div>

      {/* Step 1: Location */}
      {currentStep === 0 && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-2">
            <span className="label-text">City</span>

            <select
              name="city"
              className="field-input focus-ring min-h-11 px-3"
              value={city}
              onChange={(event) => {
                setCity(event.target.value as City | "");
                setArea("");
              }}
              required
            >
              <option value="">Choose your city</option>
              {Object.keys(areasByCity).map((cityName) => (
                <option key={cityName} value={cityName}>
                  {cityName}
                </option>
              ))}
            </select>
          </label>

          <label className="grid gap-2">
            <span className="label-text">Area</span>

            <select
              name="area"
              className="field-input focus-ring min-h-11 px-3"
              value={area}
              onChange={(event) => setArea(event.target.value)}
              disabled={!city}
              required
            >
              <option value="">{city ? "Choose your area" : "Choose a city first"}</option>
              {availableAreas.map((areaName) => (
                <option key={areaName} value={areaName}>
                  {areaName}
                </option>
              ))}
            </select>
          </label>
        </div>
      )}

      {/* End of Step 1: Location */}

      {/* Step 2: Sports */}
      {currentStep === 1 && (
        <fieldset className="space-y-3">
          <legend className="label-text">Sports</legend>

          {sportsLoading && <p role="status">Loading sports…</p>}
          {sportsError && (
            <div className="space-y-3">
              <p role="alert" className="text-error">
                {sportsError}
              </p>
              <Button onClick={() => setSportsRetry(sportsRetry + 1)}>Retry</Button>
            </div>
          )}
          {!sportsLoading && !sportsError && sports.length === 0 && (
            <p>No sports are available yet.</p>
          )}

          <div className="grid gap-3 sm:grid-cols-2">
            {sports.map((sport) => (
              <label key={sport.id} className="flex min-h-11 items-center gap-3">
                <input
                  type="checkbox"
                  name="sports"
                  value={sport.id}
                  checked={selectedSports.includes(sport.id)}
                  onChange={() => toggleSport(sport.id)}
                  className="focus-ring h-5 w-5"
                />
                <span>{sport.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      {/* End of Step 2: Sports */}

      <div className="flex justify-between gap-3">
        <Button disabled={currentStep === 0} onClick={() => setCurrentStep(0)}>
          Back
        </Button>
        <Button
          type="submit"
          className="bg-highlight"
          disabled={currentStep !== 0 || !locationIsValid}
        >
          Continue
        </Button>
      </div>
    </form>
  );
}

export default OnboardingForm;
