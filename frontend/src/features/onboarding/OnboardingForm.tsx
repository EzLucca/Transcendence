import { useState } from "react";
import Button from "../../components/ui/Button";
import { areasByCity, type City } from "./locations";

const steps = ["Location", "Sports", "Level and goals", "Times"];

function OnboardingForm() {
  const [currentStep, setCurrentStep] = useState(0);
  const [city, setCity] = useState<City | "">("");
  const [area, setArea] = useState("");

  const availableAreas = city ? areasByCity[city] : [];
  const locationIsValid = city !== "" && availableAreas.includes(area);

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
            : "Sports selection will be added next."}
        </p>
      </div>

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
