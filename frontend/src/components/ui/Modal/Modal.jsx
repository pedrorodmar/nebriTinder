import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import "./Modal.css";

export function Modal({
  abierto,
  onCerrar,
  titulo = "",
  subtitulo = "",
  children,
  footer = null,
  tamano = "md",
  cerrarAlPulsarFondo = true,
  cerrarConEscape = true,
  mostrarCerrar = true,
}) {
  const idTitulo = useId();
  const idSubtitulo = useId();
  const dialogoRef = useRef(null);
  const onCerrarRef = useRef(onCerrar);

  // Mantiene actualizada la función de cierre sin reiniciar el efecto en cada render
  useEffect(() => {
    onCerrarRef.current = onCerrar;
  }, [onCerrar]);

  useEffect(() => {
    if (!abierto) return;

    const elementoPrevio = document.activeElement;
    const overflowPrevio = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogoRef.current?.focus();

    function handleKeyDown(evento) {
      if (cerrarConEscape && evento.key === "Escape") {
        onCerrarRef.current?.();
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = overflowPrevio;
      elementoPrevio?.focus?.();
    };
  }, [abierto, cerrarConEscape]);

  if (!abierto) return null;

  function handleOverlayClick(evento) {
    if (cerrarAlPulsarFondo && evento.target === evento.currentTarget) {
      onCerrar?.();
    }
  }

  return createPortal(
    <div className="ui-modal__overlay" onMouseDown={handleOverlayClick}>
      <div
        ref={dialogoRef}
        className={`ui-modal__dialogo ui-modal__dialogo--${tamano}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titulo ? idTitulo : undefined}
        aria-describedby={subtitulo ? idSubtitulo : undefined}
        tabIndex={-1}
      >
        {(titulo || subtitulo || mostrarCerrar) && (
          <header className="ui-modal__cabecera">
            <div className="ui-modal__titulos">
              {titulo && (
                <h2 id={idTitulo} className="ui-modal__titulo">
                  {titulo}
                </h2>
              )}
              {subtitulo && (
                <p id={idSubtitulo} className="ui-modal__subtitulo">
                  {subtitulo}
                </p>
              )}
            </div>

            {mostrarCerrar && onCerrar && (
              <button
                type="button"
                className="ui-modal__cerrar"
                onClick={onCerrar}
                aria-label="Cerrar ventana"
              >
                <svg
                  className="ui-modal__cerrar-icono"
                  width="18"
                  height="18"
                  viewBox="0 0 18 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M4.5 4.5l9 9M13.5 4.5l-9 9" />
                </svg>
              </button>
            )}
          </header>
        )}

        <div className="ui-modal__cuerpo">{children}</div>

        {footer && <footer className="ui-modal__footer">{footer}</footer>}
      </div>
    </div>,
    document.body
  );
}