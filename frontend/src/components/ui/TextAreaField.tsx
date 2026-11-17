import type { TextareaHTMLAttributes } from "react";

type TextAreaFieldProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string;
};

function TextAreaField({ label, className = "", ...textAreaProps }: TextAreaFieldProps) {
  return (
    <label className="grid gap-2">
      <span className="label-text">{label}</span>

      <textarea
        className={`
          field-input focus-ring resize-y p-3
          ${className}
        `}
        {...textAreaProps}
      />
    </label>
  );
}

export default TextAreaField;
