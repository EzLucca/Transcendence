import { useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { fetchLocations, type LocationOptions } from "@/features/onboarding/onboardingApi";

type LocationStepProps = {
  cityId: number;
  areaId: number;
  onCityChange: (cityId: number) => void;
  onAreaChange: (areaId: number) => void;
};

function LocationStep({ cityId, areaId, onCityChange, onAreaChange }: LocationStepProps) {
  // Location options and request status
  const [options, setOptions] = useState<LocationOptions>({ cities: [], areas: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  // Load locations when this step opens or the user retries.
  useEffect(() => {
    let ignore = false;

    async function loadLocations() {
      setLoading(true);
      setError("");

      try {
        const data = await fetchLocations();
        if (!ignore) setOptions(data);
      } catch {
        if (!ignore) setError("Could not load locations. Please try again.");
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    loadLocations();

    return () => {
      ignore = true;
    };
  }, [retry]);

  // Loading state
  if (loading) return <p role="status">Loading locations…</p>;

  // Error and retry
  if (error) {
    return (
      <div className="space-y-3">
        <p role="alert" className="text-error">
          {error}
        </p>
        <Button onClick={() => setRetry(retry + 1)}>Retry</Button>
      </div>
    );
  }

  // Only show areas belonging to the selected city.
  const availableAreas = options.areas.filter((area) => area.city_id === cityId);

  // Empty locations
  if (options.cities.length === 0) {
    return <p>No locations are available yet.</p>;
  }

  // City and area selections
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {/* City selection */}
      <label className="grid gap-2">
        <span className="label-text">City</span>

        <select
          name="city"
          className="field-input focus-ring min-h-11 px-3"
          value={cityId}
          onChange={(event) => onCityChange(Number(event.target.value))}
          required
        >
          <option value={0} disabled>
            Choose your city
          </option>
          {options.cities.map((city) => (
            <option key={city.id} value={city.id}>
              {city.name}
            </option>
          ))}
        </select>
      </label>

      {/* Area selection */}
      <label className="grid gap-2">
        <span className="label-text">Area</span>

        <select
          name="area"
          className="field-input focus-ring min-h-11 px-3"
          value={areaId}
          onChange={(event) => onAreaChange(Number(event.target.value))}
          disabled={!cityId || availableAreas.length === 0}
          required
        >
          <option value={0} disabled>
            {cityId ? "Choose your area" : "Choose a city first"}
          </option>
          {availableAreas.map((area) => (
            <option key={area.id} value={area.id}>
              {area.name}
            </option>
          ))}
        </select>
      </label>
      {/* Empty areas for the selected city */}
      {cityId !== 0 && availableAreas.length === 0 && <p>No areas are available for this city.</p>}
    </div>
  );
}

export default LocationStep;
