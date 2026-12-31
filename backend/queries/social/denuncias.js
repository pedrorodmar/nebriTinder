const { Denuncia } = require("../../models");
const { Op } = require("sequelize");

// Buscar una denuncia pendiente o en revisión por el mismo motivo
const buscarDenunciaActiva = async (
    id_denunciante,
    id_denunciado,
    motivo,
    transaction
) => {

    return await Denuncia.findOne({
        where: {
            id_denunciante,
            id_denunciado,
            motivo,
            estado: {
                [Op.in]: ["pendiente", "en_revision"]
            }
        },
        transaction,
        lock: true
    });
};

// Registrar una nueva denuncia
const crearDenuncia = async (datos, transaction) => {

    return await Denuncia.create(datos, {
        transaction
    });
};

module.exports = {
    buscarDenunciaActiva,
    crearDenuncia
};