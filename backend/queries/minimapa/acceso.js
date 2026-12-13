const {
    Plan,
    Suscripcion,
    Servicio,
    CompraServicio,
    ActivacionServicio
} = require("../../models");

const { Op } = require("sequelize");

// Buscar una suscripción vigente que incluya el minimapa
const buscarSuscripcionMapa = async (id_usuario, transaction) => {

    const planes = await Plan.findAll({
        attributes: ["id_plan"],
        where: {
            minimapa_incluido: true,
            activo: true
        },
        transaction
    });

    const idsPlanes = planes.map(plan => plan.id_plan);

    if (idsPlanes.length === 0) {
        return null;
    }

    const ahora = new Date();

    return await Suscripcion.findOne({
        where: {
            id_usuario,
            id_plan: {
                [Op.in]: idsPlanes
            },
            estado: "activa",
            inicio: {
                [Op.lte]: ahora
            },
            fin: {
                [Op.gt]: ahora
            }
        },
        order: [["fin", "DESC"]],
        transaction
    });
};

// Buscar una activación vigente del minimapa
const buscarActivacionMapa = async (id_usuario, transaction) => {

    const servicio = await Servicio.findOne({
        where: {
            codigo: "MAPA_24H",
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

    const idsCompras = compras.map(compra => compra.id_compra);

    if (idsCompras.length === 0) {
        return null;
    }

    const ahora = new Date();

    return await ActivacionServicio.findOne({
        where: {
            id_usuario,
            id_servicio: servicio.id_servicio,
            id_compra: {
                [Op.in]: idsCompras
            },
            id_suscripcion: null,
            estado: "activa",
            inicio: {
                [Op.lte]: ahora
            },
            fin: {
                [Op.gt]: ahora
            }
        },
        order: [["fin", "DESC"]],
        transaction
    });
};

module.exports = {

    // Acceso al servicio
    buscarSuscripcionMapa,
    buscarActivacionMapa
};