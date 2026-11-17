import Button from "./Button";

type NumberSelectorProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (value: number) => void;
};

function NumberSelector({ label, value, min, max, onChange }: NumberSelectorProps) {
  return (
    <fieldset className="space-y-3">
      <legend className="label-text">{label}</legend>

      <div className="flex items-center gap-3">
        <Button
          disabled={value <= min}
          onClick={() => onChange(Math.max(min, value - 1))}
          aria-label={`Decrease ${label}`}
        >
          −
        </Button>

        <div className="min-w-8 text-center font-mono font-bold">{value}</div>

        <Button
          disabled={value >= max}
          onClick={() => onChange(Math.min(max, value + 1))}
          aria-label={`Increase ${label}`}
        >
          +
        </Button>
      </div>
    </fieldset>
  );
}

export default NumberSelector;
