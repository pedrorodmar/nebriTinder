import { useId } from "react";
import "./Toggle.css";

export function Toggle({
  id,
  name,
  label,
  descripcion = "",
  checked = false,
  onChange,
  disabled = false,
  posicionSwitch = "derecha",
}) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;
  const idDesc = descripcion ? `${idCampo}-desc` : undefined;

  const clasesToggle = [
    "ui-toggle",
    posicionSwitch === "izquierda" ? "ui-toggle--izquierda" : "",
    disabled ? "ui-toggle--disabled" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <label htmlFor={idCampo} className={clasesToggle}>
      <input
        id={idCampo}
        name={name || idCampo}
        type="checkbox"
        role="switch"
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        aria-checked={checked}
        aria-describedby={idDesc}
        className="ui-toggle__input"
      />

      {(label || descripcion) && (
        <span className="ui-toggle__textos">
          {label && <span className="ui-toggle__label">{label}</span>}
          {descripcion && (
            <span id={idDesc} className="ui-toggle__descripcion">
              {descripcion}
            </span>
          )}
        </span>
      )}

      <span className="ui-toggle__pista" aria-hidden="true">
        <span className="ui-toggle__pulgar" />
      </span>
    </label>
  );
}