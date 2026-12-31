import "./Button.css";

export function Button({
  variant = "primary",
  type = "button",
  disabled = false,
  cargando = false,
  fullWidth = false,
  onClick,
  children,
  className = "",
}) {
  const clases = [
    "ui-btn",
    `ui-btn--${variant}`,
    fullWidth ? "ui-btn--full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <button
      type={type}
      className={clases}
      disabled={disabled || cargando}
      onClick={onClick}
    >
      {cargando ? "Cargando..." : children}
    </button>
  );
}