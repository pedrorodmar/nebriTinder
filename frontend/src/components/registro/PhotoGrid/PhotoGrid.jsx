import { useRef } from "react";
import "./PhotoGrid.css";

export function PhotoGrid({
  fotos = [],
  maxFotos = 6,
  onAnadir,
  onEliminar,
  onHacerPortada,
  disabled = false,
}) {
  const inputFileRef = useRef(null);
  const huecosDisponibles = Math.max(0, maxFotos - fotos.length);
  const indicesHuecos = Array.from({ length: huecosDisponibles }, (_, i) => i);

  function abrirSelector() {
    if (disabled) return;
    inputFileRef.current?.click();
  }

  function handleArchivos(evento) {
    const archivos = Array.from(evento.target.files || []);
    if (archivos.length > 0 && onAnadir) {
      onAnadir(archivos);
    }
    // Permite volver a elegir el mismo archivo si el usuario lo borró
    evento.target.value = "";
  }

  return (
    <div className="photo-grid">
      <input
        ref={inputFileRef}
        type="file"
        accept="image/*"
        multiple
        disabled={disabled}
        onChange={handleArchivos}
        className="photo-grid__input-oculto"
        aria-label="Seleccionar fotos de perfil"
      />

      {fotos.map((foto, index) => {
        const esPortada = index === 0;

        return (
          <div key={foto.id} className="photo-grid__slot photo-grid__slot--lleno">
            <img
              src={foto.url}
              alt={`Foto de perfil ${index + 1}${esPortada ? " (portada)" : ""}`}
              className="photo-grid__imagen"
            />

            {esPortada ? (
              <span className="photo-grid__badge">PORTADA</span>
            ) : (
              <button
                type="button"
                className="photo-grid__btn-portada"
                disabled={disabled}
                onClick={() => onHacerPortada?.(foto.id)}
              >
                Usar de portada
              </button>
            )}

            <button
              type="button"
              className="photo-grid__btn-eliminar"
              disabled={disabled}
              onClick={() => onEliminar?.(foto.id)}
              aria-label={`Eliminar foto ${index + 1}`}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3.5 3.5l7 7M10.5 3.5l-7 7" />
              </svg>
            </button>
          </div>
        );
      })}

      {indicesHuecos.map((hueco) => (
        <button
          key={`hueco-${hueco}`}
          type="button"
          className="photo-grid__slot photo-grid__slot--vacio"
          disabled={disabled}
          onClick={abrirSelector}
        >
          <span className="photo-grid__mas" aria-hidden="true">
            +
          </span>
          <span className="photo-grid__texto-anadir">Añadir foto</span>
        </button>
      ))}
    </div>
  );
}