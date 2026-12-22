export type SportOption = {
  id: number;
  name: string;
};

export type LocationOptions = {
  cities: { id: number; name: string }[];
  areas: { id: number; city_id: number; name: string }[];
};

// Fetch city and area options from the backend.
export async function fetchLocations(): Promise<LocationOptions> {
  const response = await fetch("/api/locations");

  if (!response.ok) {
    throw new Error("Failed to fetch locations");
  }

  return response.json();
}

export type AvailabilityOptions = {
  days: { id: number; name: string }[];
  time_slots: { id: number; start_time: string; end_time: string }[];
};

export type AvailabilitySlot = {
  day_id: number;
  time_slot_id: number;
};

// JSON payload expected by POST /api/onboarding.
export type OnboardingData = {
  city_id: number;
  area_id: number;
  sports: { sport_id: number; level: string; goals: string[] }[];
  availability: AvailabilitySlot[];
};

// Submit all steps together. The login cookie identifies the user.
export async function saveOnboarding(data: OnboardingData): Promise<void> {
  const response = await fetch("/api/onboarding", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data)
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.error || "Could not save onboarding. Please try again.");
  }
}

export async function fetchAvailabilityOptions(): Promise<AvailabilityOptions> {
  const response = await fetch("/api/availability-options");

  if (!response.ok) {
    throw new Error("Could not load availability options. Please try again.");
  }

  return response.json();
}

export async function fetchSports(): Promise<SportOption[]> {
  const response = await fetch("/api/sports");

  if (!response.ok) {
    throw new Error("Could not load sports. Please try again.");
  }

  return response.json();
}
