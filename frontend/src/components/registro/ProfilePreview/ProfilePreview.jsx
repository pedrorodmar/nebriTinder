import { InterestChip } from "../../ui/InterestChip/InterestChip.jsx";
import "./ProfilePreview.css";

export function ProfilePreview({
  nombre = "",
  edad = 25,
  zonas = "",
  fotoPortada = "",
  intereses = [],
  queBuscasLabel = "",
  distancia = 15,
}) {
  const nombreVisible = nombre.trim() || "Tu nombre";
  const zonasVisibles = zonas.trim() || "Añade tus zonas de Madrid";
  const interesesVisibles = intereses.slice(0, 4);
  const interesesExtra = Math.max(0, intereses.length - interesesVisibles.length);

  return (
    <aside className="profile-preview" aria-label="Vista previa en directo">
      <div className="profile-preview__cabecera">
        <span className="profile-preview__punto" aria-hidden="true" />
        <span className="profile-preview__etiqueta">Vista previa en directo</span>
      </div>

      <div className="profile-preview__foto-caja">
        {fotoPortada ? (
          <img
            src={fotoPortada}
            alt={`Vista previa de ${nombreVisible}`}
            className="profile-preview__foto"
          />
        ) : (
          <div className="profile-preview__placeholder">
            <span className="profile-preview__placeholder-texto">
              Sube tu foto de portada para ver cómo lucirá tu tarjeta
            </span>
          </div>
        )}

        <div className="profile-preview__overlay">
          <div className="profile-preview__nombre-fila">
            <span className="profile-preview__nombre">
              {nombreVisible}, {edad}
            </span>
            <svg
              className="profile-preview__verificado"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" fill="#3b82f6" />
              <path
                d="M8.5 12.2l2.3 2.3 4.7-4.8"
                stroke="#ffffff"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>

          <div className="profile-preview__ubicacion">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11z" />
              <circle cx="12" cy="10" r="2.5" />
            </svg>
            <span>{zonasVisibles}</span>
          </div>
        </div>
      </div>

      {interesesVisibles.length > 0 && (
        <div className="profile-preview__chips">
          {interesesVisibles.map((item) => (
            <InterestChip
              key={item.id}
              label={item.label}
              seleccionado
              tamano="sm"
            />
          ))}
          {interesesExtra > 0 && (
            <InterestChip label={`+${interesesExtra}`} tamano="sm" />
          )}
        </div>
      )}

      <div className="profile-preview__meta">
        <InterestChip label={queBuscasLabel || "Conocer gente"} tamano="sm" />
        <InterestChip label={`Hasta ${distancia} km`} tamano="sm" />
        <InterestChip label={`+${edad} años`} tamano="sm" />
      </div>
    </aside>
  );
}