const { PresenciaMapa, ZonaMapa, Perfil, Bloqueo } = require("../../models");

const { Op } = require("sequelize");

// Consultar todas las zonas disponibles
const obtenerZonasMapa = async () => {

    return await ZonaMapa.findAll({
        order: [["nombre_zona", "ASC"]]
    });
};

// Buscar una zona por su identificador
const buscarZonaMapa = async (id_zona, transaction) => {

    return await ZonaMapa.findByPk(id_zona, {
        transaction
    });
};

// Buscar la presencia de un usuario
const buscarPresenciaMapa = async (id_usuario, transaction) => {

    return await PresenciaMapa.findOne({
        where: {
            id_usuario
        },
        transaction
    });
};

// Crear la presencia de un usuario
const crearPresenciaMapa = async (datos, transaction) => {

    return await PresenciaMapa.create(datos, {
        transaction
    });
};

// Actualizar la presencia de un usuario
const actualizarPresenciaMapa = async (
    presencia,
    datos,
    transaction
) => {

    return await presencia.update(datos, {
        transaction
    });
};

// Eliminar la presencia de un usuario
const eliminarPresenciaMapa = async (id_usuario, transaction) => {

    return await PresenciaMapa.destroy({
        where: {
            id_usuario
        },
        transaction
    });
};

// Obtener otras presencias vigentes de la misma zona
const obtenerPresenciasZona = async (id_zona, id_usuario) => {

    return await PresenciaMapa.findAll({
        attributes: ["id_usuario"],
        where: {
            id_zona,
            id_usuario: {
                [Op.ne]: id_usuario
            },
            fecha_expiracion: {
                [Op.gt]: new Date()
            }
        },
        order: [["id_usuario", "ASC"]]
    });
};

// Obtener un perfil para mostrarlo en el minimapa
const buscarPerfilMapa = async (id_usuario, transaction) => {

    return await Perfil.findOne({
        attributes: [
            "id_perfil",
            "id_usuario",
            "nombre",
            "genero",
            "descripcion"
        ],
        where: {
            id_usuario
        },
        transaction
    });
};

// Comprobar bloqueos en ambas direcciones
const buscarBloqueoMapa = async (id_usuario1, id_usuario2) => {

    return await Bloqueo.findOne({
        where: {
            [Op.or]: [
                {
                    id_bloqueador: id_usuario1,
                    id_bloqueado: id_usuario2
                },
                {
                    id_bloqueador: id_usuario2,
                    id_bloqueado: id_usuario1
                }
            ]
        }
    });
};

module.exports = {

    // Zonas
    obtenerZonasMapa,
    buscarZonaMapa,

    // Presencia
    buscarPresenciaMapa,
    crearPresenciaMapa,
    actualizarPresenciaMapa,
    eliminarPresenciaMapa,
    obtenerPresenciasZona,

    // Perfiles y seguridad
    buscarPerfilMapa,
    buscarBloqueoMapa
};