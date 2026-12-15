
const { Suscripcion, Plan } = require("../../models");

// Obtener el historial comercial del usuario
const obtenerHistorialSuscripciones = async (id_usuario) => {
    return await Suscripcion.findAll({
        where: {
            id_usuario
        },
        include: [
            {
                model: Plan,
                as: "plan",
                attributes: [
                    "id_plan",
                    "nombre",
                    "precio_mensual"
                ]
            }
        ],
        order: [
            ["inicio", "DESC"],
            ["id_suscripcion", "DESC"]
        ]
    });
};

module.exports = {
    obtenerHistorialSuscripciones
};
