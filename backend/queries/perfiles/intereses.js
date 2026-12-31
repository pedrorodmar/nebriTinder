const { Interes, PerfilInteres } = require("../../models");

// Obtener el catálogo de intereses
const obtenerIntereses = async () => {
    return await Interes.findAll({
        order: [
            ["categoria", "ASC"],
            ["nombre", "ASC"]
        ]
    });
};

// Buscar un interés por su ID
const buscarInteresPorId = async (id_interes) => {
    return await Interes.findByPk(id_interes);
};

// Obtener los intereses asociados a un perfil
const obtenerInteresesPerfil = async (id_perfil) => {
    return await PerfilInteres.findAll({
        where: { id_perfil },
        include: [{
            model: Interes,
            as: "interes"
        }]
    });
};

// Comprobar si un perfil tiene un interés concreto
const buscarInteresPerfil = async (id_perfil, id_interes) => {
    return await PerfilInteres.findOne({
        where: {
            id_perfil,
            id_interes
        }
    });
};

// Asociar un interés a un perfil
const agregarInteres = async (datos) => {
    return await PerfilInteres.create(datos);
};

// Eliminar la asociación entre perfil e interés
const eliminarInteres = async (perfilInteres) => {
    return await perfilInteres.destroy();
};

module.exports = {
    obtenerIntereses,
    buscarInteresPorId,
    obtenerInteresesPerfil,
    buscarInteresPerfil,
    agregarInteres,
    eliminarInteres
};