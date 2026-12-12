
const { ParticipacionEvento } = require("../../models");

// Buscar si un usuario ya participa en un evento
const buscarParticipacion = async (idUsuario, idEvento) => {
    return await ParticipacionEvento.findOne({
        where: {
            id_usuario: idUsuario,
            id_evento: idEvento
        }
    });
};

// Registrar una nueva participacion
const crearParticipacionEnBD = async (datos) => {
    return await ParticipacionEvento.create(datos);
};

// Eliminar la participacion de un usuario en un evento
const eliminarParticipacionEnBD = async (idUsuario, idEvento) => {
    return await ParticipacionEvento.destroy({
        where: {
            id_usuario: idUsuario,
            id_evento: idEvento
        }
    });
};

// Obtener las participaciones de un usuario
const obtenerParticipacionesPorUsuario = async (idUsuario) => {
    return await ParticipacionEvento.findAll({
        where: {
            id_usuario: idUsuario
        }
    });
};

module.exports = {
    buscarParticipacion,
    crearParticipacionEnBD,
    eliminarParticipacionEnBD,
    obtenerParticipacionesPorUsuario
};
