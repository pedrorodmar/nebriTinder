import { useId } from "react";
import "./Input.css";

export function Input({
  id,
  name,
  label,
  type = "text",
  value,
  onChange,
  placeholder = "",
  error = "",
  autoComplete,
  required = false,
  disabled = false,
  readOnly = false,
}) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;
  const idError = error ? `${idCampo}-error` : undefined;

  return (
    <div className="ui-input-grupo">
      {label && (
        <label htmlFor={idCampo} className="ui-input-grupo__label">
          {label}
          {required && <span className="ui-input-grupo__obligatorio"> *</span>}
        </label>
      )}
      <input
        id={idCampo}
        name={name || idCampo}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        disabled={disabled}
        readOnly={readOnly}
        aria-invalid={Boolean(error)}
        aria-describedby={idError}
        className={`ui-input-grupo__campo ${error ? "ui-input-grupo__campo--error" : ""}`}
      />
      {error && (
        <p id={idError} className="ui-input-grupo__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}