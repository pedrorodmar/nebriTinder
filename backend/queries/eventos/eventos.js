
const { Evento } = require("../../models");

// Obtener todos los eventos
const obtenerEventos = async () => {
    return await Evento.findAll();
};

// Buscar un evento por su identificador
const buscarEventoPorId = async (idEvento) => {
    return await Evento.findByPk(idEvento);
};

// Crear un evento nuevo
const crearEventoEnBD = async (datos) => {
    return await Evento.create(datos);
};

module.exports = {
    obtenerEventos,
    buscarEventoPorId,
    crearEventoEnBD
};
