import { useId } from "react";
import { AuthCarousel } from "../../../components/auth/AuthCarousel/AuthCarousel.jsx";
import { LoginForm } from "../../../components/auth/LoginForm/LoginForm.jsx";
import { Button } from "../../../components/ui/Button/Button.jsx";
import { useTheme } from "../../../context/ThemeContext.jsx";
import "./LoginPage.css";

import foto1 from "../../../assets/images/login-1.jpeg";
import foto2 from "../../../assets/images/login-2.png";
import foto3 from "../../../assets/images/login-3.png";
import logoNebri from "../../../assets/logos/LogoNebri.svg";

const SLIDES_LOGIN = [
  {
    src: foto1,
    alt: "Personas compartiendo un plan al aire libre",
    badge: "COMUNIDAD + 20 AÑOS",
    tituloLinea1: "Conecta de verdad.",
    tituloLinea2: "A tu ritmo.",
    subtitulo:
      "Menos deslizamientos vacíos y más química real en cada plan, con personas que de verdad encajan contigo.",
  },
  {
    src: foto2,
    alt: "Descripción breve del texto/contenido incluido en la imagen 2",
    soloImagen: true,
  },
  {
    src: foto3,
    alt: "Descripción breve del texto/contenido incluido en la imagen 3",
    soloImagen: true,
  },
];

export function LoginPage() {
  const { esOscuro, toggleClaroOscuro } = useTheme();
  const idTitulo = useId();

  return (
    <main className="login-page">
      <div className="login-page__panel-izq">
        <AuthCarousel slides={SLIDES_LOGIN} />
      </div>

      <section className="login-page__panel-der" aria-labelledby={idTitulo}>
        <div className="login-page__barra-tema">
          <Button variant="ghost" onClick={toggleClaroOscuro}>
            {esOscuro ? "Modo claro" : "Modo oscuro"}
          </Button>
        </div>

        <div className="login-page__contenedor-tarjeta">
          <img
            src={logoNebri}
            alt="NebriTinder"
            className="login-page__logo"
          />

          <div className="login-page__tarjeta">
            <header className="login-page__cabecera">
              <p className="login-page__saludo">Hola de nuevo</p>
              <h1 id={idTitulo} className="login-page__titulo">
                Entra en NebriTinder
              </h1>
              <p className="login-page__subtitulo">
                Tu próxima conexión está más cerca de lo que crees.
              </p>
            </header>

            <LoginForm />
          </div>
        </div>
      </section>
    </main>
  );
}