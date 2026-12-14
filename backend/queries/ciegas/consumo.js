const { SesionACiegas } = require("../../models");

// Contar las sesiones consumidas del plan durante el mes
const contarSesionesPlan = async (id_usuario, mes, transaction) => {

    return await SesionACiegas.count({
        where: {
            id_usuario1: id_usuario,
            mes_consumo_plan: mes,
            id_activacion_consumida: null
        },
        transaction
    });
};

module.exports = {

    // Consumo mensual
    contarSesionesPlan
};