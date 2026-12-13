const {
    PreguntaACiegas,
    RespuestaCiegas,
    Interes,
    PerfilInteres
} = require("../../models");

// PREGUNTAS A CIEGAS

const crearPreguntaAdmin = async (datos, transaction) => {
    return await PreguntaACiegas.create(datos, {
        transaction
    });
};

const buscarPreguntaAdmin = async (id_pregunta, transaction) => {
    return await PreguntaACiegas.findByPk(id_pregunta, {
        transaction,
        lock: true
    });
};

const contarRespuestasPregunta = async (id_pregunta, transaction) => {
    return await RespuestaCiegas.count({
        where: {
            id_pregunta
        },
        transaction
    });
};

// INTERESES

const crearInteresAdmin = async (datos, transaction) => {
    return await Interes.create(datos, {
        transaction
    });
};

const buscarInteresAdmin = async (id_interes, transaction) => {
    return await Interes.findByPk(id_interes, {
        transaction,
        lock: true
    });
};

const contarUsuariosInteres = async (id_interes, transaction) => {
    return await PerfilInteres.count({
        where: {
            id_interes
        },
        transaction
    });
};

const eliminarInteresAdmin = async (interes, transaction) => {
    return await interes.destroy({
        transaction
    });
};

module.exports = {
    crearPreguntaAdmin,
    buscarPreguntaAdmin,
    contarRespuestasPregunta,
    crearInteresAdmin,
    buscarInteresAdmin,
    contarUsuariosInteres,
    eliminarInteresAdmin
};