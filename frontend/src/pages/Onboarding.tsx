import OnboardingForm from "../features/onboarding/OnboardingForm";

function Onboarding() {
  return (
    <div className="page-layout">
      <div className="mx-auto max-w-2xl rounded-box bg-content-bg p-4 sm:p-8">
        <OnboardingForm />
      </div>
    </div>
  );
}

export default Onboarding;
