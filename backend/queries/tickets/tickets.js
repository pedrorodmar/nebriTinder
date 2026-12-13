
const sequelize = require("../../config/database");
const { QueryTypes } = require("sequelize");

// Obtenemos todas las entradas digitales de un usuario
const obtenerTicketsPorUsuarioEnBD = async (idUsuario) => {
    return await sequelize.query(
        `SELECT
            p.id_participacion AS id_ticket,
            p.id_usuario,
            p.id_evento,
            e.nombre AS nombre_evento,
            e.inicio,
            e.fin,
            e.estado AS estado_evento,
            p.fecha_checkin,
            p.fecha_checkout
        FROM participacion_evento AS p
        INNER JOIN evento AS e
            ON e.id_evento = p.id_evento
        WHERE p.id_usuario = :idUsuario
        ORDER BY e.inicio DESC`,
        {
            replacements: { idUsuario },
            type: QueryTypes.SELECT
        }
    );
};

module.exports = {
    obtenerTicketsPorUsuarioEnBD
};
