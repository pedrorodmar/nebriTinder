const { Perfil } = require("../../models");

// Obtener todos los perfiles
const obtenerPerfiles = async () => {
    return await Perfil.findAll();
};

// Buscar un perfil por su clave primaria
const buscarPerfilPorId = async (id) => {
    return await Perfil.findByPk(id);
};

// Buscar un perfil mediante el ID del usuario
const buscarPerfilPorUsuario = async (id_usuario) => {
    return await Perfil.findOne({
        where: { id_usuario }
    });
};

// Crear un nuevo perfil
const crearPerfil = async (datos) => {
    return await Perfil.create(datos);
};

// Actualizar un perfil existente
const actualizarPerfil = async (perfil, datos) => {
    return await perfil.update(datos);
};

// Eliminar un perfil existente
const eliminarPerfil = async (perfil) => {
    return await perfil.destroy();
};

// Bloquear temporalmente el perfil del usuario
const bloquearPerfilUsuario = async (id_usuario, transaction) => {

    return await Perfil.findOne({
        where: { id_usuario },
        transaction,
        lock: transaction.LOCK.UPDATE
    });
};

module.exports = {
    obtenerPerfiles,
    buscarPerfilPorId,
    buscarPerfilPorUsuario,
    crearPerfil,
    actualizarPerfil,
    eliminarPerfil,
    bloquearPerfilUsuario
};
