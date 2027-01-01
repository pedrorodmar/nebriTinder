import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { Button } from "../../ui/Button/Button.jsx";
import { Input } from "../../ui/Input/Input.jsx";
import { Toast } from "../../ui/Toast/Toast.jsx";
import "./LoginForm.css";

export function LoginForm() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  async function handleSubmit(evento) {
    evento.preventDefault();
    setError("");

    const emailLimpio = email.trim();
    if (!emailLimpio || !password) {
      setError("Introduce tu correo electrónico y tu contraseña.");
      return;
    }

    setCargando(true);
    try {
      await login({ email: emailLimpio, password });
      navigate("/perfil", { replace: true });
    } catch (err) {
      setError(err.message || "No se pudo iniciar sesión.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <form className="login-form" onSubmit={handleSubmit} noValidate>
      <Toast mensaje={error} tipo="error" onCerrar={() => setError("")} />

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

      <Input
        name="password"
        type="password"
        label="Contraseña"
        placeholder="Introduce tu contraseña..."
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        required
        disabled={cargando}
      />

      <div className="login-form__opciones">
        <Link to="/recuperar-password" className="login-form__olvide">
          ¿Has olvidado tu contraseña?
        </Link>
      </div>

      <div className="login-form__botones">
        <Button type="submit" variant="primary" fullWidth cargando={cargando}>
          <span className="login-form__btn-texto">Iniciar sesión</span>
          <svg
            className="login-form__flecha"
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M5.75 3.5L10.25 8L5.75 12.5" />
          </svg>
        </Button>

        <Button
          type="button"
          variant="secondary"
          fullWidth
          disabled={cargando}
          onClick={() => navigate("/registro")}
          className="login-form__btn-registro"
        >
          Regístrate
        </Button>
      </div>

      <p className="login-form__seguridad">
        <svg
          className="login-form__seguridad-icono"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect x="5" y="11" width="14" height="10" rx="2" />
          <path d="M8 11V8a4 4 0 0 1 8 0v3" />
        </svg>
        <span>Acceso cifrado y conforme al RGPD.</span>
      </p>
    </form>
  );
}