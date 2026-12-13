const {
    Plan,
    Servicio,
    Suscripcion,
    CompraServicio,
    ActivacionServicio
} = require("../../models");

const { Op } = require("sequelize");

// Crear un plan
const crearPlanAdmin = async (datos, transaction) => {
    return await Plan.create(datos, { transaction });
};

// Buscar un plan
const buscarPlanAdmin = async (id_plan, transaction) => {
    return await Plan.findByPk(id_plan, {
        transaction,
        lock: true
    });
};

// Crear un servicio
const crearServicioAdmin = async (datos, transaction) => {
    return await Servicio.create(datos, { transaction });
};

// Buscar un servicio
const buscarServicioAdmin = async (id_servicio, transaction) => {
    return await Servicio.findByPk(id_servicio, {
        transaction,
        lock: true
    });
};

// Buscar una suscripción
const buscarSuscripcionAdmin = async (id_suscripcion, transaction) => {
    return await Suscripcion.findByPk(id_suscripcion, {
        transaction,
        lock: true
    });
};

// Buscar una compra
const buscarCompraAdmin = async (id_compra, transaction) => {
    return await CompraServicio.findByPk(id_compra, {
        transaction,
        lock: true
    });
};

// Buscar una activación
const buscarActivacionAdmin = async (id_activacion, transaction) => {
    return await ActivacionServicio.findByPk(id_activacion, {
        transaction,
        lock: true
    });
};

// Buscar una activación asociada a una compra
const buscarActivacionPorCompraAdmin = async (id_compra, transaction) => {
    return await ActivacionServicio.findOne({
        where: {
            id_compra
        },
        transaction,
        lock: true
    });
};

// Crear una activación
const crearActivacionAdmin = async (datos, transaction) => {
    return await ActivacionServicio.create(datos, {
        transaction
    });
};

// Contar suscripciones vigentes o futuras de un plan
const contarSuscripcionesPlan = async (id_plan, transaction) => {
    return await Suscripcion.count({
        where: {
            id_plan,
            estado: {
                [Op.in]: ["activa", "pendiente"]
            },
            fin: {
                [Op.gt]: new Date()
            }
        },
        transaction
    });
};

// Contar activaciones vigentes de un servicio
const contarActivacionesServicio = async (id_servicio, transaction) => {
    return await ActivacionServicio.count({
        where: {
            id_servicio,
            estado: "activa",
            fin: {
                [Op.gt]: new Date()
            }
        },
        transaction
    });
};

// Cancelar activaciones asociadas a una suscripción
const cancelarActivacionesSuscripcion = async (
    id_suscripcion,
    transaction
) => {

    return await ActivacionServicio.update({
        estado: "cancelada"
    }, {
        where: {
            id_suscripcion,
            estado: "activa"
        },
        transaction
    });
};

module.exports = {
    crearPlanAdmin,
    buscarPlanAdmin,
    crearServicioAdmin,
    buscarServicioAdmin,
    buscarSuscripcionAdmin,
    buscarCompraAdmin,
    buscarActivacionAdmin,
    buscarActivacionPorCompraAdmin,
    crearActivacionAdmin,
    contarSuscripcionesPlan,
    contarActivacionesServicio,
    cancelarActivacionesSuscripcion
};