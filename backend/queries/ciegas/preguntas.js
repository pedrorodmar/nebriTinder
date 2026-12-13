const { PreguntaACiegas } = require("../../models");

// Obtener todas las preguntas activas
const obtenerPreguntasActivas = async () => {
    return await PreguntaACiegas.findAll({
        where: {
            activa: true
        },
        order: [
            ["categoria", "ASC"],
            ["id_pregunta", "ASC"]
        ]
    });
};

// Buscar una pregunta por su identificador
const buscarPreguntaPorId = async (id_pregunta) => {
    return await PreguntaACiegas.findByPk(id_pregunta);
};

module.exports = {
    obtenerPreguntasActivas,
    buscarPreguntaPorId
};