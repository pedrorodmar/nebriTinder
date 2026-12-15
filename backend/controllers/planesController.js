
const {
    obtenerPlanesDisponibles,
    obtenerPlanDisponiblePorId
} = require("../queries/planes");

// Listar planes activos
const listarPlanes = async (req, res) => {
    try {
        const planes = await obtenerPlanesDisponibles();

        return res.status(200).json(planes);

    } catch (error) {
        console.error("Error al listar planes:", error);

        return res.status(500).json({
            mensaje: "Error al consultar planes"
        });
    }
};

// Consultar plan por identificador
const obtenerPlan = async (req, res) => {
    const { id } = req.params;

    if (
        !/^[1-9]\d*$/.test(id) ||
        !Number.isSafeInteger(Number(id))
    ) {
        return res.status(400).json({
            mensaje: "ID de plan no valido"
        });
    }

    try {
        const plan = await obtenerPlanDisponiblePorId(
            Number(id)
        );

        if (!plan) {
            return res.status(404).json({
                mensaje: "Plan no encontrado"
            });
        }

        return res.status(200).json(plan);

    } catch (error) {
        console.error("Error al consultar plan:", error);

        return res.status(500).json({
            mensaje: "Error al consultar plan"
        });
    }
};

module.exports = {
    listarPlanes,
    obtenerPlan
};
