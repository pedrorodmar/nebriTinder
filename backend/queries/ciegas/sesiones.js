const { SesionACiegas } = require("../../models");
const { Op } = require("sequelize");

// Buscar una sesión por su identificador
const buscarSesionPorId = async (id_sesion) => {
    return await SesionACiegas.findByPk(id_sesion);
};

// Buscar si un usuario tiene una sesión activa
const buscarSesionActivaPorUsuario = async (id_usuario, transaction) => {
    return await SesionACiegas.findOne({
        where: {
            estado: "En proceso",
            [Op.or]: [
                { id_usuario1: id_usuario },
                { id_usuario2: id_usuario }
            ]
        },
        order: [["fecha_inicio", "DESC"]],
        transaction
    });
};

// Crear una sesión a ciegas
const crearSesion = async (datos, transaction) => {
    return await SesionACiegas.create(datos, {
        transaction
    });
};

// Actualizar una sesión existente
const actualizarSesion = async (sesion, datos, transaction) => {
    return await sesion.update(datos, {
        transaction
    });
};

// Buscar una sesión para actualizarla dentro de una transacción
const buscarSesionParaActualizar = async (id_sesion, transaction) => {
    return await SesionACiegas.findByPk(id_sesion, {
        transaction,
        lock: true
    });
};

module.exports = {
    buscarSesionPorId,
    buscarSesionActivaPorUsuario,
    crearSesion,
    actualizarSesion,
    buscarSesionParaActualizar
};