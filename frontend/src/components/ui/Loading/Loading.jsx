import "./Loading.css";

export function Loading({ texto = "Cargando...", pantallaCompleta = false }) {
  return (
    <div
      className={`ui-loading ${pantallaCompleta ? "ui-loading--pantalla" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className="ui-loading__spinner" aria-hidden="true" />
      <span>{texto}</span>
    </div>
  );
}