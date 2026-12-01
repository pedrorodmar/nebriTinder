
const mensajes = require("../data/mensajes");
const matches = require("../data/matches");
const usuarios = require("../data/usuarios");
const estaBloqueado = require("../utils/estaBloqueado");


// Enviar un mensaje
const enviarMensaje = (req, res) => {

    const id_match = Number(req.body.id_match);
    const id_emisor = Number(req.body.id_emisor);
    const contenido = req.body.contenido;

    // Comprobar los datos recibidos
    if (!Number.isInteger(id_match) ||
        !Number.isInteger(id_emisor) ||
        typeof contenido !== "string" ||
        contenido.trim() === "") {

        return res.status(400).json({
            mensaje: "Datos del mensaje no válidos"
        });
    }

    // Buscar el match
    const match = matches.find(
        m => m.id_match === id_match
    );

    if (!match) {
        return res.status(404).json({
            mensaje: "El match no existe"
        });
    }

    // Comprobar que el emisor pertenece al match
    if (match.id_usuario1 !== id_emisor &&
        match.id_usuario2 !== id_emisor) {

        return res.status(403).json({
            mensaje: "No puedes enviar mensajes en este match"
        });
    }

    // Comprobar que los dos usuarios siguen existiendo
    const usuario1 = usuarios.find(
        u => u.id_usuario === match.id_usuario1
    );

    const usuario2 = usuarios.find(
        u => u.id_usuario === match.id_usuario2
    );

    if (!usuario1 || !usuario2) {
        return res.status(404).json({
            mensaje: "Uno de los usuarios ya no existe"
        });
    }

    // Impedir mensajes entre usuarios bloqueados
    if (estaBloqueado(
        match.id_usuario1,
        match.id_usuario2
    )) {
        return res.status(403).json({
            mensaje: "No puedes enviar mensajes: existe un bloqueo"
        });
    }

    // Crear el mensaje
    const nuevoMensaje = {
        id_mensaje: Math.max(
            0, ...mensajes.map(m => m.id_mensaje)
        ) + 1,
        id_match,
        id_emisor,
        contenido: contenido.trim(),
        fecha_envio: new Date().toISOString()
    };

    mensajes.push(nuevoMensaje);

    res.status(201).json({
        mensaje: "Mensaje enviado correctamente",
        datos: nuevoMensaje
    });
};

// Consultar los mensajes de un match
const obtenerMensajes = (req, res) => {

    const id_match = Number(req.params.id_match);
    const id_usuario = Number(req.query.id_usuario);

    if (!Number.isInteger(id_match) ||
        !Number.isInteger(id_usuario)) {
        return res.status(400).json({
            mensaje: "Identificadores no válidos"
        });
    }

    // Comprobar que existe el match
    const match = matches.find(
        m => m.id_match === id_match
    );

    if (!match) {
        return res.status(404).json({
            mensaje: "El match no existe"
        });
    }

    // Comprobar que el usuario pertenece al match
    if (match.id_usuario1 !== id_usuario &&
        match.id_usuario2 !== id_usuario) {

        return res.status(403).json({
            mensaje: "No puedes consultar esta conversación"
        });
    }
    
    // Impedir consultar la conversación si existe bloqueo
    if (estaBloqueado(
        match.id_usuario1,
        match.id_usuario2
    )) {
        return res.status(403).json({
            mensaje: "No puedes consultar esta conversación"
        });
    }


    // Obtener los mensajes de la conversación
    const mensajesMatch = mensajes.filter(
        m => m.id_match === id_match
    );

    res.json(mensajesMatch);
};

module.exports = {
    enviarMensaje,
    obtenerMensajes
};
