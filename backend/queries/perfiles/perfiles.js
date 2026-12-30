const { Perfil, Usuario } = require("../../models");
const { Op } = require("sequelize");

// Obtener todos los perfiles
const obtenerPerfiles = async () => {
    return await Perfil.findAll();
};

// Buscar un perfil por su clave primaria
const buscarPerfilPorId = async (id) => {
    return await Perfil.findByPk(id);
};

// Buscar un perfil mediante el ID del usuario
const buscarPerfilPorUsuario = async (id_usuario, transaction) => {

    return await Perfil.findOne({
        where: { id_usuario },
        transaction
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

// Obtener los perfiles de varios usuarios activos
const obtenerPerfilesPorUsuarios = async (idsUsuarios) => {

    if (idsUsuarios.length === 0) {
        return [];
    }

    return await Perfil.findAll({
        attributes: [
            "id_perfil",
            "id_usuario",
            "nombre"
        ],
        where: {
            id_usuario: {
                [Op.in]: idsUsuarios
            }
        },
        include: [{
            model: Usuario,
            as: "usuario",
            attributes: [],
            required: true,
            where: {
                estado_cuenta: "activo",
                rol: "usuario"
            }
        }]
    });
};

module.exports = {
    obtenerPerfiles,
    buscarPerfilPorId,
    buscarPerfilPorUsuario,
    crearPerfil,
    actualizarPerfil,
    eliminarPerfil,
    bloquearPerfilUsuario,
    obtenerPerfilesPorUsuarios
};
