import type { ReactNode } from "react";
import { Navigate, useMatch } from "react-router-dom";
import { useAuth } from "@/features/users/AuthProvider";

type OnboardingGuardProps = {
  children: ReactNode;
};

function OnboardingGuard({ children }: OnboardingGuardProps) {
  const { user, loading, error } = useAuth();
  const onOnboardingPage = useMatch("/onboarding") !== null;

  // Wait for the session check before showing pages or deciding where to redirect.
  if (loading) return <p role="status">Checking login…</p>;
  if (error)
    return (
      <p role="alert" className="text-error">
        {error}
      </p>
    );

  // Incomplete users must finish onboarding, regardless of the requested URL.
  if (user && !user.onboarding_completed) {
    if (!onOnboardingPage) return <Navigate to="/onboarding" replace />;
  } else if (onOnboardingPage) {
    // Guests and completed users do not need the onboarding form.
    return <Navigate to="/" replace />;
  }

  return children;
}

export default OnboardingGuard;
