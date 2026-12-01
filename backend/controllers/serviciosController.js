
const servicios = require("../data/servicios");

// Obtener todos los servicios
const obtenerServicios = (req, res) => {
    res.json(servicios);
};

// Obtener un servicio por ID
const obtenerServicioPorId = (req, res) => {

    const id = Number(req.params.id);

    const servicio = servicios.find(
        s => s.id_servicio === id
    );

    if (!servicio) {
        return res.status(404).json({
            mensaje: "Servicio no encontrado"
        });
    }

    res.json(servicio);
};

module.exports = {
    obtenerServicios,
    obtenerServicioPorId
};
