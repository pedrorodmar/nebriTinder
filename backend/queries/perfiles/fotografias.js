const { Fotografia } = require("../../models");
const { Op } = require("sequelize");

// Obtener las fotografías de un perfil
const obtenerFotografiasPerfil = async (id_perfil, esPropietario) => {

    const condiciones = { id_perfil };

    // Mostrar únicamente fotografías aprobadas a otros usuarios
    if (!esPropietario) {
        condiciones.estado_moderacion = "aprobada";
    }

    return await Fotografia.findAll({
        where: condiciones,
        order: [
            ["es_principal", "DESC"],
            ["fecha_subida", "DESC"]
        ]
    });
};

// Buscar una fotografía por su identificador
const buscarFotografiaPorId = async (id_foto, transaction) => {
    return await Fotografia.findByPk(id_foto, {
        transaction
    });
};

// Contar las fotografías asociadas a un perfil
const contarFotografiasPerfil = async (id_perfil, transaction) => {

    return await Fotografia.count({
        where: { id_perfil },
        transaction
    });
};

// Registrar una fotografía en MySQL
const crearFotografia = async (datos, transaction) => {

    return await Fotografia.create(datos, {
        transaction
    });
};

// Obtener la fotografía principal de un perfil
const buscarFotografiaPrincipal = async (id_perfil, transaction) => {

    return await Fotografia.findOne({
        where: {
            id_perfil,
            es_principal: true
        },
        transaction,
        lock: transaction ? transaction.LOCK.UPDATE : undefined
    });
};

// Desmarcar la fotografía principal de un perfil
const desmarcarFotografiaPrincipal = async (id_perfil, transaction) => {

    return await Fotografia.update(
        {
            es_principal: false
        },
        {
            where: {
                id_perfil,
                es_principal: true
            },
            transaction
        }
    );
};

// Establecer una fotografía como principal
const establecerFotografiaPrincipal = async (fotografia, transaction) => {

    return await fotografia.update({
        es_principal: true
    }, {
        transaction
    });
};

// Buscar una fotografía aprobada para sustituir a la principal
const buscarFotografiaSustituta = async (id_perfil, transaction) => {

    return await Fotografia.findOne({
        where: {
            id_perfil,
            estado_moderacion: "aprobada",
            public_id: {
                [Op.ne]: null,
                [Op.notIn]: [""]
            }
        },
        order: [
            ["fecha_subida", "ASC"],
            ["id_foto", "ASC"]
        ],
        transaction,
        lock: transaction.LOCK.UPDATE
    });
};

// Eliminar una fotografía de MySQL
const eliminarFotografia = async (fotografia, transaction) => {

    return await fotografia.destroy({
        transaction
    });
};

// Obtener las fotografías principales de varios perfiles
const obtenerFotografiasPrincipales = async (idsPerfiles) => {

    if (idsPerfiles.length === 0) {
        return [];
    }

    return await Fotografia.findAll({
        attributes: [
            "id_foto",
            "id_perfil"
        ],
        where: {
            id_perfil: {
                [Op.in]: idsPerfiles
            },
            es_principal: true,
            estado_moderacion: "aprobada",
            public_id: {
                [Op.ne]: null,
                [Op.notIn]: [""]
            }
        }
    });
};

module.exports = {
    obtenerFotografiasPerfil,
    buscarFotografiaPorId,
    contarFotografiasPerfil,
    crearFotografia,
    buscarFotografiaPrincipal,
    desmarcarFotografiaPrincipal,
    establecerFotografiaPrincipal,
    buscarFotografiaSustituta,
    eliminarFotografia,
    obtenerFotografiasPrincipales
};