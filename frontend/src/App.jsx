import { useState } from "react";

import Header from "./components/layout/Header.jsx";
import Inicio from "./pages/Inicio.jsx";
import Sidebar from "./components/layout/Sidebar.jsx"

//Nombre de las secciones del prototipo

const secciones= {
  inicio: "Inicio",
  explorar: "Explorar",
  ciegas: "Conexión a ciegas",
  minimapa: "Minimapa y eventos",
  chats: "Chats",
  servicios: "Planes y Servicios",
  perfil: "Perfil",
  ajustes: "Ajustes",
  "hot-hour": "Hot Hour"

}


function App() {

  const [seccionActual, setSeccionActual] = useState("inicio")

  return (

    <div className="app-layout">
      
      <Sidebar
        activa={seccionActual}
        onNavigate={setSeccionActual}
        />

    <div className= "app-area">

      <Header onNavigate={setSeccionActual} />

      <main className= "app-contenido">
        {seccionActual === "inicio" ? (
          <Inicio/>
        ) : (
          <section className="pagina-provisional">
            <h2>{secciones[seccionActual]}</h2>
            <p>
              Esta sección se desarrollará
              siguiendo su pantalla de Figma.
            </p>
          </section>
        )
        }
      </main>
    </div>
    </div>

  );
}

export default App;