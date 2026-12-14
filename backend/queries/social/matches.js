const { sequelize, MatchUsuario } = require("../../models");
const { Op } = require("sequelize");

// Buscar un match activo entre dos usuarios
const buscarMatchActivo = async (id_usuario1, id_usuario2, transaction) => {
    return await MatchUsuario.findOne({
        where: {
            estado: "Activo",
            [Op.or]: [
                {
                    id_usuario1,
                    id_usuario2
                },
                {
                    id_usuario1: id_usuario2,
                    id_usuario2: id_usuario1
                }
            ]
        },
        transaction,
        lock: transaction ? true : undefined
    });
};

// Obtener todos los matches activos de un usuario
const obtenerMatchesActivos = async (id_usuario) => {
    return await MatchUsuario.findAll({
        where: {
            estado: "Activo",
            [Op.or]: [
                { id_usuario1: id_usuario },
                { id_usuario2: id_usuario }
            ]
        },
        order: [["fecha_match", "DESC"]]
    });
};

// Crear un nuevo match
const crearMatch = async (datos, transaction) => {
    return await MatchUsuario.create(datos, {
        transaction
    });
};

// Ejecutar una transacción de Sequelize
const ejecutarTransaccion = async (operaciones) => {
    return await sequelize.transaction(operaciones);
};

// Buscar y bloquear un match durante una transacción
const buscarMatchParaActualizar = async (id_match, transaction) => {
    return await MatchUsuario.findByPk(id_match, {
        transaction,
        lock: true
    });
};

// Actualizar un match existente
const actualizarMatch = async (match, datos, transaction) => {
    return await match.update(datos, {
        transaction
    });
};

// Buscar un match por su identificador
const buscarMatchPorId = async (id_match) => {
    return await MatchUsuario.findByPk(id_match);
};

module.exports = {
    obtenerMatchesActivos,
    buscarMatchActivo,
    crearMatch,
    ejecutarTransaccion,
    buscarMatchParaActualizar,
    actualizarMatch,
    buscarMatchPorId
};