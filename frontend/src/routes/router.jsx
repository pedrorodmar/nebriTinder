import { createBrowserRouter, Navigate } from "react-router-dom";
import App from "../App.jsx";
import { LoginPage } from "../pages/auth/LoginPage/LoginPage.jsx";
import { RutaProtegida, RutaPublica } from "./RutasSesion.jsx";

function Placeholder({ titulo }) {
  return (
    <main className="pagina-placeholder">
      <h1>{titulo}</h1>
      <p>Pantalla pendiente del siguiente bloque.</p>
    </main>
  );
}

export const router = createBrowserRouter([
  {
    path: "/",
    element: <App />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      {
        path: "login",
        element: (
          <RutaPublica>
            <LoginPage />
          </RutaPublica>
        ),
      },
      {
        path: "registro",
        element: (
          <RutaPublica>
            <Placeholder titulo="Registro (Frames 02, 02B)" />
          </RutaPublica>
        ),
      },
      {
        path: "recuperar-password",
        element: (
          <RutaPublica>
            <Placeholder titulo="Recuperar contraseña" />
          </RutaPublica>
        ),
      },
      {
        path: "restablecer-password",
        element: <Placeholder titulo="Restablecer contraseña" />,
      },
      {
        path: "verificar-email",
        element: <Placeholder titulo="Verificar correo electrónico" />,
      },
      {
        path: "perfil",
        element: (
          <RutaProtegida>
            <Placeholder titulo="Mi perfil (Frame 09)" />
          </RutaProtegida>
        ),
      },
      {
        path: "ajustes",
        element: (
          <RutaProtegida>
            <Placeholder titulo="Ajustes (Frame 10)" />
          </RutaProtegida>
        ),
      },
      { path: "*", element: <Navigate to="/login" replace /> },
    ],
  },
]);