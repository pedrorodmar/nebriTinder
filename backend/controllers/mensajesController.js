
const { Usuario, Mensaje, MatchUsuario, Bloqueo } = require("../models");
const { Op } = require("sequelize");


// Enviar un mensaje
const enviarMensaje = async (req, res) => {
    try {
        // Obtener el usuario autenticado
        const id_emisor = req.usuario.id_usuario;

        // Obtener los datos del mensaje
        const id_match = Number(req.body.id_match);
        const { contenido } = req.body;

        // Validar datos
        if (
            !Number.isSafeInteger(id_match) ||
            id_match <= 0 ||
            typeof contenido !== "string" ||
            !contenido.trim()
        ) {
            return res.status(400).json({
                mensaje: "Datos del mensaje no válidos"
            });
        }

        // Buscar el match en MySQL
        const match = await MatchUsuario.findByPk(id_match);

        if (!match) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que el usuario pertenece al match
        if (
            match.id_usuario1 !== id_emisor &&
            match.id_usuario2 !== id_emisor
        ) {
            return res.status(403).json({
                mensaje: "No puedes enviar mensajes en este match"
            });
        }

        // Comprobar que el match está activo
        if (match.estado !== "Activo") {
            return res.status(403).json({
                mensaje: "Este match está desactivado"
            });
        }

        // Identificar al receptor
        const id_receptor =
            match.id_usuario1 === id_emisor
                ? match.id_usuario2
                : match.id_usuario1;

        // Comprobar que el receptor está activo
        const receptor = await Usuario.findByPk(id_receptor);

        if (!receptor || receptor.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "El destinatario no está disponible"
            });
        }

        // Comprobar bloqueos en ambas direcciones
        const bloqueo = await Bloqueo.findOne({
            where: {
                [Op.or]: [
                    {
                        id_bloqueador: id_emisor,
                        id_bloqueado: id_receptor
                    },
                    {
                        id_bloqueador: id_receptor,
                        id_bloqueado: id_emisor
                    }
                ]
            }
        });

        if (bloqueo) {
            return res.status(403).json({
                mensaje: "No puedes enviar mensajes: existe un bloqueo"
            });
        }

        // Guardar el mensaje en MySQL
        const nuevoMensaje = await Mensaje.create({
            id_match,
            id_emisor,
            contenido: contenido.trim(),
            fecha_envio: new Date(),
            fecha_lectura: null
        });

        return res.status(201).json({
            mensaje: "Mensaje enviado correctamente",
            datos: nuevoMensaje
        });

    } catch (error) {
        console.error("Error al enviar mensaje:", error);

        return res.status(500).json({
            mensaje: "Error al enviar el mensaje"
        });
    }
};


// Consultar los mensajes de un match
const obtenerMensajes = async (req, res) => {
    try {
        // Obtener el ID del match de la URL
        const id_match = Number(req.params.id_match);

        // Obtener el usuario desde el JWT
        const id_usuario = req.usuario.id_usuario;

        // Validar el ID del match
        if (!Number.isSafeInteger(id_match) || id_match <= 0) {
            return res.status(400).json({
                mensaje: "ID del match no válido"
            });
        }

        // Buscar el match en MySQL
        const match = await MatchUsuario.findByPk(id_match);

        if (!match) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que pertenece a la conversación
        if (
            match.id_usuario1 !== id_usuario &&
            match.id_usuario2 !== id_usuario
        ) {
            return res.status(403).json({
                mensaje: "No puedes consultar esta conversación"
            });
        }

        // Comprobar que el match sigue activo
        if (match.estado !== "Activo") {
            return res.status(403).json({
                mensaje: "Esta conversación está desactivada"
            });
        }

        // Comprobar bloqueos entre los participantes
        const bloqueo = await Bloqueo.findOne({
            where: {
                [Op.or]: [
                    {
                        id_bloqueador: match.id_usuario1,
                        id_bloqueado: match.id_usuario2
                    },
                    {
                        id_bloqueador: match.id_usuario2,
                        id_bloqueado: match.id_usuario1
                    }
                ]
            }
        });

        if (bloqueo) {
            return res.status(403).json({
                mensaje: "No puedes consultar esta conversación"
            });
        }

        // Consultar los mensajes desde MySQL
        const mensajes = await Mensaje.findAll({
            where: { id_match },
            order: [
                ["fecha_envio", "ASC"],
                ["id_mensaje", "ASC"]
            ]
        });

        return res.status(200).json(mensajes);

    } catch (error) {
        console.error("Error al obtener mensajes:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los mensajes"
        });
    }
};

const marcarComoLeido = async (req, res) => {
    try {
        const id_mensaje = Number(req.params.id_mensaje);
        const id_usuario = req.usuario.id_usuario;

        // Validar el ID del mensaje
        if (!Number.isSafeInteger(id_mensaje) || id_mensaje <= 0) {
            return res.status(400).json({
                mensaje: "ID del mensaje no válido"
            });
        }

        // Buscar el mensaje
        const mensaje = await Mensaje.findByPk(id_mensaje);

        if (!mensaje) {
            return res.status(404).json({
                mensaje: "Mensaje no encontrado"
            });
        }

        // Buscar el match al que pertenece
        const match = await MatchUsuario.findByPk(
            mensaje.id_match
        );

        if (!match) {
            return res.status(404).json({
                mensaje: "El match no existe"
            });
        }

        // Comprobar que pertenece al match
        if (
            match.id_usuario1 !== id_usuario &&
            match.id_usuario2 !== id_usuario
        ) {
            return res.status(403).json({
                mensaje: "No perteneces a esta conversación"
            });
        }

        // Comprobar que el match está activo
        if (match.estado !== "Activo") {
            return res.status(403).json({
                mensaje: "Esta conversación está desactivada"
            });
        }

        // Impedir marcar como leído un mensaje propio
        if (mensaje.id_emisor === id_usuario) {
            return res.status(403).json({
                mensaje: "No puedes marcar como leído tu propio mensaje"
            });
        }

        // Comprobar bloqueos
        const bloqueo = await Bloqueo.findOne({
            where: {
                [Op.or]: [
                    {
                        id_bloqueador: match.id_usuario1,
                        id_bloqueado: match.id_usuario2
                    },
                    {
                        id_bloqueador: match.id_usuario2,
                        id_bloqueado: match.id_usuario1
                    }
                ]
            }
        });

        if (bloqueo) {
            return res.status(403).json({
                mensaje: "Existe un bloqueo entre los usuarios"
            });
        }

        // Conservar la fecha de la primera lectura
        if (mensaje.fecha_lectura !== null) {
            return res.status(200).json({
                mensaje: "El mensaje ya estaba leído",
                datos: mensaje
            });
        }

        // Registrar la fecha de lectura
        await mensaje.update({
            fecha_lectura: new Date()
        });

        return res.status(200).json({
            mensaje: "Mensaje marcado como leído",
            datos: mensaje
        });

    } catch (error) {
        console.error("Error al marcar mensaje como leído:", error);

        return res.status(500).json({
            mensaje: "Error al marcar el mensaje como leído"
        });
    }
};


module.exports = {
    enviarMensaje,
    obtenerMensajes,
    marcarComoLeido
};
