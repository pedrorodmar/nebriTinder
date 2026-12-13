const {
    Mensaje,
    MatchUsuario,
    RespuestaCiegas,
    PreguntaACiegas,
    SesionACiegas
} = require("../../models");

// Consultar los mensajes de cualquier match
const obtenerMensajesAdmin = async (id_match, limit, offset) => {

    return await Mensaje.findAndCountAll({
        where: {
            id_match
        },
        include: [{
            model: MatchUsuario,
            as: "match",
            attributes: [
                "id_usuario1",
                "id_usuario2",
                "estado"
            ]
        }],
        order: [["id_mensaje", "ASC"]],
        limit,
        offset
    });
};

// Consultar las respuestas de cualquier sesión
const obtenerRespuestasAdmin = async (
    id_sesion,
    limit,
    offset
) => {

    return await RespuestaCiegas.findAndCountAll({
        where: {
            id_sesion
        },
        include: [
            {
                model: PreguntaACiegas,
                as: "pregunta",
                attributes: ["enunciado", "categoria"]
            },
            {
                model: SesionACiegas,
                as: "sesion",
                attributes: [
                    "id_usuario1",
                    "id_usuario2",
                    "estado"
                ]
            }
        ],
        order: [["id_respuesta", "ASC"]],
        limit,
        offset
    });
};

module.exports = {
    obtenerMensajesAdmin,
    obtenerRespuestasAdmin
};