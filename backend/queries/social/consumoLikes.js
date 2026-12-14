//agregamos en social el consumo de likes para gestionar las consultas relacionadas con el
//contador diario de likes,
//bloqueamos temporalmente los registros de usuarios durante la transacción para impedir que
//varias peticiones simultáneas de likes puedan superar el límite que tengan según el plan
//y agregamos a su index.js la exportación como: ...require("./consumoLikes")

const { ConsumoLikeDiario, Usuario } = require("../../models");

// Bloquear temporalmente las cuentas durante la operación
const bloquearUsuariosLike = async (
    id_emisor,
    id_receptor,
    transaction
) => {

    const ids = [id_emisor, id_receptor]
        .sort((a, b) => a - b);

    const usuarios = [];

    for (const id_usuario of ids) {

        const usuario = await Usuario.findByPk(id_usuario, {
            attributes: ["id_usuario", "estado_cuenta", "rol"],
            transaction,
            lock: true
        });

        if (usuario) {
            usuarios.push(usuario);
        }
    }

    return usuarios;
};

// Consultar el consumo diario de likes
const buscarConsumoLikes = async (
    id_usuario,
    fecha,
    transaction
) => {

    return await ConsumoLikeDiario.findOne({
        where: {
            id_usuario,
            fecha
        },
        transaction,
        lock: transaction ? true : undefined
    });
};

// Registrar un nuevo like consumido
const registrarConsumoLike = async (
    id_usuario,
    fecha,
    consumo,
    transaction
) => {

    if (!consumo) {

        return await ConsumoLikeDiario.create({
            id_usuario,
            fecha,
            likes_usados: 1
        }, {
            transaction
        });
    }

    return await consumo.update({
        likes_usados: consumo.likes_usados + 1
    }, {
        transaction
    });
};

module.exports = {

    // Bloqueo de usuarios
    bloquearUsuariosLike,

    // Consumo diario
    buscarConsumoLikes,
    registrarConsumoLike
};