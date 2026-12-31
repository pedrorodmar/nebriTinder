import { useEffect, useState } from "react";
import logoNebri from "../../../assets/logos/LogoNebri.svg";
import "./AuthCarousel.css";

const ETIQUETAS_DEFECTO = [
  { texto: "Perfiles verificados", variante: "verde", icono: "escudo" },
  { texto: "Afinidad más allá de una foto", variante: "rosa", icono: "corazones" },
  { texto: "Privacidad y datos protegidos", variante: "azul", icono: "candado" },
];

function IconoEtiqueta({ tipo }) {
  if (tipo === "escudo") {
    return (
      <svg
        className="auth-carousel__chip-icono"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    );
  }

  if (tipo === "corazones") {
    return (
      <svg
        className="auth-carousel__chip-icono"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M9.5 19s-5-3.3-6.5-6.2C1.8 10.6 3.3 8.3 5.7 8.3c1.4 0 2.5.8 3.1 1.8.6-1 1.7-1.8 3.1-1.8 2.4 0 3.9 2.3 2.7 4.5C13.5 15.7 9.5 19 9.5 19z" />
        <path d="M17.5 13.5c1.8-1.4 3.5-3 3.5-5.1 0-1.6-1.2-2.9-2.8-2.9-1 0-1.8.5-2.2 1.2" />
      </svg>
    );
  }

  return (
    <svg
      className="auth-carousel__chip-icono"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

function LogoNebriTinder() {
  return (
    <div className="auth-carousel__logo">
      <img
        src={logoNebri}
        alt="NebriTinder"
        className="auth-carousel__logo-img"
      />
    </div>
  );
}

export function AuthCarousel({
  slides = [],
  intervaloMs = 5500,
  badge = "COMUNIDAD + 20 AÑOS",
  tituloLinea1 = "Conecta de verdad.",
  tituloLinea2 = "A tu ritmo.",
  subtitulo = "Menos deslizamientos vacíos y más química real en cada plan, con personas que de verdad encajan contigo.",
  etiquetas = ETIQUETAS_DEFECTO,
}) {
  const [indiceActivo, setIndiceActivo] = useState(0);
  const totalSlides = slides.length;

  useEffect(() => {
    if (totalSlides <= 1) return;

    const temporizador = setInterval(() => {
      setIndiceActivo((actual) => (actual + 1) % totalSlides);
    }, intervaloMs);

    return () => clearInterval(temporizador);
  }, [totalSlides, intervaloMs]);

  const slideActual = totalSlides > 0 ? slides[indiceActivo] : null;
  const esSoloImagen = Boolean(slideActual?.soloImagen);
  const todosSoloImagen = totalSlides > 0 && slides.every((s) => s.soloImagen);

  // Conserva los textos de la diapositiva con superposición durante el fundido de salida
  const slideTextoBase = slides.find((s) => !s.soloImagen) || null;
  const slideParaTexto = esSoloImagen ? slideTextoBase : slideActual;

  const textoBadge = slideParaTexto?.badge ?? badge;
  const linea1 = slideParaTexto?.tituloLinea1 ?? tituloLinea1;
  const linea2 = slideParaTexto?.tituloLinea2 ?? tituloLinea2;
  const textoSubtitulo = slideParaTexto?.subtitulo ?? subtitulo;
  const etiquetasActuales = slideParaTexto?.etiquetas ?? etiquetas;

  return (
    <aside className="auth-carousel" aria-label="Presentación de NebriTinder">
      {totalSlides > 0 && (
        <div className="auth-carousel__fondo-fotos">
          {slides.map((slide, index) => {
            const clasesImagen = [
              "auth-carousel__imagen",
              index === indiceActivo ? "auth-carousel__imagen--activa" : "",
              slide.ajuste === "contain"
                ? "auth-carousel__imagen--contain"
                : "auth-carousel__imagen--cover",
              `auth-carousel__imagen--pos-${slide.posicion || "top"}`,
              slide.espacioLogo ? "auth-carousel__imagen--espacio-logo" : "",
            ]
              .filter(Boolean)
              .join(" ");

            return (
              <img
                key={`${slide.src}-${index}`}
                src={slide.src}
                alt={slide.alt || ""}
                aria-hidden={index !== indiceActivo}
                className={clasesImagen}
              />
            );
          })}
        </div>
      )}

      {!todosSoloImagen && (
        <>
          <div
            className={`auth-carousel__velo ${
              esSoloImagen ? "auth-carousel__velo--oculto" : ""
            }`}
            aria-hidden="true"
          />

          <svg
            className={`auth-carousel__arcos auth-carousel__arcos--arriba ${
              esSoloImagen ? "auth-carousel__arcos--oculto" : ""
            }`}
            viewBox="0 0 360 360"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="240" cy="40" r="220" stroke="rgba(247, 30, 84, 0.28)" strokeWidth="1.5" />
            <circle cx="270" cy="10" r="170" stroke="rgba(255, 87, 34, 0.22)" strokeWidth="1.5" />
            <circle cx="210" cy="-20" r="290" stroke="rgba(194, 10, 112, 0.16)" strokeWidth="1.5" />
          </svg>

          <svg
            className={`auth-carousel__arcos auth-carousel__arcos--abajo ${
              esSoloImagen ? "auth-carousel__arcos--oculto" : ""
            }`}
            viewBox="0 0 360 320"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="40" cy="300" r="190" stroke="rgba(247, 30, 84, 0.24)" strokeWidth="1.5" />
            <circle cx="80" cy="330" r="140" stroke="rgba(255, 87, 34, 0.18)" strokeWidth="1.5" />
          </svg>
        </>
      )}

      <div className="auth-carousel__contenido">
        {/* Logo fijo arriba a la izquierda en todas las diapositivas */}
        <header className="auth-carousel__cabecera">
          <LogoNebriTinder />
        </header>

        {!todosSoloImagen && (
          <div
            className={`auth-carousel__hero ${
              esSoloImagen ? "auth-carousel__hero--oculto" : ""
            }`}
            aria-hidden={esSoloImagen}
          >
            <span className="auth-carousel__badge">{textoBadge}</span>

            <h2 className="auth-carousel__titulo">
              {linea1}
              {linea2 && (
                <>
                  <br />
                  {linea2}
                </>
              )}
            </h2>

            <p className="auth-carousel__subtitulo">{textoSubtitulo}</p>

            <ul className="auth-carousel__chips">
              {etiquetasActuales.map((etiqueta) => (
                <li
                  key={etiqueta.texto}
                  className={`auth-carousel__chip auth-carousel__chip--${etiqueta.variante || "rosa"}`}
                >
                  <IconoEtiqueta tipo={etiqueta.icono} />
                  <span>{etiqueta.texto}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {totalSlides > 1 && (
          <nav className="auth-carousel__indicadores" aria-label="Seleccionar diapositiva">
            {slides.map((slide, index) => (
              <button
                key={`${slide.src}-${index}`}
                type="button"
                className={`auth-carousel__punto ${
                  index === indiceActivo ? "auth-carousel__punto--activo" : ""
                }`}
                onClick={() => setIndiceActivo(index)}
                aria-label={`Ver diapositiva ${index + 1} de ${totalSlides}`}
                aria-current={index === indiceActivo ? "true" : undefined}
              />
            ))}
          </nav>
        )}
      </div>
    </aside>
  );
}