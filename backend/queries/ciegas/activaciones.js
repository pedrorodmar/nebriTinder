const {
    ActivacionServicio,
    CompraServicio,
    Servicio
} = require("../../models");

const { Op, col } = require("sequelize");

// Buscar una activación con créditos disponibles
const buscarActivacionDisponible = async (id_usuario, transaction) => {

    const servicio = await Servicio.findOne({
        where: {
            codigo: "CIEGAS_EXTRA",
            activo: true
        },
        transaction
    });

    if (!servicio) {
        return null;
    }

    const compras = await CompraServicio.findAll({
        attributes: ["id_compra"],
        where: {
            id_usuario,
            id_servicio: servicio.id_servicio,
            estado: "confirmada"
        },
        transaction
    });

    if (compras.length === 0) {
        return null;
    }

    return await ActivacionServicio.findOne({
        where: {
            id_usuario,
            id_servicio: servicio.id_servicio,
            id_compra: {
                [Op.in]: compras.map(compra => compra.id_compra)
            },
            estado: "activa",
            inicio: {
                [Op.lte]: new Date()
            },
            fin: {
                [Op.gt]: new Date()
            },
            creditos_usados: {
                [Op.lt]: col("creditos_total")
            }
        },
        order: [["fin", "ASC"]],
        transaction,
        lock: !!transaction
    });
};

// Actualizar una activación
const actualizarActivacion = async (activacion, datos, transaction) => {
    return await activacion.update(datos, {
        transaction
    });
};

module.exports = {
    buscarActivacionDisponible,
    actualizarActivacion
};