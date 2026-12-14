const {
    ConfiguracionMapa,
    ConfiguracionPrivacidad,
    Usuario,
    sequelize
} = require("../../models");

// Ejecutar una transacción del minimapa
const ejecutarTransaccionMapa = async (operaciones) => {

    return await sequelize.transaction(operaciones);
};

// Buscar y bloquear temporalmente al usuario
const buscarUsuarioMapa = async (id_usuario, transaction) => {

    return await Usuario.findByPk(id_usuario, {
        attributes: ["id_usuario", "estado_cuenta", "rol"],
        transaction,
        lock: transaction ? true : undefined
    });
};

// Consultar la configuración del minimapa
const buscarConfiguracionMapa = async (id_usuario, transaction) => {

    return await ConfiguracionMapa.findOne({
        where: {
            id_usuario
        },
        transaction
    });
};

// Crear una configuración del minimapa
const crearConfiguracionMapa = async (datos, transaction) => {

    return await ConfiguracionMapa.create(datos, {
        transaction
    });
};

// Actualizar la configuración del minimapa
const actualizarConfiguracionMapa = async (
    configuracion,
    datos,
    transaction
) => {

    return await configuracion.update(datos, {
        transaction
    });
};

// Consultar la configuración general de privacidad
const buscarPrivacidadMapa = async (id_usuario, transaction) => {

    return await ConfiguracionPrivacidad.findOne({
        where: {
            id_usuario
        },
        transaction
    });
};

module.exports = {

    // Transacciones y usuarios
    ejecutarTransaccionMapa,
    buscarUsuarioMapa,

    // Configuración
    buscarConfiguracionMapa,
    crearConfiguracionMapa,
    actualizarConfiguracionMapa,

    // Privacidad
    buscarPrivacidadMapa
};