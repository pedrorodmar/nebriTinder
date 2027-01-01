import { useEffect, useId, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PhotoGrid } from "../../../components/registro/PhotoGrid/PhotoGrid.jsx";
import { ProfilePreview } from "../../../components/registro/ProfilePreview/ProfilePreview.jsx";
import { Button } from "../../../components/ui/Button/Button.jsx";
import { Input } from "../../../components/ui/Input/Input.jsx";
import { InterestChip } from "../../../components/ui/InterestChip/InterestChip.jsx";
import { Select } from "../../../components/ui/Select/Select.jsx";
import { Slider } from "../../../components/ui/Slider/Slider.jsx";
import { Toast } from "../../../components/ui/Toast/Toast.jsx";
import { useTheme } from "../../../context/ThemeContext.jsx";
import logoNebri from "../../../assets/logos/LogoNebri.svg";
import "./RegistroPage.css";

const MAX_FOTOS = 6;

// Valores alineados con Figma; ajustar a los enums/tablas reales del backend al conectar
const ORIENTACIONES = ["Heterosexual", "Homosexual", "Bisexual", "Otro"];

const OPCIONES_QUE_BUSCAS = [
  { value: "conocer-gente", label: "Conocer gente" },
  { value: "relacion-seria", label: "Relación seria" },
  { value: "algo-casual", label: "Algo casual" },
  { value: "amistad-y-planes", label: "Amistad y planes" },
  { value: "sin-prisas", label: "Sin prisas, ya se verá" },
];

const INTERESES_CATALOGO = [
  { id: "vino-natural", label: "Vino natural", icono: "🍷" },
  { id: "atardeceres", label: "Atardeceres", icono: "🌅" },
  { id: "fotografia", label: "Fotografía", icono: "📷" },
  { id: "conciertos", label: "Conciertos", icono: "🎵" },
  { id: "musica-indie", label: "Música indie", icono: "🎸" },
  { id: "tapas-y-canas", label: "Tapas y cañas", icono: "🍻" },
  { id: "cine-de-autor", label: "Cine de autor", icono: "🎬" },
  { id: "senderismo", label: "Senderismo", icono: "🥾" },
  { id: "arte-y-museos", label: "Arte y museos", icono: "🎨" },
  { id: "viajes-improvisados", label: "Viajes improvisados", icono: "✈️" },
  { id: "cafe-especialidad", label: "Café de especialidad", icono: "☕" },
  { id: "running", label: "Running", icono: "🏃" },
  { id: "teatro", label: "Teatro", icono: "🎭" },
  { id: "gastronomia", label: "Gastronomía", icono: "🍽️" },
  { id: "analogica", label: "Analógica", icono: "📸" },
  { id: "playa", label: "Playa", icono: "🏖️" },
  { id: "lectura", label: "Lectura", icono: "📚" },
  { id: "festivales", label: "Festivales", icono: "🎪" },
];

