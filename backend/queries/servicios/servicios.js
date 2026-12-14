const {Servicio}= require("../../models")

const obtenerServiviosDeBD= async () =>{
    return await Servicio.findAll({
        where: {
            activo: true
        },
        order: [["id_servicio, ASC"]]
    })
};

const buscarServivioPorIdDeBD= async () => {
    return await Servicio.findAll({
        where: {
            id_servicio,
            activo: true
        }
    })
}