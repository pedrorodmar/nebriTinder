
import {
  Outlet,
  useLocation,
  useNavigate
} from "react-router-dom";

import Sidebar from "./Sidebar.jsx";
import Header from "./Header.jsx";

// Relacionamos las secciones de nuestra Sidebar
// con las URLs reales de React Router.
const rutas = {
  inicio: "/inicio",
  explorar: "/explorar",
  ciegas: "/ciegas",
  minimapa: "/minimapa",
  chats: "/chats",
  servicios: "/servicios",
  perfil: "/perfil",
  ajustes: "/ajustes",
  "hot-hour": "/hot-hour"
};

export default function LayoutPrivado() {
  const navigate = useNavigate();
  const location = useLocation();

  // Detectamos qué apartado aparece en la URL.
  const seccionActiva =
    Object.keys(rutas).find(
      (id) => rutas[id] === location.pathname
    ) ?? "inicio";

  // Navegación compartida por Header y Sidebar.
  const navegar = (seccion) => {
    const destino = rutas[seccion];

    if (destino) {
      navigate(destino);
    }
  };

  return (
    <div className="app-layout">

      <Sidebar
        activa={seccionActiva}
        onNavigate={navegar}
      />

      <div className="app-area">

        <Header onNavigate={navegar} />

        <main className="app-contenido">
          <Outlet />
        </main>

      </div>

    </div>
  );
}
