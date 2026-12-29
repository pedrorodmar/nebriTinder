const { ConfiguracionPrivacidad, Usuario } = require("../../models");

// Obtener la configuración de privacidad
const buscarConfiguracionPrivacidad = async (id_usuario, transaction) => {
    return await ConfiguracionPrivacidad.findOne({
        where: { id_usuario },
        transaction
    });
};

// Crear la configuración de privacidad
const crearConfiguracionPrivacidad = async (datos, transaction) => {
    return await ConfiguracionPrivacidad.create(datos, { transaction });
};

// Actualizar la configuración de privacidad
const actualizarConfiguracionPrivacidad = async (configuracion, datos, transaction) => {
    return await configuracion.update(datos, { transaction });
};

// Buscar y bloquear temporalmente al usuario
const buscarUsuarioPrivacidad = async (id_usuario, transaction) => {
    return await Usuario.findByPk(id_usuario, {
        attributes: ["id_usuario", "estado_cuenta", "rol"],
        transaction,
        lock: transaction ? true : undefined
    });
};

module.exports = {
    buscarConfiguracionPrivacidad,
    crearConfiguracionPrivacidad,
    actualizarConfiguracionPrivacidad,
    buscarUsuarioPrivacidad
};