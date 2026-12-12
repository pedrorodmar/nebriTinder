const { Usuario, Interaccion, Perfil, ConfiguracionPrivacidad } = require("../../models");
const { Op } = require("sequelize");

// Obtener interacciones que impiden recomendar perfiles
const obtenerInteraccionesExcluidas = async (
    id_usuario,
    fechaLimite
) => {
    return await Interaccion.findAll({
        where: {
            id_emisor: id_usuario,
            [Op.or]: [
                {
                    tipo: {
                        [Op.in]: ["LIKE", "DISLIKE"]
                    }
                },
                {
                    tipo: "RETIRADO",
                    fecha_interaccion: {
                        [Op.gt]: fechaLimite
                    }
                }
            ]
        }
    });
};

// Obtener usuarios activos que no estén excluidos
const obtenerUsuariosActivos = async (usuariosExcluidos) => {
    return await Usuario.findAll({
        attributes: ["id_usuario"],
        where: {
            estado_cuenta: "activo",
            id_usuario: {
                [Op.notIn]: usuariosExcluidos
            }
        }
    });
};

// Obtener usuarios que permiten aparecer en descubrimiento
const obtenerConfiguracionesVisibles = async (idsActivos) => {
    return await ConfiguracionPrivacidad.findAll({
        attributes: ["id_usuario"],
        where: {
            id_usuario: {
                [Op.in]: idsActivos
            },
            mostrar_en_descubrimiento: true,
            solicita_modo_discreto: false
        }
    });
};

// Obtener los perfiles disponibles para recomendar
const obtenerPerfilesVisibles = async (idsVisibles) => {
    return await Perfil.findAll({
        attributes: [
            "id_perfil",
            "id_usuario",
            "nombre",
            "genero",
            "descripcion",
            "ciudad",
            "tipo_relacion",
            "fecha_nacimiento"
        ],
        where: {
            id_usuario: {
                [Op.in]: idsVisibles
            }
        },
        order: [["id_perfil", "ASC"]]
    });
};

module.exports = {
    obtenerInteraccionesExcluidas,
    obtenerUsuariosActivos,
    obtenerConfiguracionesVisibles,
    obtenerPerfilesVisibles
};