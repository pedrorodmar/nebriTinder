const {
    Usuario,
    SesionACiegas,
    PresenciaMapa,
    sequelize
} = require("../../models");

const { Op } = require("sequelize");

// Ejecutar una transacción administrativa
const ejecutarTransaccionAdmin = async (operaciones) => {
    return await sequelize.transaction(operaciones);
};

// Buscar y bloquear temporalmente un usuario
const buscarUsuarioAdmin = async (id_usuario, transaction) => {

    return await Usuario.findByPk(id_usuario, {
        attributes: [
            "id_usuario",
            "email",
            "rol",
            "estado_cuenta",
            "email_verificado"
        ],
        transaction,
        lock: true
    });
};

// Actualizar el estado de una cuenta
const actualizarEstadoCuenta = async (
    usuario,
    estado_cuenta,
    transaction
) => {

    return await usuario.update({
        estado_cuenta
    }, {
        transaction
    });
};

// Cancelar las conexiones a ciegas activas
const cancelarSesionesUsuario = async (
    id_usuario,
    transaction
) => {

    return await SesionACiegas.update({
        estado: "Cancelado",
        fecha_fin: new Date()
    }, {
        where: {
            estado: "En proceso",
            [Op.or]: [
                { id_usuario1: id_usuario },
                { id_usuario2: id_usuario }
            ]
        },
        transaction
    });
};

// Retirar al usuario del minimapa
const retirarPresenciaMapa = async (
    id_usuario,
    transaction
) => {

    return await PresenciaMapa.destroy({
        where: {
            id_usuario
        },
        transaction
    });
};



module.exports = {
    ejecutarTransaccionAdmin,
    buscarUsuarioAdmin,
    actualizarEstadoCuenta,
    cancelarSesionesUsuario,
    retirarPresenciaMapa
};