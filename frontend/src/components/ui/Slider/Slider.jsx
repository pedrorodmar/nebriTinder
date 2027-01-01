import { useId } from "react";
import "./Slider.css";

export function Slider({
  id,
  name,
  label,
  value,
  onChange,
  min = 0,
  max = 100,
  step = 1,
  unidad = "",
  formatearValor,
  mostrarLimites = true,
  error = "",
  required = false,
  disabled = false,
}) {
  const idGenerado = useId();
  const idCampo = id || idGenerado;
  const idError = error ? `${idCampo}-error` : undefined;

  const valorNumerico = Number(value ?? min);
  const rango = max - min;
  const progreso =
    rango > 0
      ? Math.min(100, Math.max(0, ((valorNumerico - min) / rango) * 100))
      : 0;

  const textoValor = formatearValor
    ? formatearValor(valorNumerico)
    : unidad
      ? `${valorNumerico} ${unidad}`
      : String(valorNumerico);

  const textoMin = formatearValor ? formatearValor(min) : unidad ? `${min} ${unidad}` : min;
  const textoMax = formatearValor ? formatearValor(max) : unidad ? `${max} ${unidad}` : max;

  return (
    <div className="ui-slider-grupo">
      <div className="ui-slider-grupo__cabecera">
        {label && (
          <label htmlFor={idCampo} className="ui-slider-grupo__label">
            {label}
            {required && <span className="ui-slider-grupo__obligatorio"> *</span>}
          </label>
        )}
        <span className="ui-slider-grupo__valor">{textoValor}</span>
      </div>

      <input
        id={idCampo}
        name={name || idCampo}
        type="range"
        min={min}
        max={max}
        step={step}
        value={valorNumerico}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={idError}
        className="ui-slider-grupo__campo"
        style={{ "--slider-progreso": `${progreso}%` }}
      />

      {mostrarLimites && (
        <div className="ui-slider-grupo__limites" aria-hidden="true">
          <span>{textoMin}</span>
          <span>{textoMax}</span>
        </div>
      )}

      {error && (
        <p id={idError} className="ui-slider-grupo__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}