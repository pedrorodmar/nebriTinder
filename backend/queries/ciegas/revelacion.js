const {
    Usuario,
    Bloqueo,
    RespuestaCiegas
} = require("../../models");

const { Op } = require("sequelize");

// Obtener las cuentas de los participantes
const obtenerParticipantesSesion = async (
    id_usuario1,
    id_usuario2,
    transaction
) => {

    return await Usuario.findAll({
        attributes: ["id_usuario", "estado_cuenta"],
        where: {
            id_usuario: {
                [Op.in]: [id_usuario1, id_usuario2]
            }
        },
        order: [["id_usuario", "ASC"]],
        transaction,
        lock: true
    });
};

// Comprobar si existe un bloqueo entre los participantes
const buscarBloqueoSesion = async (
    id_usuario1,
    id_usuario2,
    transaction
) => {

    return await Bloqueo.findOne({
        where: {
            [Op.or]: [
                {
                    id_bloqueador: id_usuario1,
                    id_bloqueado: id_usuario2
                },
                {
                    id_bloqueador: id_usuario2,
                    id_bloqueado: id_usuario1
                }
            ]
        },
        transaction,
        lock: true
    });
};

// Obtener las preguntas respondidas por los participantes
const obtenerPreguntasRespondidas = async (
    id_sesion,
    transaction
) => {

    return await RespuestaCiegas.findAll({
        attributes: ["id_pregunta", "id_usuario"],
        where: {
            id_sesion
        },
        transaction
    });
};

module.exports = {
    obtenerParticipantesSesion,
    buscarBloqueoSesion,
    obtenerPreguntasRespondidas
};