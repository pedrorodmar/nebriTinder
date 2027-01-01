import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../../../components/ui/Button/Button.jsx";
import { Input } from "../../../components/ui/Input/Input.jsx";
import { Toast } from "../../../components/ui/Toast/Toast.jsx";
import { useTheme } from "../../../context/ThemeContext.jsx";
import { recuperarPasswordRequest } from "../../../services/authService.js";
import logoNebri from "../../../assets/logos/LogoNebri.svg";
import "./RecuperarPasswordPage.css";

export function RecuperarPasswordPage() {
  const { esOscuro, toggleClaroOscuro } = useTheme();
  const idTitulo = useId();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(evento) {
    evento.preventDefault();
    setError("");

    const emailLimpio = email.trim();
    if (!emailLimpio) {
      setError("Introduce el correo electrónico asociado a tu cuenta.");
      return;
    }

    setCargando(true);
    try {
      await recuperarPasswordRequest(emailLimpio);
      setEnviado(true);
    } catch (err) {
      setError(err.message || "No se pudo procesar la solicitud.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="recuperar-page" aria-labelledby={idTitulo}>
      <div className="recuperar-page__barra-tema">
        <Button variant="ghost" onClick={toggleClaroOscuro}>
          {esOscuro ? "Modo claro" : "Modo oscuro"}
        </Button>
      </div>

      <div className="recuperar-page__centro">
        <img
          src={logoNebri}
          alt="NebriTinder"
          className="recuperar-page__logo"
        />

        <div className="recuperar-page__tarjeta">
          <header className="recuperar-page__cabecera">
            <p className="recuperar-page__etiqueta">Seguridad de la cuenta</p>
            <h1 id={idTitulo} className="recuperar-page__titulo">
              Recuperar contraseña
            </h1>
            <p className="recuperar-page__subtitulo">
              {enviado
                ? "Revisa tu bandeja de entrada y tu carpeta de spam."
                : "Introduce tu correo y te enviaremos un enlace para crear una nueva contraseña."}
            </p>
          </header>

          {enviado ? (
            <div className="recuperar-page__exito">
              <div className="recuperar-page__icono-ok" aria-hidden="true">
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
              <p className="recuperar-page__texto-ok">
                Si existe una cuenta con ese correo en NebriTinder, hemos enviado
                las instrucciones para restablecer tu contraseña.
              </p>
              <Link to="/login" className="recuperar-page__enlace">
                Volver a iniciar sesión
              </Link>
            </div>
          ) : (
            <form
              className="recuperar-page__form"
              onSubmit={handleSubmit}
              noValidate
            >
              <Toast
                mensaje={error}
                tipo="error"
                onCerrar={() => setError("")}
              />

              <Input
                name="email"
                type="email"
                label="Correo electrónico"
                placeholder="Introduce tu correo..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
                disabled={cargando}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                cargando={cargando}
              >
                Enviar enlace de recuperación
              </Button>

              <Link to="/login" className="recuperar-page__enlace">
                Volver a iniciar sesión
              </Link>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}