
const { CanjeToken } = require("../../models");

// Buscar si un token ya ha sido canjeado
const buscarCanjePorToken = async (id_token, transaccion) => {
    return await CanjeToken.findOne({
        where: {
            id_token: id_token
        },
        transaction: transaccion
    });
};

// Registrar un nuevo canje
const crearCanjeToken = async (datos, transaccion) => {
    return await CanjeToken.create(datos, {
        transaction: transaccion
    });
};

module.exports = {
    buscarCanjePorToken,
    crearCanjeToken
};
