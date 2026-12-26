const { Bloqueo, Perfil, Interaccion, MatchUsuario, SesionACiegas } = require("../../models");

const { Op } = require("sequelize");

// Cortar las relaciones entre dos usuarios
const cortarRelacionPorBloqueo = async (id_usuario1, id_usuario2, transaction) => {

    // Identificar la pareja en ambas direcciones
    const pareja = {
        [Op.or]: [
            { id_usuario1, id_usuario2 },
            {
                id_usuario1: id_usuario2,
                id_usuario2: id_usuario1
            }
        ]
    };

    // Desactivar los matches existentes
    await MatchUsuario.update(
        { estado: "Desactivado" },
        {
            where: {
                ...pareja,
                estado: "Activo"
            },
            transaction
        }
    );

    // Eliminar las interacciones anteriores
    await Interaccion.destroy({
        where: {
            [Op.or]: [
                {
                    id_emisor: id_usuario1,
                    id_receptor: id_usuario2
                },
                {
                    id_emisor: id_usuario2,
                    id_receptor: id_usuario1
                }
            ]
        },
        transaction
    });

    // Cancelar las citas a ciegas activas
    await SesionACiegas.update(
        {
            estado: "Cancelado",
            fecha_fin: new Date(),
            aceptar_revelar1: false,
            aceptar_revelar2: false
        },
        {
            where: {
                ...pareja,
                estado: "En proceso"
            },
            transaction
        }
    );
};

// Obtener los usuarios bloqueados por el usuario autenticado
const obtenerBloqueosPropios = async (id_usuario) => {

    const bloqueos = await Bloqueo.findAll({
        where: {
            id_bloqueador: id_usuario
        },
        order: [["fecha_bloqueo", "DESC"]]
    });

    // Si no existen bloqueos, devolver un array vacío
    if (bloqueos.length === 0) {
        return [];
    }

    // Obtener los identificadores de los usuarios bloqueados
    const ids = bloqueos.map(bloqueo => bloqueo.id_bloqueado);

    // Buscar los perfiles mediante una única consulta
    const perfiles = await Perfil.findAll({
        where: {
            id_usuario: {
                [Op.in]: ids
            }
        },
        attributes: ["id_usuario", "nombre"]
    });

    // Asociar cada identificador con el nombre del usuario
    const nombres = new Map(
        perfiles.map(perfil => [
            Number(perfil.id_usuario),
            perfil.nombre
        ])
    );

    // Preparar los datos que recibirá el frontend
    return bloqueos.map(bloqueo => ({
        id_bloqueo: bloqueo.id_bloqueo,
        id_bloqueado: bloqueo.id_bloqueado,
        nombre: nombres.get(Number(bloqueo.id_bloqueado)) ?? null,
        fecha_bloqueo: bloqueo.fecha_bloqueo
    }));
};

module.exports = {
    cortarRelacionPorBloqueo,
    obtenerBloqueosPropios
};