
const {
    obtenerNotificacionesPorUsuario,
    buscarNotificacionPorId,
    marcarNotificacionComoLeida
} = require("../queries/notificaciones");


// Obtener las notificaciones de usuario autentificado

const obtenerNotificaciones= async (req, res)=>{
    
    try{
        const id_usuario= req.usuario.id_usuario
        
        const notificaciones = await obtenerNotificacionesPorUsuario(
            id_usuario
    );


        return res.status(200).json(notificaciones)

    }catch (error) {
        console.error("Error al obtener notificaciones", error);

        return res.status(500).json({
            mensaje: "Error al obtener las notificaciones"
        })
    }
}

//Marcar notificacion como leida

const marcarNotificacionLeida = async (req, res) => {
    try {
        const id = req.params.id;
        const id_usuario = req.usuario.id_usuario;

        // Validar el identificador de la notificación
        if (!/^[1-9]\d*$/.test(id)) {
            return res.status(400).json({
                mensaje: "ID de notificación no válido"
            });
        }

        // Buscar la notificación en MySQL
        const notificacion = await buscarNotificacionPorId(id);

        if (!notificacion) {
            return res.status(404).json({
                mensaje: "Notificación no encontrada"
            });
        }

        // Comprobar que pertenece al usuario autenticado
        if (String(notificacion.id_usuario) !== String(id_usuario)) {
            return res.status(403).json({
                mensaje: "No puedes modificar una notificación ajena"
            });
        }

        // Marcarla como leída si todavía no lo estaba
        if (!notificacion.leida) {
            await marcarNotificacionComoLeida(notificacion);
        }

        return res.status(200).json({
            mensaje: "Notificación marcada como leída",
            notificacion
        });

    } catch (error) {
        console.error("Error al marcar notificación:", error);

        return res.status(500).json({
            mensaje: "Error al actualizar la notificación"
        });
    }
};


module.exports = {
    obtenerNotificaciones,
    marcarNotificacionLeida
};