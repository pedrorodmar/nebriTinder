const { Mensaje } = require("../../models");

// Crear un nuevo mensaje
const crearMensaje = async (datos, transaction) => {
    return await Mensaje.create(datos, { transaction });
};

// Obtener todos los mensajes de un match
const obtenerMensajes = async (id_match) => {
    return await Mensaje.findAll({
        where: { id_match },
        order: [
            ["fecha_envio", "ASC"],
            ["id_mensaje", "ASC"]
        ]
    });
};

// Buscar un mensaje por su ID
const buscarMensaje = async (id_mensaje, transaction) => {
    return await Mensaje.findByPk(id_mensaje, {
        transaction,
        lock: transaction ? true : undefined
    });
};

// Actualizar un mensaje existente
const actualizarMensaje = async (mensaje, datos, transaction) => {
    return await mensaje.update(datos, { transaction });
};

module.exports = {
    crearMensaje,
    obtenerMensajes,
    buscarMensaje,
    actualizarMensaje
};