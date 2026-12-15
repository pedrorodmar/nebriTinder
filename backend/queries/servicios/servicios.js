
const { Servicio } = require("../../models");

// Obtener todos los servicios activos
const obtenerServiciosDeBD = async () => {
    return await Servicio.findAll({
        where: {
            activo: true
        },
        order: [["id_servicio", "ASC"]]
    });
};


const buscarServicioPorIdDeBD = async (id_servicio) => {
    return await Servicio.findOne({
        where: {
            id_servicio,
            activo: true
        }
    });
};


module.exports = {
    obtenerServiciosDeBD,
    buscarServicioPorIdDeBD
};
