import type { InputHTMLAttributes } from "react";

type InputFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

function InputField({ label, className = "", ...inputProps }: InputFieldProps) {
  return (
    <label className="grid gap-2">
      <span className="label-text">{label}</span>

      <input
        className={`
          field-input focus-ring min-h-11 px-3
          ${className}
        `}
        {...inputProps}
      />
    </label>
  );
}

export default InputField;
