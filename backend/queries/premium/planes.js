const { Plan, Suscripcion } = require("../../models");
const { Op } = require("sequelize");

// Buscar la suscripción vigente del usuario
const buscarSuscripcionVigente = async (
    id_usuario,
    transaction
) => {

    const ahora = new Date();

    return await Suscripcion.findOne({
        where: {
            id_usuario,
            estado: "activa",
            inicio: {
                [Op.lte]: ahora
            },
            fin: {
                [Op.gt]: ahora
            }
        },
        include: [{
            model: Plan,
            as: "plan",
            required: true,
            where: {
                activo: true
            }
        }],
        order: [
            ["inicio", "DESC"],
            ["id_suscripcion", "DESC"]
        ],
        transaction
    });
};

// Buscar el plan gratuito
const buscarPlanGratuito = async (transaction) => {

    return await Plan.findOne({
        where: {
            nombre: "Gratis",
            activo: true
        },
        transaction
    });
};

// Obtener el plan vigente del usuario
const obtenerPlanUsuario = async (
    id_usuario,
    transaction
) => {

    const suscripcion = await buscarSuscripcionVigente(
        id_usuario,
        transaction
    );

    if (suscripcion) {
        return {
            plan: suscripcion.plan,
            id_suscripcion: suscripcion.id_suscripcion,
            origen: "suscripcion",
            fin: suscripcion.fin
        };
    }

    const plan = await buscarPlanGratuito(transaction);

    if (!plan) {
        return null;
    }

    return {
        plan,
        id_suscripcion: null,
        origen: "gratuito",
        fin: null
    };
};

module.exports = {

    // Suscripciones
    buscarSuscripcionVigente,

    // Planes
    buscarPlanGratuito,
    obtenerPlanUsuario
};