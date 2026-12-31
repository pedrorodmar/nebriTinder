import { useState } from "react";
import "./Header.css"

import{
    Search,
    QrCode,
    Flame,
    Sun,
    Bell,
    ChevronDown,
    UserRound
} from "lucide-react";

function Header ({
    onNavigate,
    onBuscar,
    onCambiarTema
}){
    const [busqueda, setBusqueda] = useState("");
    const [mostrarNotificaciones, setMostrarNotificaciones] =
        useState(false);
     const [avisoBusqueda, setAvisoBusqueda] = useState(false);

     //Enviamos el texto de búsqueda al módulo correspondiente

     const manejarBusqueda = (evento)=> {
        evento.preventDefault();

        const texto = busqueda.trim();

        if(!texto) return;

        if(onBuscar){
            onBuscar(texto);
            setAvisoBusqueda(false);
        }else{
            setAvisoBusqueda(true)
        }
     };

     return (
        <header className="header">

            {/*Buscador */}
            <div className="header-zona-busqueda">

                <form
                    className="header-buscador"
                    onSubmit={manejarBusqueda}
                    role="search"
                >
                    <Search size={19} />

                    <input
                        type="search"
                        placeholder="Buscar personas, intereses o eventos..."
                        aria-label="Buscar personas, intereses o eventos"
                        value={busqueda}
                        onChange={(evento)=>{
                            setBusqueda(evento.target.value);
                            setAvisoBusqueda(false);
                        }}
                    />

                    <QrCode
                        className="header-qr-icono"
                        size={19}
                        aria-hidden="true"
                    />
                </form>

                {avisoBusqueda &&(
                    <p className="header-aviso-busqueda" role="status">
                        Aqui conectaremos  la busqueda con el módulo correspondiente
                    </p>
                )}


            </div>

            {/*Acciones */}
            <div className="header-acciones">


                {/*Hot hour */}
                <button
                    type="button"
                    className="header-hot-hour"
                    onClick={()=> onNavigate?.("hot-hour")}
                    disabled={!onNavigate}
                    title="Ir a Hot Hour"
                >
                    <Flame size={18} fill="currentColor" />
                    <span>Hot Hour</span>
                </button>

            {/* TEMA: P2 CONECTARÁ LA FUNCIÓN GLOBAL */}
            <button
                type="button"
                className="header-tema"
                onClick={onCambiarTema}
                disabled={!onCambiarTema}
                aria-label="Cambiar tema visual"
                title={
                    onCambiarTema
                    ? "Cambiar tema"
                    : "Pendiente de integrar con el tema global de P2"
                }
            >
            <Sun size={19} />
            </button>

            {/* NOTIFICACIONES */}
                <div className="header-notificaciones">
                
                <button
                    type="button"
                    className="header-boton-icono"
                    aria-label="Mostrar notificaciones"
                    aria-expanded={mostrarNotificaciones}
                    onClick={()=>
                        setMostrarNotificaciones(!mostrarNotificaciones)
                    }
                >
                    <Bell size={20} />
                </button>

                {mostrarNotificaciones && (
                    <div className="header-panel-notificaciones">
                        <strong>Notificaciones</strong>
                        <p>
                            Aquí tendremos las notificaciones
                            cuando nos conectemos al backend

                        </p>
                    </div>
                )}
                </div>

                {/*Cuenta */}
                <button
                    type="button"
                    className="header-usuario"
                    onClick={() => onNavigate?.("perfil")}
                    disabled={!onNavigate}
                    title="Ir a mi perfil"
                >
                    <span className="header-avatar">
                        <UserRound size={19} />
                    </span>

                    <span className="header-nombre">
                        Mi cuenta
                    </span>

                     <ChevronDown size={16} />
                </button>

            </div>

        </header>
     );

}

export default Header;
