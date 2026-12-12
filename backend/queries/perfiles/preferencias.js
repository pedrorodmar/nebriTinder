const { Preferencia } = require("../../models");

// Buscar las preferencias de un usuario
const buscarPreferenciasPorUsuario = async (id_usuario) => {
    return await Preferencia.findOne({
        where: { id_usuario }
    });
};

// Crear las preferencias
const crearPreferencias = async (datos) => {
    return await Preferencia.create(datos);
};

// Actualizar las preferencias
const actualizarPreferencias = async (preferencias, datos) => {
    return await preferencias.update(datos);
};

// Eliminar las preferencias
const eliminarPreferencias = async (preferencias) => {
    return await preferencias.destroy();
};

module.exports = {
    buscarPreferenciasPorUsuario,
    crearPreferencias,
    actualizarPreferencias,
    eliminarPreferencias
};