export function RegistroPage() {
  const { esOscuro, toggleClaroOscuro } = useTheme();
  const navigate = useNavigate();
  const idBio = useId();
  const idTitulo = useId();
  const idGrupoOrientacion = useId();

  const [fotos, setFotos] = useState([]);
  const [nombre, setNombre] = useState("");
  const [edad, setEdad] = useState(25);
  const [orientacion, setOrientacion] = useState("");
  const [bio, setBio] = useState("");
  const [zonas, setZonas] = useState("");
  const [queBuscas, setQueBuscas] = useState("");
  const [distancia, setDistancia] = useState(15);
  const [interesesIds, setInteresesIds] = useState([]);
  const [error, setError] = useState("");

  // Guarda las URLs temporales para liberar memoria únicamente al desmontar
  const urlsActivasRef = useRef(new Set());

  useEffect(() => {
    const urls = urlsActivasRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const interesesSeleccionados = useMemo(
    () => INTERESES_CATALOGO.filter((item) => interesesIds.includes(item.id)),
    [interesesIds]
  );

  const queBuscasLabel = useMemo(() => {
    const encontrada = OPCIONES_QUE_BUSCAS.find((op) => op.value === queBuscas);
    return encontrada?.label || "";
  }, [queBuscas]);

  function handleAnadirFotos(archivos) {
    setError("");
    const soloImagenes = archivos.filter((archivo) =>
      archivo.type.startsWith("image/")
    );

    if (soloImagenes.length === 0) {
      setError("Selecciona archivos de imagen válidos (JPG, PNG o WebP).");
      return;
    }

    setFotos((actuales) => {
      const libres = MAX_FOTOS - actuales.length;
      if (libres <= 0) return actuales;

      const nuevas = soloImagenes.slice(0, libres).map((archivo, idx) => {
        const url = URL.createObjectURL(archivo);
        urlsActivasRef.current.add(url);
        return {
          id: `${Date.now()}-${idx}-${archivo.name}`,
          file: archivo,
          url,
        };
      });

      return [...actuales, ...nuevas];
    });
  }

  function handleEliminarFoto(id) {
    setFotos((actuales) => {
      const encontrada = actuales.find((foto) => foto.id === id);
      if (encontrada) {
        URL.revokeObjectURL(encontrada.url);
        urlsActivasRef.current.delete(encontrada.url);
      }
      return actuales.filter((foto) => foto.id !== id);
    });
  }

  function handleHacerPortada(id) {
    setFotos((actuales) => {
      const indice = actuales.findIndex((foto) => foto.id === id);
      if (indice <= 0) return actuales;
      const copia = [...actuales];
      const [elegida] = copia.splice(indice, 1);
      copia.unshift(elegida);
      return copia;
    });
  }

  function toggleInteres(id) {
    setInteresesIds((actuales) =>
      actuales.includes(id)
        ? actuales.filter((item) => item !== id)
        : [...actuales, id]
    );
  }

  function handleSubmit(evento) {
    evento.preventDefault();
    setError("");

    if (!nombre.trim()) {
      setError("Introduce tu nombre para crear tu perfil.");
      return;
    }

    if (fotos.length < 2) {
      setError("Sube al menos 2 fotos para continuar (como recomienda el diseño).");
      return;
    }

    if (!orientacion) {
      setError("Selecciona tu orientación sexual.");
      return;
    }

    if (!queBuscas) {
      setError("Indica qué buscas en NebriTinder.");
      return;
    }

    // TODO: conectar al endpoint real de registro / perfil / subida de fotos
    setError(
      "Formulario validado en frontend. Falta conectar las rutas reales de registro, fotos e intereses del backend."
    );
  }

  return (
    <div className="registro-page">
      <header className="registro-page__header">
        <div className="registro-page__header-interior">
          <img
            src={logoNebri}
            alt="NebriTinder"
            className="registro-page__logo"
          />

          <h1 id={idTitulo} className="registro-page__titulo">
            Registro de usuario
          </h1>

          <div className="registro-page__acciones-header">
            <button
              type="button"
              role="switch"
              aria-checked={esOscuro}
              aria-label={esOscuro ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
              onClick={toggleClaroOscuro}
              className={`registro-page__tema-switch ${
                esOscuro ? "registro-page__tema-switch--oscuro" : ""
              }`}
            >
              <span className="registro-page__tema-pulgar" aria-hidden="true">
                {esOscuro ? (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79z" />
                  </svg>
                ) : (
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <circle cx="12" cy="12" r="4" />
                    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
                  </svg>
                )}
              </span>
            </button>

            <Button
              type="button"
              variant="primary"
              onClick={() => navigate("/login")}
              className="registro-page__btn-volver"
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <path d="M10 17l-5-5 5-5" />
                <path d="M5 12h11" />
              </svg>
              <span>Volver al Login</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="registro-page__main" aria-labelledby={idTitulo}>
        <form className="registro-page__form" onSubmit={handleSubmit} noValidate>
          <Toast mensaje={error} tipo="error" onCerrar={() => setError("")} />

          <div className="registro-page__grid-superior">
            <section className="registro-page__card">
              <div className="registro-page__card-cabecera">
                <h2 className="registro-page__card-titulo">Crea tu perfil</h2>
                <span className="registro-page__card-nota">
                  Mínimo 2 fotos recomendadas
                </span>
              </div>

              <div className="registro-page__perfil-grid">
                <PhotoGrid
                  fotos={fotos}
                  maxFotos={MAX_FOTOS}
                  onAnadir={handleAnadirFotos}
                  onEliminar={handleEliminarFoto}
                  onHacerPortada={handleHacerPortada}
                />

                <div className="registro-page__datos-columna">
                  <Input
                    name="nombre"
                    label="Tu nombre:"
                    placeholder="Alex"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                    required
                  />

                  <Slider
                    name="edad"
                    label="Edad"
                    min={20}
                    max={100}
                    value={edad}
                    unidad="años"
                    onChange={(e) => setEdad(Number(e.target.value))}
                  />

                  <div
                    className="registro-page__orientacion"
                    role="radiogroup"
                    aria-labelledby={idGrupoOrientacion}
                  >
                    <span
                      id={idGrupoOrientacion}
                      className="registro-page__label"
                    >
                      Orientación sexual:
                    </span>
                    <div className="registro-page__orientacion-opciones">
                      {ORIENTACIONES.map((opcion) => (
                        <label
                          key={opcion}
                          className="registro-page__radio-label"
                        >
                          <input
                            type="radio"
                            name="orientacion"
                            value={opcion}
                            checked={orientacion === opcion}
                            onChange={(e) => setOrientacion(e.target.value)}
                            className="registro-page__radio-input"
                          />
                          <span>{opcion}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="registro-page__bio-grupo">
                    <label htmlFor={idBio} className="registro-page__label">
                      Mini Bio:
                    </label>
                    <textarea
                      id={idBio}
                      name="bio"
                      rows={4}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Recién aterrizado en Chamberí. Fan de los conciertos indie, las cañas al sol después del curro y los viajes improvisados de finde."
                      className="registro-page__textarea"
                    />
                  </div>
                </div>
              </div>
            </section>

            <ProfilePreview
              nombre={nombre}
              edad={edad}
              zonas={zonas}
              fotoPortada={fotos[0]?.url || ""}
              intereses={interesesSeleccionados}
              queBuscasLabel={queBuscasLabel}
              distancia={distancia}
            />
          </div>

          <section className="registro-page__card registro-page__card--inferior">
            <div className="registro-page__preferencias-grid">
              <div className="registro-page__preferencias-izq">
                <Input
                  name="zonas"
                  label="Zonas por donde sales:"
                  placeholder="Chamberí · Ciudad Universitaria · Malasaña"
                  value={zonas}
                  onChange={(e) => setZonas(e.target.value)}
                />

                <Select
                  name="que_buscas"
                  label="¿Qué buscas en NebriTinder?"
                  placeholder="Elige una de las siguientes opciones"
                  opciones={OPCIONES_QUE_BUSCAS}
                  value={queBuscas}
                  onChange={(e) => setQueBuscas(e.target.value)}
                  required
                />

                <Slider
                  name="distancia"
                  label="Distancia"
                  min={1}
                  max={100}
                  value={distancia}
                  unidad="km"
                  onChange={(e) => setDistancia(Number(e.target.value))}
                />
              </div>

              <div className="registro-page__intereses-columna">
                <div className="registro-page__intereses-cabecera">
                  <span className="registro-page__label">
                    Tus intereses y planes favoritos
                  </span>
                  <span className="registro-page__intereses-ayuda">
                    Toca para activar o desactivar
                  </span>
                </div>

                <div className="registro-page__intereses-lista">
                  {INTERESES_CATALOGO.map((interes) => (
                    <InterestChip
                      key={interes.id}
                      label={interes.label}
                      icono={interes.icono}
                      seleccionado={interesesIds.includes(interes.id)}
                      onClick={() => toggleInteres(interes.id)}
                    />
                  ))}
                </div>

                <div className="registro-page__acciones-footer">
                  <Button type="submit" variant="primary">
                    <span>Continuar al Home</span>
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <path d="M16 17l5-5-5-5" />
                      <path d="M21 12H9" />
                    </svg>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        </form>
      </main>
    </div>
  );
}