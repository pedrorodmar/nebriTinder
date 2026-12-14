const { VerificacionCuenta } = require("../../models");

// Buscar una solicitud de verificación
const buscarVerificacionAdmin = async (id_verificacion, transaction) => {

    return await VerificacionCuenta.findByPk(id_verificacion, {
        transaction,
        lock: true
    });
};

// Actualizar una solicitud de verificación
const actualizarVerificacionAdmin = async (
    verificacion,
    datos,
    transaction
) => {

    return await verificacion.update(datos, {
        transaction
    });
};

module.exports = {
    buscarVerificacionAdmin,
    actualizarVerificacionAdmin
};