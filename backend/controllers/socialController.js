
const usuarios = require("../data/usuarios");
const interacciones = require("../data/interacciones");
const matches = require("../data/matches");
const estaBloqueado = require("../utils/estaBloqueado");

// Dar like a otro usuario
const darLike = (req, res) => {

    const id_emisor = Number(req.body.id_emisor);
    const id_receptor = Number(req.body.id_receptor);


    // Comprobar los IDs
    if (!Number.isInteger(id_emisor) ||
        !Number.isInteger(id_receptor) ||
        id_emisor <= 0 || id_receptor <= 0) {
        return res.status(400).json({
            mensaje: "IDs de usuario no válidos"
        });
    }

    // Comprobar si existe un bloqueo
    if (estaBloqueado(id_emisor, id_receptor)) {
        return res.status(403).json({
            mensaje: "No puedes dar like a este usuario"
        });
    }

    // No puedes darte like a ti mismo
    if (id_emisor === id_receptor) {
        return res.status(400).json({
            mensaje: "No puedes darte like a ti mismo"
        });
    }

    // Comprobar que ambos usuarios existen
    const emisor = usuarios.find(
        u => u.id_usuario === id_emisor
    );

    const receptor = usuarios.find(
        u => u.id_usuario === id_receptor
    );

    if (!emisor || !receptor) {
        return res.status(404).json({
            mensaje: "Alguno de los usuarios no existe"
        });
    }

    // Comprobar que no exista ya ese like
    const likeExistente = interacciones.find(
        i => i.id_emisor === id_emisor &&
             i.id_receptor === id_receptor &&
             i.tipo === "like"
    );

    if (likeExistente) {
        return res.status(409).json({
            mensaje: "Ya has dado like a este usuario"
        });
    }

    // Guardar el like
    const nuevoLike = {
        id_interaccion: interacciones.length + 1,
        id_emisor,
        id_receptor,
        tipo: "like"
    };

    interacciones.push(nuevoLike);

    // Buscar si el otro usuario ya nos dio like
    const likeReciproco = interacciones.find(
        i => i.id_emisor === id_receptor &&
             i.id_receptor === id_emisor &&
             i.tipo === "like"
    );

    if (likeReciproco) {

        // Ordenamos los IDs para evitar matches duplicados
        const id_usuario1 = Math.min(id_emisor, id_receptor);
        const id_usuario2 = Math.max(id_emisor, id_receptor);

        let match = matches.find(
            m => m.id_usuario1 === id_usuario1 &&
                 m.id_usuario2 === id_usuario2
        );

        if (!match) {
            match = {
                id_match: matches.length + 1,
                id_usuario1,
                id_usuario2
            };

            matches.push(match);
        }

        return res.status(201).json({
            mensaje: "¡Es un MATCH!",
            match
        });
    }

    res.status(201).json({
        mensaje: "Like registrado correctamente",
        like: nuevoLike
    });
};

// Obtener los matches de un usuario
const obtenerMatches = (req, res) => {

    const id = Number(req.params.id_usuario);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            mensaje: "ID de usuario no válido"
        });
    }

    const usuario = usuarios.find(
        u => u.id_usuario === id
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    
    const matchesUsuario = matches.filter(m => {

        const perteneceAlMatch =
            m.id_usuario1 === id ||
            m.id_usuario2 === id;

        const bloqueado = estaBloqueado(
            m.id_usuario1,
            m.id_usuario2
        );

        return perteneceAlMatch && !bloqueado;
    });


    res.json(matchesUsuario);
};

module.exports = {
    darLike,
    obtenerMatches
};
