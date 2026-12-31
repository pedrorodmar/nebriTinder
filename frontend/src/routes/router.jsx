
import {
  createBrowserRouter,
  Navigate
} from "react-router-dom";

import App from "../App.jsx";
import Inicio from "../pages/Inicio.jsx";

import LayoutPrivado from "../components/layout/LayoutPrivado.jsx";

import { LoginPage } from "../pages/auth/LoginPage/LoginPage.jsx";

import {
  RutaProtegida,
  RutaPublica
} from "./RutasSesion.jsx";

function Placeholder({ titulo }) {
  return (
    <section className="pagina-placeholder">
      <h1>{titulo}</h1>
      <p>Pantalla pendiente de desarrollo.</p>
    </section>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,

    children: [
      // REDIRECCIÓN INICIAL
      {
        index: true,
        element: <Navigate to="/login" replace />
      },

      // =====================================
      // RUTAS PÚBLICAS - P2
      // =====================================

      {
        path: "login",
        element: (
          <RutaPublica>
            <LoginPage />
          </RutaPublica>
        )
      },

      {
        path: "registro",
        element: (
          <RutaPublica>
            <Placeholder titulo="Registro (Frames 02, 02B)" />
          </RutaPublica>
        )
      },

      {
        path: "recuperar-password",
        element: (
          <RutaPublica>
            <Placeholder titulo="Recuperar contraseña" />
          </RutaPublica>
        )
      },

      {
        path: "restablecer-password",
        element: (
          <Placeholder titulo="Restablecer contraseña" />
        )
      },

      {
        path: "verificar-email",
        element: (
          <Placeholder titulo="Verificar correo electrónico" />
        )
      },

      // =====================================
      // RUTAS PRIVADAS
      // =====================================

      {
        element: (
          <RutaProtegida>
            <LayoutPrivado />
          </RutaProtegida>
        ),

        children: [
          {
            path: "inicio",
            element: <Inicio />
          },

          {
            path: "explorar",
            element: <Placeholder titulo="Explorar" />
          },

          {
            path: "ciegas",
            element: <Placeholder titulo="Conexión a ciegas" />
          },

          {
            path: "minimapa",
            element: <Placeholder titulo="Minimapa y Eventos" />
          },

          {
            path: "chats",
            element: <Placeholder titulo="Chats" />
          },

          {
            path: "servicios",
            element: <Placeholder titulo="Planes y Servicios" />
          },

          {
            path: "hot-hour",
            element: <Placeholder titulo="Hot Hour" />
          },

          {
            path: "perfil",
            element: <Placeholder titulo="Mi perfil (Frame 09)" />
          },

          {
            path: "ajustes",
            element: <Placeholder titulo="Ajustes (Frame 10)" />
          }
        ]
      },

      {
        path: "*",
        element: <Navigate to="/login" replace />
      }
    ]
  }
]);
