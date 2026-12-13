
const { TokenPromocional } = require("../../models");

// Crear un nuevo token promocional
const crearTokenPromocional = async (datos) => {
    return await TokenPromocional.create(datos);
};

// Buscar un token por el hash de su codigo
const buscarTokenPorHash = async (codigoHash, transaccion) => {
    return await TokenPromocional.findOne({
        where: {
            codigo_hash: codigoHash
        },
        transaction: transaccion,
        lock: transaccion.LOCK.UPDATE
    });
};

// Actualizar el estado de un token
const actualizarTokenPromocional = async (token, datos, transaccion) => {
    return await token.update(datos, {
        transaction: transaccion
    });
};

module.exports = {
    crearTokenPromocional,
    buscarTokenPorHash,
    actualizarTokenPromocional
};
