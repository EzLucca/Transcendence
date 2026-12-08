import Button from "../../components/ui/Button";

const steps = ["Location", "Sports", "Level and goals", "Times"];

function OnboardingForm() {
  return (
    <form
      aria-labelledby="onboarding-heading"
      className="space-y-8"
      onSubmit={(event) => event.preventDefault()}
    >
      <ol aria-label="Onboarding progress" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === 0 ? "step" : undefined}
            className={`border-t-4 pt-2 ${index === 0 ? "border-main-text" : "border-main-text/20"}`}
          >
            <span className="label-text">
              {index + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      <div>
        <p className="label-text mb-3">Set up your profile · Step 1 of {steps.length}</p>
        <h1 id="onboarding-heading" className="section-title">
          Where do you train?
        </h1>
        <p className="mt-3">Choose your city and area to find people nearby.</p>
      </div>

      <div className="flex justify-between gap-3">
        <Button disabled>Back</Button>
        <Button type="submit" className="bg-highlight" disabled>
          Continue
        </Button>
      </div>
    </form>
  );
}

export default OnboardingForm;
