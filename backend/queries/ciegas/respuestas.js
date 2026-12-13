const { RespuestaCiegas } = require("../../models");

// Buscar una respuesta concreta de un usuario
const buscarRespuesta = async (
    id_sesion,
    id_pregunta,
    id_usuario,
    transaction
) => {
    return await RespuestaCiegas.findOne({
        where: {
            id_sesion,
            id_pregunta,
            id_usuario
        },
        transaction
    });
};

// Registrar una nueva respuesta
const crearRespuesta = async (datos, transaction) => {
    return await RespuestaCiegas.create(datos, {
        transaction
    });
};

// Obtener todas las respuestas de una sesión
const obtenerRespuestasSesion = async (id_sesion) => {
    return await RespuestaCiegas.findAll({
        where: {
            id_sesion
        },
        order: [
            ["id_pregunta", "ASC"],
            ["fecha_respuesta", "ASC"]
        ]
    });
};

module.exports = {
    buscarRespuesta,
    crearRespuesta,
    obtenerRespuestasSesion
};