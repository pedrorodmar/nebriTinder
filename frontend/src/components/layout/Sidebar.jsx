
import {
  Heart,
  House,
  Compass,
  EyeOff,
  Map,
  MessagesSquare,
  CreditCard,
  UserRound,
  Settings,
  Flame,
  ShieldCheck
} from "lucide-react";

import "./Sidebar.css";

const enlaces = [
  { id: "inicio", nombre: "Inicio", icono: House },
  { id: "explorar", nombre: "Explorar", icono: Compass },
  { id: "ciegas", nombre: "Conexión a ciegas", icono: EyeOff },
  { id: "minimapa", nombre: "Minimapa y Eventos", icono: Map },
  { id: "chats", nombre: "Chats", icono: MessagesSquare },
  { id: "servicios", nombre: "Planes y Servicios", icono: CreditCard },
  { id: "perfil", nombre: "Perfil", icono: UserRound },
  { id: "ajustes", nombre: "Ajustes", icono: Settings }
];

function Sidebar({ activa = "inicio", onNavigate }) {
  return (
    <aside className="sidebar">

      <div className="sidebar-marca">
        <Heart size={30} strokeWidth={2.2} />
        <strong>NebriTinder</strong>
      </div>

      <nav className="sidebar-navegacion" aria-label="Navegación principal">
        {enlaces.map((enlace) => {
          const Icono = enlace.icono;
          const seleccionada = activa === enlace.id;

          return (
            <button
              key={enlace.id}
              type="button"
              className={
                `sidebar-enlace ${seleccionada ? "sidebar-activo" : ""}`
              }
              aria-current={seleccionada ? "page" : undefined}
              onClick={() => onNavigate?.(enlace.id)}
            >
              <Icono size={18} strokeWidth={1.9} />
              <span>{enlace.nombre}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-inferior">

        <button
          type="button"
          className="sidebar-tarjeta sidebar-privacidad"
          onClick={() => onNavigate?.("ajustes")}
        >
          <EyeOff size={19} />
          <span>
            <strong>Modo discreto</strong>
            <small>Configurar privacidad</small>
          </span>
        </button>

        <button
          type="button"
          className="sidebar-tarjeta sidebar-hot-hour"
          onClick={() => onNavigate?.("hot-hour")}
        >
          <Flame size={21} />
          <span>
            <strong>Hot Hour</strong>
            <small>Consultar estado</small>
          </span>
        </button>

        <div className="sidebar-seguridad">
          <ShieldCheck size={20} />
          <span>Seguridad y privacidad</span>
        </div>

      </div>

    </aside>
  );
}

export default Sidebar;
