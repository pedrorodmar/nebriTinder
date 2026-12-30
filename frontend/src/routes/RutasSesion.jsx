import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { Loading } from "../components/ui/Loading/Loading.jsx";

export function RutaProtegida({ children }) {
  const { estaAutenticado, cargandoSesion } = useAuth();

  if (cargandoSesion) {
    return <Loading texto="Comprobando sesión..." pantallaCompleta />;
  }

  if (!estaAutenticado) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export function RutaPublica({ children }) {
  const { estaAutenticado, cargandoSesion } = useAuth();

  if (cargandoSesion) {
    return <Loading texto="Comprobando sesión..." pantallaCompleta />;
  }

  if (estaAutenticado) {
    return <Navigate to="/perfil" replace />;
  }

  return children;
}