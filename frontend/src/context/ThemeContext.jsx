import { createContext, useContext, useEffect, useState } from "react";

export const TEMAS_DISPONIBLES = [
  "perla",
  "oscuro",
  "lavanda",
  "discreto",
  "hot-hour",
];

const STORAGE_KEY = "nebritinder-theme";
const TEMA_POR_DEFECTO = "perla";
const ThemeContext = createContext(null);

function leerTemaInicial() {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    return TEMAS_DISPONIBLES.includes(guardado) ? guardado : TEMA_POR_DEFECTO;
  } catch {
    return TEMA_POR_DEFECTO;
  }
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState(leerTemaInicial);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Si localStorage no está disponible, el tema sigue funcionando en memoria
    }
  }, [theme]);

  const setTheme = (nuevoTema) => {
    if (TEMAS_DISPONIBLES.includes(nuevoTema)) {
      setThemeState(nuevoTema);
    }
  };

  const toggleClaroOscuro = () => {
    setThemeState((actual) => (actual === "oscuro" ? "perla" : "oscuro"));
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleClaroOscuro,
        esOscuro: theme === "oscuro",
        temas: TEMAS_DISPONIBLES,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const contexto = useContext(ThemeContext);
  if (!contexto) {
    throw new Error("useTheme debe usarse dentro de <ThemeProvider>.");
  }
  return contexto;
}