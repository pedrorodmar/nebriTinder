import { useId, useState } from "react";
import "./Input.css";

function IconoOjo({ visible }) {
  return (
    <svg
      className={`ui-input-grupo__icono-ojo ${
        visible ? "ui-input-grupo__icono-ojo--abierto" : ""
      }`}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path
        className="ui-input-grupo__ojo-contorno"
        d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"
      />
      <circle
        className="ui-input-grupo__ojo-pupila"
        cx="12"
        cy="12"
        r="3"
      />
      <line
        className="ui-input-grupo__ojo-tachado"
        x1="3"
        y1="3"
        x2="21"
        y2="21"
      />
    </svg>
  );
}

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
  const [mostrarPassword, setMostrarPassword] = useState(false);

  const idCampo = id || idGenerado;
  const idError = error ? `${idCampo}-error` : undefined;
  const esPassword = type === "password";
  const tipoActual = esPassword && mostrarPassword ? "text" : type;

  const clasesCampo = [
    "ui-input-grupo__campo",
    esPassword ? "ui-input-grupo__campo--con-icono" : "",
    error ? "ui-input-grupo__campo--error" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="ui-input-grupo">
      {label && (
        <label htmlFor={idCampo} className="ui-input-grupo__label">
          {label}
          {required && <span className="ui-input-grupo__obligatorio"> *</span>}
        </label>
      )}

      <div className="ui-input-grupo__contenedor">
        <input
          id={idCampo}
          name={name || idCampo}
          type={tipoActual}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required={required}
          disabled={disabled}
          readOnly={readOnly}
          aria-invalid={Boolean(error)}
          aria-describedby={idError}
          className={clasesCampo}
        />

        {esPassword && (
          <button
            type="button"
            className="ui-input-grupo__toggle-password"
            onClick={() => setMostrarPassword((visible) => !visible)}
            disabled={disabled}
            aria-label={mostrarPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
            aria-pressed={mostrarPassword}
            aria-controls={idCampo}
          >
            <IconoOjo visible={mostrarPassword} />
          </button>
        )}
      </div>

      {error && (
        <p id={idError} className="ui-input-grupo__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}