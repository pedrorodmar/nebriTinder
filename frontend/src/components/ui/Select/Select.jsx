import { useId } from "react";
import "./Select.css";

// Permite pasar tanto ["Hombre", "Mujer"] como [{ value: "h", label: "Hombre", disabled: false }]
function normalizarOpcion(opcion) {
  if (typeof opcion === "string" || typeof opcion === "number") {
    return { value: String(opcion), label: String(opcion), disabled: false };
  }
  return {
    value: String(opcion.value),
    label: opcion.label,
    disabled: Boolean(opcion.disabled),
  };
}

export function Select({
  id,
  name,
  label,
  value = "",
  onChange,
  opciones = [],
  placeholder = "Selecciona una opción...",
  error = "",
  required = false,
  disabled = false,
}) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;
  const idError = error ? `${idCampo}-error` : undefined;
  const estaVacio = value === "" || value === null || value === undefined;

  const clasesCampo = [
    "ui-select-grupo__campo",
    estaVacio ? "ui-select-grupo__campo--vacio" : "",
    error ? "ui-select-grupo__campo--error" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="ui-select-grupo">
      {label && (
        <label htmlFor={idCampo} className="ui-select-grupo__label">
          {label}
          {required && <span className="ui-select-grupo__obligatorio"> *</span>}
        </label>
      )}

      <div className="ui-select-grupo__contenedor">
        <select
          id={idCampo}
          name={name || idCampo}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={idError}
          className={clasesCampo}
        >
          {placeholder && (
            <option value="" disabled={required}>
              {placeholder}
            </option>
          )}

          {opciones.map((item) => {
            const opcion = normalizarOpcion(item);
            return (
              <option
                key={opcion.value}
                value={opcion.value}
                disabled={opcion.disabled}
              >
                {opcion.label}
              </option>
            );
          })}
        </select>

        <svg
          className="ui-select-grupo__flecha"
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 6l4 4 4-4" />
        </svg>
      </div>

      {error && (
        <p id={idError} className="ui-select-grupo__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}