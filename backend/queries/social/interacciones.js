const { Usuario, Interaccion, Bloqueo } = require("../../models");
const { Op } = require("sequelize");

// Buscar un usuario por su ID
const buscarUsuario = async (id_usuario) => {
    return await Usuario.findByPk(id_usuario);
};

// Buscar bloqueos entre dos usuarios
const buscarBloqueo = async (id_emisor, id_receptor, transaction) => {
    return await Bloqueo.findOne({
        where: {
            [Op.or]: [
                {
                    id_bloqueador: id_emisor,
                    id_bloqueado: id_receptor
                },
                {
                    id_bloqueador: id_receptor,
                    id_bloqueado: id_emisor
                }
            ]
        },
        transaction
    });
};

// Buscar una interacción entre dos usuarios
const buscarInteraccion = async (id_emisor, id_receptor, transaction) => {

    return await Interaccion.findOne({
        where: {
            id_emisor,
            id_receptor
        },
        transaction,
        lock: transaction ? true : undefined
    });
};

// Crear una nueva interacción
const crearInteraccion = async (datos, transaction) => {

    return await Interaccion.create(datos, {
        transaction
    });
};

// Actualizar una interacción existente
const actualizarInteraccion = async (interaccion, datos, transaction) => {

    return await interaccion.update(datos, {
        transaction
    });
};

// Comprobar si existe un like recíproco
const buscarLikeReciproco = async (id_emisor, id_receptor) => {
    return await Interaccion.findOne({
        where: {
            id_emisor: id_receptor,
            id_receptor: id_emisor,
            tipo: "LIKE"
        }
    });
};

// Obtener todos los bloqueos relacionados con un usuario
const obtenerBloqueos = async (id_usuario) => {
    return await Bloqueo.findAll({
        where: {
            [Op.or]: [
                { id_bloqueador: id_usuario },
                { id_bloqueado: id_usuario }
            ]
        }
    });
};

module.exports = {
    buscarUsuario,
    buscarBloqueo,
    buscarInteraccion,
    crearInteraccion,
    actualizarInteraccion,
    buscarLikeReciproco,
    obtenerBloqueos
};