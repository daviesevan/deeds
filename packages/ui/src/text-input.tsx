import { useId, type InputHTMLAttributes } from "react";

type TextInputProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
};

export function TextInput({ label, id, className, ...props }: TextInputProps) {
  const fallbackId = useId();
  const inputId = id ?? fallbackId;
  return (
    <div className="field">
      <label htmlFor={inputId}>{label}</label>
      <input id={inputId} className={`input${className ? ` ${className}` : ""}`} {...props} />
    </div>
  );
}
