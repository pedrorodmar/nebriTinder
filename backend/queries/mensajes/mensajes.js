const { Mensaje, sequelize } = require("../../models");
const { QueryTypes } = require("sequelize");

// Crear un nuevo mensaje
const crearMensaje = async (datos, transaction) => {
    return await Mensaje.create(datos, { transaction });
};

// Obtener todos los mensajes de un match
const obtenerMensajes = async (id_match) => {
    return await Mensaje.findAll({
        where: { id_match },
        order: [
            ["fecha_envio", "ASC"],
            ["id_mensaje", "ASC"]
        ]
    });
};

// Buscar un mensaje por su ID
const buscarMensaje = async (id_mensaje, transaction) => {
    return await Mensaje.findByPk(id_mensaje, {
        transaction,
        lock: transaction ? true : undefined
    });
};

// Actualizar un mensaje existente
const actualizarMensaje = async (mensaje, datos, transaction) => {
    return await mensaje.update(datos, { transaction });
};

// Obtener el último mensaje y los mensajes sin leer de varios matches
const obtenerResumenConversaciones = async (idsMatches, id_usuario) => {

    if (idsMatches.length === 0) {
        return [];
    }

    return await sequelize.query(`
        SELECT
            m.id_match,
            ultimo.id_mensaje,
            ultimo.contenido,
            ultimo.id_emisor,
            ultimo.fecha_envio,

            (
                SELECT COUNT(*)
                FROM mensaje pendiente
                WHERE pendiente.id_match = m.id_match
                AND pendiente.id_emisor <> :id_usuario
                AND pendiente.fecha_lectura IS NULL
            ) AS mensajes_sin_leer

        FROM match_usuario m

        LEFT JOIN mensaje ultimo
            ON ultimo.id_mensaje = (
                SELECT msg.id_mensaje
                FROM mensaje msg
                WHERE msg.id_match = m.id_match
                ORDER BY msg.fecha_envio DESC, msg.id_mensaje DESC
                LIMIT 1
            )

        WHERE m.id_match IN (:idsMatches)
        AND m.estado = 'Activo'
        AND (
            m.id_usuario1 = :id_usuario
            OR m.id_usuario2 = :id_usuario
        )
    `, {
        replacements: {
            idsMatches,
            id_usuario
        },
        type: QueryTypes.SELECT
    });
};

// Marcar los mensajes recibidos de una conversación como leídos
const marcarConversacionLeida = async (id_match, id_emisor, transaction) => {

    const [actualizados] = await Mensaje.update(
        {
            fecha_lectura: new Date()
        },
        {
            where: {
                id_match,
                id_emisor,
                fecha_lectura: null
            },
            transaction
        }
    );

    return actualizados;
};

module.exports = {
    crearMensaje,
    obtenerMensajes,
    buscarMensaje,
    actualizarMensaje,
    obtenerResumenConversaciones,
    marcarConversacionLeida
};