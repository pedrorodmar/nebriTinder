const { Mensaje } = require("../../models");

// Crear un nuevo mensaje
const crearMensaje = async (datos) => {
    return await Mensaje.create(datos);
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
const buscarMensaje = async (id_mensaje) => {
    return await Mensaje.findByPk(id_mensaje);
};

// Actualizar un mensaje existente
const actualizarMensaje = async (mensaje, datos) => {
    return await mensaje.update(datos);
};

module.exports = {
    crearMensaje,
    obtenerMensajes,
    buscarMensaje,
    actualizarMensaje
};