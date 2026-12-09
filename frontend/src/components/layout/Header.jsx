import { useState } from "react";
import "./Header.css"

function Header (){
    const [mostrarNotificaciones, setMostrarNotificaciones] = 
        useState(false);

return (
    <header className="Header">
        
        <div className="header-titulo">
            <h1>Inicio</h1>
            <p>Descubre nuevas conexiones de Tinder</p>
        </div>

        <div className="header-acciones">

        <div className="header-buscador">
            <span aria-hidden="true">⌕</span>

            <input
            type="search"
            placeholder="Buscar personas o intereses..."
            aria-label="Buscar personas o intereses"
            />
        </div>

        <div className="header-notificaciones">

            <button
                type="button"
                className="header-boton-icono"
                onClick={()=>
                    setMostrarNotificaciones(!mostrarNotificaciones)
                }
                aria-label="Mostrar notificaciones"
                aria-expanded={mostrarNotificaciones}
                >

                <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                >
                <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
                  <path d="M10 21h4" />
              
                </svg>
            </button>

            {mostrarNotificaciones &&(
                <div className="header-panel-notificaciones">
                    <strong>Notificaciones</strong>
                    <p>
                        Aqui apareceran las notificaciones
                        cuando lo conectemos con el backend
                    </p>
                </div>
            )}
        </div>

        <div className="header-usuario">
            <div className="header-avatar">👤</div>

            <div className="header-datos-usuario">
                <span>Mi cuenta</span>
                <small>Usuarios</small>
            </div>
        </div>
        </div>

    </header>
)

}

export default Header;