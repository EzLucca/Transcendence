import { areasByCity, type City } from "../locations";

type LocationStepProps = {
  city: City | "";
  area: string;
  onCityChange: (city: City | "") => void;
  onAreaChange: (area: string) => void;
};

function LocationStep({ city, area, onCityChange, onAreaChange }: LocationStepProps) {
  const availableAreas = city ? areasByCity[city] : [];

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="grid gap-2">
        <span className="label-text">City</span>

        <select
          name="city"
          className="field-input focus-ring min-h-11 px-3"
          value={city}
          onChange={(event) => onCityChange(event.target.value as City | "")}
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
          onChange={(event) => onAreaChange(event.target.value)}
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
  );
}

export default LocationStep;
