import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  loginRequest,
  logoutRequest,
  obtenerMiCuenta,
} from "../services/authService.js";
import { obtenerMiPerfil } from "../services/perfilesService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  const cargarPerfilSeguro = useCallback(async (idUsuario) => {
    try {
      const miPerfil = await obtenerMiPerfil(idUsuario);
      setPerfil(miPerfil);
      return miPerfil;
    } catch {
      setPerfil(null);
      return null;
    }
  }, []);

  const sincronizarSesion = useCallback(async () => {
    const cuenta = await obtenerMiCuenta();
    setUsuario(cuenta);
    const miPerfil = await cargarPerfilSeguro(cuenta.id_usuario);
    return { usuario: cuenta, perfil: miPerfil };
  }, [cargarPerfilSeguro]);

  const refrescarSesion = useCallback(async () => {
    setCargandoSesion(true);
    try {
      return await sincronizarSesion();
    } catch {
      setUsuario(null);
      setPerfil(null);
      return { usuario: null, perfil: null };
    } finally {
      setCargandoSesion(false);
    }
  }, [sincronizarSesion]);

  useEffect(() => {
    refrescarSesion();
  }, [refrescarSesion]);

  const login = useCallback(
    async ({ email, password }) => {
      await loginRequest({ email, password });
      return await sincronizarSesion();
    },
    [sincronizarSesion]
  );

  const logout = useCallback(async () => {
    try {
      await logoutRequest();
    } finally {
      setUsuario(null);
      setPerfil(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        usuario,
        perfil,
        setPerfil,
        cargandoSesion,
        estaAutenticado: Boolean(usuario),
        tienePerfil: Boolean(perfil),
        login,
        logout,
        refrescarSesion,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth debe usarse dentro de <AuthProvider>.");
  }
  return contexto;
}