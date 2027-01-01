const socialQueries = require("../queries/social");
const mensajesQueries = require("../queries/mensajes");
const { validarContenidoMensaje } = require("../utils/validarMensaje");


// Enviar un mensaje
const enviarMensaje = async (req, res) => {
    try {
        // Obtener la identidad del usuario autenticado
        const id_emisor = Number(req.usuario.id_usuario);

        // Obtener los datos recibidos
        const datosMensaje = req.body ?? {};
        const { id_match, contenido } = datosMensaje;

        // Validar el identificador del match
        if (!Number.isSafeInteger(id_match) || id_match <= 0) {
            return res.status(400).json({
                mensaje: "ID del match no válido"
            });
        }

        // Impedir la suplantación del emisor
        if (
            datosMensaje.id_emisor !== undefined &&
            datosMensaje.id_emisor !== id_emisor
        ) {
            return res.status(403).json({
                mensaje: "No puedes enviar mensajes en nombre de otro usuario"
            });
        }

        // Validar el contenido del mensaje
        const errorContenido = validarContenidoMensaje(contenido);

        if (errorContenido) {
            return res.status(400).json({
                mensaje: errorContenido
            });
        }

        // Buscar el match
        const match = await socialQueries.buscarMatchPorId(id_match);

        if (!match) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que el usuario pertenece al match
        if (match.id_usuario1 !== id_emisor && match.id_usuario2 !== id_emisor) {
            return res.status(403).json({
                mensaje: "No puedes enviar mensajes en este match"
            });
        }

        const id_receptor = match.id_usuario1 === id_emisor ? match.id_usuario2 : match.id_usuario1;

        // Ejecutar el envío dentro de una transacción
        const resultado = await socialQueries.ejecutarTransaccion(async (transaction) => {

            // Bloquear temporalmente las filas de ambos usuarios
            const cuentas = await socialQueries.bloquearUsuariosLike(id_emisor, id_receptor, transaction);

            if (cuentas.length !== 2 || cuentas.some(usuario => usuario.estado_cuenta !== "activo")) {
                return {
                    status: 403,
                    mensaje: "Alguno de los usuarios no está disponible"
                };
            }

            // Comprobar nuevamente el estado del match
            const matchActual = await socialQueries.buscarMatchParaActualizar(id_match, transaction);

            if (!matchActual || matchActual.estado !== "Activo") {
                return {
                    status: 403,
                    mensaje: "Este match está desactivado"
                };
            }

            // Comprobar bloqueos entre los usuarios
            const bloqueo = await socialQueries.buscarBloqueo(id_emisor, id_receptor, transaction);

            if (bloqueo) {
                return {
                    status: 403,
                    mensaje: "No puedes enviar mensajes: existe un bloqueo"
                };
            }

            // Registrar el mensaje
            const nuevoMensaje = await mensajesQueries.crearMensaje({
                id_match,
                id_emisor,
                contenido: contenido.trim(),
                fecha_envio: new Date(),
                fecha_lectura: null
            }, transaction);

            return {
                status: 201,
                mensaje: "Mensaje enviado correctamente",
                datos: nuevoMensaje
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al enviar mensaje:", error);

        return res.status(500).json({
            mensaje: "Error al enviar mensaje"
        });
    }
};


// Consultar los mensajes paginados de un match
const obtenerMensajes = async (req, res) => {

    try {

        // Obtener los identificadores
        const id_match = Number(req.params.id_match);
        const id_usuario = Number(req.usuario.id_usuario);

        // Obtener los parámetros de paginación
        const limite = req.query.limite === undefined
            ? 30
            : Number(req.query.limite);

        const antesDe = req.query.antes_de === undefined
            ? null
            : Number(req.query.antes_de);

        // Validar el identificador del match
        if (!Number.isSafeInteger(id_match) || id_match <= 0) {
            return res.status(400).json({
                mensaje: "ID del match no válido"
            });
        }

        // Validar el límite de mensajes
        if (
            !Number.isSafeInteger(limite) ||
            limite < 1 ||
            limite > 100
        ) {
            return res.status(400).json({
                mensaje: "El límite debe estar entre 1 y 100 mensajes"
            });
        }

        // Validar el identificador del cursor
        if (
            antesDe !== null &&
            (!Number.isSafeInteger(antesDe) || antesDe <= 0)
        ) {
            return res.status(400).json({
                mensaje: "Cursor de mensajes no válido"
            });
        }

        // Buscar el match
        const match = await socialQueries.buscarMatchPorId(id_match);

        if (!match) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que pertenece a la conversación
        if (
            Number(match.id_usuario1) !== id_usuario &&
            Number(match.id_usuario2) !== id_usuario
        ) {
            return res.status(403).json({
                mensaje: "No puedes consultar esta conversación"
            });
        }

        // Comprobar que el match continúa activo
        if (match.estado !== "Activo") {
            return res.status(403).json({
                mensaje: "Esta conversación está desactivada"
            });
        }

        // Comprobar bloqueos entre los participantes
        const bloqueo = await socialQueries.buscarBloqueo(
            match.id_usuario1,
            match.id_usuario2
        );

        if (bloqueo) {
            return res.status(403).json({
                mensaje: "No puedes consultar esta conversación"
            });
        }

        let cursor = null;

        // Comprobar que el cursor pertenece a la conversación
        if (antesDe !== null) {

            cursor = await mensajesQueries.buscarMensaje(antesDe);

            if (
                !cursor ||
                Number(cursor.id_match) !== id_match
            ) {
                return res.status(400).json({
                    mensaje: "Cursor de mensajes no válido"
                });
            }
        }

        // Obtener los mensajes paginados
        const resultado = await mensajesQueries.obtenerMensajes(
            id_match,
            limite,
            cursor
        );

        // Devolver los datos al frontend
        return res.status(200).json({
            mensajes: resultado.mensajes,
            paginacion: {
                limite,
                cantidad: resultado.mensajes.length,
                hay_mas: resultado.hayMas,
                siguiente_cursor: resultado.siguienteCursor
            }
        });

    } catch (error) {

        console.error("Error al obtener mensajes:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los mensajes"
        });
    }
};

// Marcar un mensaje como leído
const marcarComoLeido = async (req, res) => {
    try {

        const id_mensaje = Number(req.params.id_mensaje);
        const id_usuario = Number(req.usuario.id_usuario);

        // Validar el identificador
        if (!Number.isSafeInteger(id_mensaje) || id_mensaje <= 0) {
            return res.status(400).json({
                mensaje: "ID del mensaje no válido"
            });
        }

        // Buscar el mensaje
        const mensajeInicial = await mensajesQueries.buscarMensaje(id_mensaje);

        if (!mensajeInicial) {
            return res.status(404).json({
                mensaje: "Mensaje no encontrado"
            });
        }

        // Buscar el match
        const matchInicial = await socialQueries.buscarMatchPorId(mensajeInicial.id_match);

        if (!matchInicial) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que pertenece a la conversación
        if (matchInicial.id_usuario1 !== id_usuario && matchInicial.id_usuario2 !== id_usuario) {
            return res.status(403).json({
                mensaje: "No perteneces a esta conversación"
            });
        }

        const resultado = await socialQueries.ejecutarTransaccion(async (transaction) => {

            // Bloquear temporalmente las cuentas
            const usuarios = await socialQueries.bloquearUsuariosLike(matchInicial.id_usuario1, matchInicial.id_usuario2, transaction);

            if (usuarios.length !== 2 || usuarios.some(usuario => usuario.estado_cuenta !== "activo")) {
                return {
                    status: 403,
                    mensaje: "Alguno de los usuarios no está disponible"
                };
            }

            // Comprobar el estado actual del match
            const match = await socialQueries.buscarMatchParaActualizar(mensajeInicial.id_match, transaction);

            if (!match || match.estado !== "Activo") {
                return {
                    status: 403,
                    mensaje: "Esta conversación está desactivada"
                };
            }

            // Comprobar bloqueos
            const bloqueo = await socialQueries.buscarBloqueo(match.id_usuario1, match.id_usuario2, transaction);

            if (bloqueo) {
                return {
                    status: 403,
                    mensaje: "Existe un bloqueo entre los usuarios"
                };
            }

            // Buscar y bloquear temporalmente el mensaje
            const mensaje = await mensajesQueries.buscarMensaje(id_mensaje, transaction);

            if (!mensaje) {
                return {
                    status: 404,
                    mensaje: "Mensaje no encontrado"
                };
            }

            // Impedir marcar como leído un mensaje propio
            if (Number(mensaje.id_emisor) === id_usuario) {
                return {
                    status: 403,
                    mensaje: "No puedes marcar como leído tu propio mensaje"
                };
            }

            // Conservar la fecha de la primera lectura
            if (mensaje.fecha_lectura !== null) {
                return {
                    status: 200,
                    mensaje: "El mensaje ya estaba leído",
                    datos: mensaje
                };
            }

            // Registrar la lectura
            await mensajesQueries.actualizarMensaje(mensaje, {
                fecha_lectura: new Date()
            }, transaction);

            return {
                status: 200,
                mensaje: "Mensaje marcado como leído",
                datos: mensaje
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al marcar mensaje como leído:", error);

        return res.status(500).json({
            mensaje: "Error al marcar el mensaje como leído"
        });
    }
};

// Marcar una conversación completa como leída
const marcarConversacionLeida = async (req, res) => {

    try {

        const id_match = Number(req.params.id_match);
        const id_usuario = Number(req.usuario.id_usuario);

        // Validar el identificador del match
        if (!Number.isSafeInteger(id_match) || id_match <= 0) {
            return res.status(400).json({
                mensaje: "ID del match no válido"
            });
        }

        // Buscar la conversación
        const referencia = await socialQueries.buscarMatchPorId(id_match);

        if (!referencia) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que pertenece a la conversación
        if (
            Number(referencia.id_usuario1) !== id_usuario &&
            Number(referencia.id_usuario2) !== id_usuario
        ) {
            return res.status(403).json({
                mensaje: "No perteneces a esta conversación"
            });
        }

        // Ejecutar la lectura dentro de una transacción
        const resultado = await socialQueries.ejecutarTransaccion(async (transaction) => {

            // Bloquear temporalmente las cuentas
            const usuarios = await socialQueries.bloquearUsuariosLike(
                referencia.id_usuario1,
                referencia.id_usuario2,
                transaction
            );

            // Comprobar que ambas cuentas están activas
            if (usuarios.length !== 2 || usuarios.some(usuario => usuario.estado_cuenta !== "activo")) {
                return {
                    status: 403,
                    mensaje: "Alguna de las cuentas no está disponible"
                };
            }

            // Bloquear y comprobar nuevamente el match
            const match = await socialQueries.buscarMatchParaActualizar(id_match, transaction);

            if (!match) {
                return {
                    status: 404,
                    mensaje: "El match no existe"
                };
            }

            // Comprobar que el match continúa activo
            if (match.estado !== "Activo") {
                return {
                    status: 403,
                    mensaje: "Esta conversación está desactivada"
                };
            }

            // Comprobar que los participantes no han cambiado
            if (
                Number(match.id_usuario1) !== Number(referencia.id_usuario1) ||
                Number(match.id_usuario2) !== Number(referencia.id_usuario2)
            ) {
                return {
                    status: 409,
                    mensaje: "La conversación ha cambiado"
                };
            }

            // Identificar al otro participante
            const id_emisor = Number(match.id_usuario1) === id_usuario
                ? Number(match.id_usuario2)
                : Number(match.id_usuario1);

            // Comprobar bloqueos entre ambos usuarios
            const bloqueo = await socialQueries.buscarBloqueo(id_usuario, id_emisor, transaction);

            if (bloqueo) {
                return {
                    status: 403,
                    mensaje: "Existe un bloqueo entre los usuarios"
                };
            }

            // Marcar los mensajes recibidos como leídos
            const actualizados = await mensajesQueries.marcarConversacionLeida(
                id_match,
                id_emisor,
                transaction
            );

            return {
                status: 200,
                mensaje: actualizados > 0
                    ? "Conversación marcada como leída"
                    : "No hay mensajes pendientes de lectura",
                id_match,
                mensajes_actualizados: actualizados
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {

        console.error("Error al marcar conversación como leída:", error);

        return res.status(500).json({
            mensaje: "Error al marcar la conversación como leída"
        });
    }
};

module.exports = {
    enviarMensaje,
    obtenerMensajes,
    marcarComoLeido,
    marcarConversacionLeida
};
