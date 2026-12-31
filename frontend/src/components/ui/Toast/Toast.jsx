import "./Toast.css";

export function Toast({ mensaje, tipo = "info", onCerrar }) {
  if (!mensaje) return null;

  return (
    <div
      className={`ui-toast ui-toast--${tipo}`}
      role={tipo === "error" ? "alert" : "status"}
    >
      <span>{mensaje}</span>
      {onCerrar && (
        <button
          type="button"
          className="ui-toast__cerrar"
          onClick={onCerrar}
          aria-label="Cerrar aviso"
        >
          ×
        </button>
      )}
    </div>
  );
}