const QRCode = require("qrcode");

const {
    generarCodigoTicketQR,
    verificarCodigoTicketQR,
} = require("../utils/ticketQR");

const {
    buscarParticipacionPorId,
    registrarCheckinEnBD
} = require("../queries/eventos/participaciones");

const {
    buscarEventoPorId,
    buscarParticipacion,
} = require("../queries/eventos");

const {
    obtenerTicketsPorUsuarioEnBD
} = require("../queries/tickets");

const { validarHorarioEvento } = require("../utils/validarHorarioEvento");

//Consultamos mi entrada de un evento
const obtenerMiTicket = async (req, res) => {
    try {
        const id_evento = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        // Validar el ID del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "Identificador de evento no valido"
            });
        }

        //Comprobamos que el evento existe
        const evento = await buscarEventoPorId(id_evento);

        if (!evento) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        //Buscamos la participacion del usuario autenticado
        const participacion = await buscarParticipacion(
            id_usuario,
            id_evento
        );

        if (!participacion) {
            return res.status(404).json({
                mensaje: "No tienes una entrada para este evento"
            });
        }

        //Preparamos los datos de la entrada digital
        const ticket = {
            id_ticket: participacion.id_participacion,
            id_usuario: participacion.id_usuario,
            id_evento: evento.id_evento,
            nombre_evento: evento.nombre,
            inicio: evento.inicio,
            fin: evento.fin,
            estado_evento: evento.estado,
            fecha_checkin: participacion.fecha_checkin,
            fecha_checkout: participacion.fecha_checkout
        };

        return res.status(200).json({
            mensaje: "Entrada obtenida correctamente",
            ticket: ticket
        });

    } catch (error) {
        console.error("Error al consultar el ticket:", error);

        return res.status(500).json({
            mensaje: "Error al consultar la entrada"
        });
    }
};


const obtenerMisTickets = async (req, res) => {
    try {
        // Obtenemos el usuario de la sesion autenticada
        const id_usuario = req.usuario.id_usuario;

        // Consultamos sus entradas mediante nuestra query
        const tickets = await obtenerTicketsPorUsuarioEnBD(
            id_usuario
        );

        return res.status(200).json({
            mensaje: "Entradas obtenidas correctamente",
            total: tickets.length,
            tickets: tickets
        });

    } catch (error) {
        console.error("Error al consultar mis tickets:", error);

        return res.status(500).json({
            mensaje: "Error al consultar las entradas"
        });
    }
};


const obtenerMiTicketQR = async (req, res) => {
    try {
        const id_evento = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        // Validamos el identificador del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "Identificador de evento no valido"
            });
        }

        // Comprobamos que el evento existe
        const evento = await buscarEventoPorId(id_evento);

        if (!evento) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        // Comprobamos que el ticket pertenece al usuario
        const participacion = await buscarParticipacion(
            id_usuario,
            id_evento
        );

        if (!participacion) {
            return res.status(404).json({
                mensaje: "No tienes una entrada para este evento"
            });
        }

        // No generar un QR para una entrada ya utilizada
        if (participacion.fecha_checkin) {
            return res.status(409).json({
                mensaje: "Esta entrada ya ha sido utilizada"
            });
        }

        // Creamos un codigo firmado y temporal
        const codigoQR = generarCodigoTicketQR(participacion);

        // Convertimos el codigo en una imagen PNG
        const imagenQR = await QRCode.toBuffer(codigoQR, {
            type: "png",
            width: 320,
            margin: 2,
            errorCorrectionLevel: "M"
        });

        // Evitamos almacenar el QR temporal en cache
        res.set("Cache-Control", "no-store");
        res.type("png");

        return res.status(200).send(imagenQR);

    } catch (error) {
        console.error("Error al generar QR del ticket:", error);

        return res.status(500).json({
            mensaje: "Error al generar el QR del ticket"
        });
    }
};


const validarTicketQR = async (req, res) => {
    try {
        // Solo un administrador puede validar entradas
        if (req.usuario?.rol !== "administrador") {
            return res.status(403).json({
                mensaje: "No tienes permisos para validar entradas"
            });
        }

        const { codigo } = req.body || {};

        // Comprobamos que recibimos un codigo
        if (typeof codigo !== "string" || codigo.trim() === "") {
            return res.status(400).json({
                mensaje: "Codigo QR no valido"
            });
        }

        // Comprobamos la firma y la caducidad
        const datosQR = verificarCodigoTicketQR(codigo.trim());

        if (!datosQR) {
            return res.status(400).json({
                mensaje: "Codigo QR invalido o caducado"
            });
        }

        // Buscamos la participacion real en MySQL
        const participacion = await buscarParticipacionPorId(
            datosQR.id_participacion
        );

        if (
            !participacion ||
            Number(participacion.id_evento) !== datosQR.id_evento
        ) {
            return res.status(404).json({
                mensaje: "Entrada no encontrada"
            });
        }

        // Obtener el evento mediante nuestra query
        const evento = await buscarEventoPorId(datosQR.id_evento);

        if (!evento) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        // Comprobar que el evento permite registrar entradas
        const errorHorario = validarHorarioEvento(evento);

        if (errorHorario) {
            return res.status(errorHorario.status).json({
                mensaje: errorHorario.mensaje
            });
        }

        // Registramos la entrada mediante nuestra query
        const actualizados = await registrarCheckinEnBD(
            participacion.id_participacion,
            new Date()
        );

        if (actualizados === 0) {
            return res.status(409).json({
                mensaje: "Esta entrada ya ha sido utilizada"
            });
        }

        return res.status(200).json({
            mensaje: "QR validado y check-in registrado",
            id_participacion: participacion.id_participacion,
            id_evento: participacion.id_evento
        });

    } catch (error) {
        console.error("Error al validar QR:", error);

        return res.status(500).json({
            mensaje: "Error al validar el codigo QR"
        });
    }
};




module.exports = {
    obtenerMiTicket,
    obtenerMisTickets,
    obtenerMiTicketQR,
    validarTicketQR
};
