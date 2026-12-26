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

// Buscar un match desactivado entre dos usuarios
const buscarMatchDesactivado = async (id_usuario1, id_usuario2, transaction) => {
    return await MatchUsuario.findOne({
        where: {
            estado: "Desactivado",
            [Op.or]: [
                { id_usuario1, id_usuario2 },
                { id_usuario1: id_usuario2, id_usuario2: id_usuario1 }
            ]
        },
        order: [["fecha_match", "DESC"], ["id_match", "DESC"]],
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

// Obtener, reactivar o crear un match
const obtenerOCrearMatch = async (id_usuario1, id_usuario2, transaction) => {

    // Ordenar los identificadores
    const usuario1 = Math.min(id_usuario1, id_usuario2);
    const usuario2 = Math.max(id_usuario1, id_usuario2);

    // Comprobar si existe un match activo
    const matchActivo = await buscarMatchActivo(usuario1, usuario2, transaction);

    if (matchActivo) {
        return matchActivo;
    }

    // Comprobar si existe un match anterior
    const matchDesactivado = await buscarMatchDesactivado(usuario1, usuario2, transaction);

    if (matchDesactivado) {
        return await actualizarMatch(matchDesactivado, { estado: "Activo" }, transaction);
    }

    // Crear un match si nunca ha existido
    return await crearMatch({
        id_usuario1: usuario1,
        id_usuario2: usuario2,
        fecha_match: new Date(),
        estado: "Activo"
    }, transaction);
};

module.exports = {
    obtenerMatchesActivos,
    buscarMatchActivo,
    buscarMatchDesactivado,
    crearMatch,
    ejecutarTransaccion,
    buscarMatchParaActualizar,
    actualizarMatch,
    buscarMatchPorId,
    obtenerOCrearMatch
};