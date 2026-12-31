
const { Notificacion } = require("../../models");

// Obtener las notificaciones de un usuario
const obtenerNotificacionesPorUsuario = async (idUsuario) => {
    return await Notificacion.findAll({
        where: {
            id_usuario: idUsuario
        }
    });
};

// Buscar una notificacion por su identificador
const buscarNotificacionPorId = async (idNotificacion) => {
    return await Notificacion.findByPk(idNotificacion);
};


 // Marcar una notificacion como leida
const marcarNotificacionComoLeida = async (notificacion) => {
    return await notificacion.update({
        leida: true
    });
};

// Crear una nueva notificacion en la base de datos (con transacción opcional)  //GUNDO
const crearNotificacionEnBD = async (datos, transaction) => {
    const opciones = transaction ? { transaction } : undefined;
    return await Notificacion.create(datos, opciones);
};


module.exports = {
    obtenerNotificacionesPorUsuario,
    buscarNotificacionPorId,
    marcarNotificacionComoLeida,
    crearNotificacionEnBD
};
