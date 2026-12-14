//así importamos todas las tablas que vamos a usar de models para las queries

const { Servicio, CompraServicio, ActivacionServicio } = require("../../models");

const { Op } = require("sequelize");

// Buscar un servicio disponible por su código
const buscarServicioPorCodigo = async (codigo, transaction) => {

    return await Servicio.findOne({
        where: {
            codigo,
            activo: true
        },
        transaction
    });
};

// Obtener compras confirmadas de un servicio
const obtenerComprasConfirmadas = async (id_usuario, id_servicio, transaction) => {

    return await CompraServicio.findAll({
        attributes: ["id_compra"],
        where: {
            id_usuario,
            id_servicio,
            estado: "confirmada"
        },
        transaction
    });
};

// Obtener activaciones vigentes de un servicio comprado
const obtenerActivacionesVigentes = async (id_usuario, codigo, transaction) => {

    const servicio = await buscarServicioPorCodigo(
        codigo,
        transaction
    );

    if (!servicio) {
        return [];
    }

    const compras = await obtenerComprasConfirmadas(
        id_usuario,
        servicio.id_servicio,
        transaction
    );

    const idsCompras = compras.map(
        compra => compra.id_compra
    );

    if (idsCompras.length === 0) {
        return [];
    }

    const ahora = new Date();

    return await ActivacionServicio.findAll({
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
        order: [
            ["fin", "ASC"],
            ["id_activacion", "ASC"]
        ],
        transaction
    });
};

// Comprobar si existe acceso temporal a un servicio
const tieneServicioActivo = async (id_usuario, codigo, transaction) => {

    const activaciones = await obtenerActivacionesVigentes(
        id_usuario,
        codigo,
        transaction
    );

    return activaciones.length > 0;
};

// Obtener los créditos disponibles de un servicio
const obtenerCreditosDisponibles = async (id_usuario, codigo, transaction) => {

    const activaciones = await obtenerActivacionesVigentes(
        id_usuario,
        codigo,
        transaction
    );

    return activaciones.reduce(
        (total, activacion) => {

            const disponibles =
                activacion.creditos_total -
                activacion.creditos_usados;

            return total + Math.max(0, disponibles);
        },
        0
    );
};

module.exports = {

    // Servicios y compras
    buscarServicioPorCodigo,
    obtenerComprasConfirmadas,

    // Activaciones
    obtenerActivacionesVigentes,
    tieneServicioActivo,

    // Créditos
    obtenerCreditosDisponibles
};