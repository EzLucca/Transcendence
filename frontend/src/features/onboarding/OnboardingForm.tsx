import { useEffect, useState } from "react";
import Button from "../../components/ui/Button";
import { areasByCity, type City } from "./locations";
import { fetchSports, type SportOption } from "./onboardingApi";
import LocationStep from "./steps/LocationStep";
import SportsStep from "./steps/SportsStep";

const steps = ["Location", "Sports", "Level and goals", "Times"];

function OnboardingForm() {
  // Current step and form selections
  const [currentStep, setCurrentStep] = useState(0);
  const [city, setCity] = useState<City | "">("");
  const [area, setArea] = useState("");
  const [selectedSports, setSelectedSports] = useState<number[]>([]);

  // Sports data and request status
  const [sports, setSports] = useState<SportOption[]>([]);
  const [sportsLoading, setSportsLoading] = useState(true);
  const [sportsError, setSportsError] = useState("");
  const [sportsRetry, setSportsRetry] = useState(0);

  // Load sports on mount and retry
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

  // Location validation
  const availableAreas = city ? areasByCity[city] : [];
  const locationIsValid = city !== "" && availableAreas.includes(area);

  // Select or deselect a sport
  function toggleSport(sportId: number) {
    setSelectedSports((previousSports) => {
      if (previousSports.includes(sportId)) {
        return previousSports.filter((id) => id !== sportId);
      }

      return [...previousSports, sportId];
    });
  }

  // Form and step navigation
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
        <LocationStep
          city={city}
          area={area}
          onCityChange={(city) => {
            setCity(city);
            setArea("");
          }}
          onAreaChange={setArea}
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

      {/* Navigation buttons */}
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
