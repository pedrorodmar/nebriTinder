import "./InterestChip.css";

export function InterestChip({
  label,
  icono = null,
  seleccionado = false,
  onClick,
  disabled = false,
  tamano = "md",
  variante = "primario",
  children,
}) {
  const contenido = label ?? children;
  const esInteractivo = typeof onClick === "function";

  const clases = [
    "ui-interest-chip",
    `ui-interest-chip--${tamano}`,
    seleccionado ? "ui-interest-chip--seleccionado" : "",
    variante === "suave" ? "ui-interest-chip--suave" : "",
  ]
    .filter(Boolean)
    .join(" ");

  if (!esInteractivo) {
    return (
      <span className={clases}>
        {icono && (
          <span className="ui-interest-chip__icono" aria-hidden="true">
            {icono}
          </span>
        )}
        <span className="ui-interest-chip__texto">{contenido}</span>
      </span>
    );
  }

  return (
    <button
      type="button"
      className={clases}
      onClick={onClick}
      disabled={disabled}
      aria-pressed={seleccionado}
    >
      {icono && (
        <span className="ui-interest-chip__icono" aria-hidden="true">
          {icono}
        </span>
      )}
      <span className="ui-interest-chip__texto">{contenido}</span>
    </button>
  );
}