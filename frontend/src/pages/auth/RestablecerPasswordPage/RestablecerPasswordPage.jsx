import { useId, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Button } from "../../../components/ui/Button/Button.jsx";
import { Input } from "../../../components/ui/Input/Input.jsx";
import { Toast } from "../../../components/ui/Toast/Toast.jsx";
import { useTheme } from "../../../context/ThemeContext.jsx";
import { restablecerPasswordRequest } from "../../../services/authService.js";
import logoNebri from "../../../assets/logos/LogoNebri.svg";
import "./RestablecerPasswordPage.css";

export function RestablecerPasswordPage() {
  const { esOscuro, toggleClaroOscuro } = useTheme();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() || "";
  const idTitulo = useId();

  const [passwordNueva, setPasswordNueva] = useState("");
  const [confirmarPassword, setConfirmarPassword] = useState("");
  const [error, setError] = useState("");
  const [completado, setCompletado] = useState(false);
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(evento) {
    evento.preventDefault();
    setError("");

    if (!passwordNueva || !confirmarPassword) {
      setError("Completa ambos campos de contraseña.");
      return;
    }

    if (passwordNueva !== confirmarPassword) {
      setError("Las contraseñas no coinciden.");
      return;
    }

    setCargando(true);
    try {
      await restablecerPasswordRequest({
        token,
        password_nueva: passwordNueva,
        confirmar_password: confirmarPassword,
      });
      setCompletado(true);
    } catch (err) {
      setError(
        err.message || "El enlace no es válido o ha caducado. Solicita uno nuevo."
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <main className="restablecer-page" aria-labelledby={idTitulo}>
      <div className="restablecer-page__barra-tema">
        <Button variant="ghost" onClick={toggleClaroOscuro}>
          {esOscuro ? "Modo claro" : "Modo oscuro"}
        </Button>
      </div>

      <div className="restablecer-page__centro">
        <img
          src={logoNebri}
          alt="NebriTinder"
          className="restablecer-page__logo"
        />

        <div className="restablecer-page__tarjeta">
          <header className="restablecer-page__cabecera">
            <p className="restablecer-page__etiqueta">Seguridad de la cuenta</p>
            <h1 id={idTitulo} className="restablecer-page__titulo">
              Nueva contraseña
            </h1>
            <p className="restablecer-page__subtitulo">
              {!token
                ? "Falta el token de recuperación en el enlace."
                : completado
                  ? "Tu contraseña se ha actualizado correctamente."
                  : "Elige una contraseña nueva para volver a entrar en tu cuenta."}
            </p>
          </header>

          {!token ? (
            <div className="restablecer-page__estado">
              <p className="restablecer-page__texto">
                Abre el enlace completo que recibiste por correo o solicita uno
                nuevo.
              </p>
              <Link
                to="/recuperar-password"
                className="restablecer-page__enlace"
              >
                Solicitar nuevo enlace
              </Link>
              <Link to="/login" className="restablecer-page__enlace">
                Volver a iniciar sesión
              </Link>
            </div>
          ) : completado ? (
            <div className="restablecer-page__estado">
              <div className="restablecer-page__icono-ok" aria-hidden="true">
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
              <p className="restablecer-page__texto">
                Ya puedes acceder a NebriTinder con tu nueva contraseña.
              </p>
              <Link to="/login" className="restablecer-page__enlace">
                Ir a iniciar sesión
              </Link>
            </div>
          ) : (
            <form
              className="restablecer-page__form"
              onSubmit={handleSubmit}
              noValidate
            >
              <Toast
                mensaje={error}
                tipo="error"
                onCerrar={() => setError("")}
              />

              <Input
                name="password_nueva"
                type="password"
                label="Nueva contraseña"
                placeholder="Introduce tu nueva contraseña..."
                value={passwordNueva}
                onChange={(e) => setPasswordNueva(e.target.value)}
                autoComplete="new-password"
                required
                disabled={cargando}
              />

              <Input
                name="confirmar_password"
                type="password"
                label="Confirmar contraseña"
                placeholder="Repite tu nueva contraseña..."
                value={confirmarPassword}
                onChange={(e) => setConfirmarPassword(e.target.value)}
                autoComplete="new-password"
                required
                disabled={cargando}
              />

              <Button
                type="submit"
                variant="primary"
                fullWidth
                cargando={cargando}
              >
                Guardar nueva contraseña
              </Button>

              <Link to="/login" className="restablecer-page__enlace">
                Volver a iniciar sesión
              </Link>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}