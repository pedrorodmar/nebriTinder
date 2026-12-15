
const { Plan } = require("../../models");

// Obtener los planes disponibles
const obtenerPlanesDisponibles = () => {
    return Plan.findAll({
        where: { activo: true },
        order: [
            ["precio_mensual", "ASC"],
            ["id_plan", "ASC"]
        ]
    });
};

// Buscar un plan disponible por ID
const obtenerPlanDisponiblePorId = (id_plan) => {
    return Plan.findOne({
        where: {
            id_plan,
            activo: true
        }
    });
};

module.exports = {
    obtenerPlanesDisponibles,
    obtenerPlanDisponiblePorId
};
