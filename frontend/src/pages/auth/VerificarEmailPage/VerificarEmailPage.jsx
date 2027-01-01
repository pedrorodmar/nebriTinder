import { useEffect, useId, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../../../components/ui/Button/Button.jsx";
import { Toast } from "../../../components/ui/Toast/Toast.jsx";
import { useTheme } from "../../../context/ThemeContext.jsx";
import {
  confirmarVerificacionEmailRequest,
  solicitarVerificacionEmailRequest,
} from "../../../services/authService.js";
import logoNebri from "../../../assets/logos/LogoNebri.svg";
import "./VerificarEmailPage.css";

export function VerificarEmailPage() {
  const { esOscuro, toggleClaroOscuro } = useTheme();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const idTitulo = useId();

  const [estado, setEstado] = useState(token ? "verificando" : "pendiente");
  const [mensajeError, setMensajeError] = useState("");
  const [reenviando, setReenviando] = useState(false);
  const [reenviado, setReenviado] = useState(false);

  // Evita consumir el mismo token dos veces bajo React StrictMode
  const tokenConfirmadoRef = useRef("");

  useEffect(() => {
    if (!token || tokenConfirmadoRef.current === token) return;
    tokenConfirmadoRef.current = token;

    let cancelado = false;

    async function confirmar() {
      setEstado("verificando");
      setMensajeError("");

      try {
        await confirmarVerificacionEmailRequest(token);
        if (!cancelado) setEstado("ok");
      } catch (err) {
        if (!cancelado) {
          setEstado("error");
          setMensajeError(
            err.message || "El enlace de verificación no es válido o ha caducado."
          );
        }
      }
    }

    confirmar();

    return () => {
      cancelado = true;
    };
  }, [token]);

  async function handleReenviar() {
    setMensajeError("");
    setReenviado(false);
    setReenviando(true);

    try {
      await solicitarVerificacionEmailRequest();
      setReenviado(true);
    } catch (err) {
      setMensajeError(
        err.message ||
          "No se pudo reenviar el correo. Inicia sesión e inténtalo de nuevo."
      );
    } finally {
      setReenviando(false);
    }
  }

  return (
    <main className="verificar-page" aria-labelledby={idTitulo}>
      <div className="verificar-page__barra-tema">
        <Button variant="ghost" onClick={toggleClaroOscuro}>
          {esOscuro ? "Modo claro" : "Modo oscuro"}
        </Button>
      </div>

      <div className="verificar-page__centro">
        <img
          src={logoNebri}
          alt="NebriTinder"
          className="verificar-page__logo"
        />

        <div className="verificar-page__tarjeta">
          <header className="verificar-page__cabecera">
            <p className="verificar-page__etiqueta">Verificación de cuenta</p>
            <h1 id={idTitulo} className="verificar-page__titulo">
              {estado === "ok"
                ? "Correo verificado"
                : estado === "verificando"
                  ? "Verificando correo..."
                  : estado === "error"
                    ? "No se pudo verificar"
                    : "Verifica tu correo"}
            </h1>
          </header>

          <Toast
            mensaje={estado === "pendiente" ? mensajeError : ""}
            tipo="error"
            onCerrar={() => setMensajeError("")}
          />

          {estado === "verificando" && (
            <div className="verificar-page__estado">
              <span className="verificar-page__spinner" aria-hidden="true" />
              <p className="verificar-page__texto">
                Comprobando tu enlace de verificación...
              </p>
            </div>
          )}

          {estado === "ok" && (
            <div className="verificar-page__estado">
              <div className="verificar-page__icono-ok" aria-hidden="true">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M20 6L9 17l-5-5" />
                </svg>
              </div>
              <p className="verificar-page__texto">
                Tu dirección de correo electrónico ha quedado confirmada.
              </p>
              <Link to="/login" className="verificar-page__enlace">
                Ir a iniciar sesión
              </Link>
            </div>
          )}

          {estado === "error" && (
            <div className="verificar-page__estado">
              <div className="verificar-page__icono-error" aria-hidden="true">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </div>
              <p className="verificar-page__texto">{mensajeError}</p>
              <Button
                type="button"
                variant="primary"
                fullWidth
                cargando={reenviando}
                onClick={handleReenviar}
              >
                Solicitar nuevo correo
              </Button>
              {reenviado && (
                <p className="verificar-page__nota-ok">
                  Hemos enviado un nuevo correo de verificación.
                </p>
              )}
              <Link to="/login" className="verificar-page__enlace">
                Volver a iniciar sesión
              </Link>
            </div>
          )}

          {estado === "pendiente" && (
            <div className="verificar-page__estado">
              <p className="verificar-page__texto">
                Pulsa en el botón para solicitar un nuevo enlace de verificación
                a tu correo registrado.
              </p>
              <Button
                type="button"
                variant="primary"
                fullWidth
                cargando={reenviando}
                onClick={handleReenviar}
              >
                Reenviar correo de verificación
              </Button>
              {reenviado && (
                <p className="verificar-page__nota-ok">
                  Hemos enviado un nuevo correo de verificación.
                </p>
              )}
              <Link to="/login" className="verificar-page__enlace">
                Volver a iniciar sesión
              </Link>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}