export type SportOption = {
  id: number;
  name: string;
};

export async function fetchSports(): Promise<SportOption[]> {
  const response = await fetch("/api/sports");

  if (!response.ok) {
    throw new Error("Could not load sports. Please try again.");
  }

  return response.json();
}
