const { Denuncia } = require("../../models");

// Buscar una denuncia y bloquearla temporalmente
const buscarDenunciaAdmin = async (
    id_denuncia,
    transaction
) => {

    return await Denuncia.findByPk(id_denuncia, {
        transaction,
        lock: true
    });
};

// Actualizar una denuncia
const actualizarDenunciaAdmin = async (
    denuncia,
    datos,
    transaction
) => {

    return await denuncia.update(datos, {
        transaction
    });
};

module.exports = {
    buscarDenunciaAdmin,
    actualizarDenunciaAdmin
};