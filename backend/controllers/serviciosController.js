
const {
    obtenerServiciosDeBD,
    buscarServicioPorIdDeBD
} = require("../queries/servicios");


const obtenerServicios = async (req, res) => {
    try {
        const servicios = await obtenerServiciosDeBD();

        return res.status(200).json(servicios);

    } catch (error) {
        console.error("Error al obtener servicios:", error);

        return res.status(500).json({
            mensaje: "Error al obtener servicios"
        });
    }
};


const obtenerServicioPorId = async (req, res) => {
    try {
        const id_servicio = Number(req.params.id);

        if (
            !Number.isSafeInteger(id_servicio) ||
            id_servicio <= 0
        ) {
            return res.status(400).json({
                mensaje: "ID de servicio no valido"
            });
        }

        const servicio = await buscarServicioPorIdDeBD(
            id_servicio
        );

        if (!servicio) {
            return res.status(404).json({
                mensaje: "Servicio no encontrado"
            });
        }

        return res.status(200).json(servicio);

    } catch (error) {
        console.error("Error al buscar servicio:", error);

        return res.status(500).json({
            mensaje: "Error al buscar servicio"
        });
    }
};

module.exports = {
    obtenerServicios,
    obtenerServicioPorId
};
