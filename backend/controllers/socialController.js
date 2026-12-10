
const { Usuario, Interaccion, MatchUsuario, Bloqueo } = require("../models");
const { Op } = require("sequelize");

// Dar like a otro usuario
const darLike = async (req, res) => {
    try {
        // El emisor se obtiene de la sesión JWT
        const id_emisor = req.usuario.id_usuario;

        // El receptor se recibe por el body
        const id_receptor = Number(req.body.id_receptor);

        // Validar el ID del receptor
        if (!Number.isSafeInteger(id_receptor) || id_receptor <= 0) {
            return res.status(400).json({
                mensaje: "ID del receptor no válido"
            });
        }

        // Impedir darse like a uno mismo
        if (id_emisor === id_receptor) {
            return res.status(400).json({
                mensaje: "No puedes darte like a ti mismo"
            });
        }

        // Comprobar que el receptor existe y está activo
        const receptor = await Usuario.findByPk(id_receptor);

        if (!receptor || receptor.estado_cuenta !== "activo") {
            return res.status(404).json({
                mensaje: "Usuario receptor no encontrado o inactivo"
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
                mensaje: "No puedes dar like a este usuario"
            });
        }

        
        // Buscar una interacción anterior
        const interaccionExistente = await Interaccion.findOne({
            where: {
                id_emisor,
                id_receptor
            }
        });

        let nuevoLike;

        if (interaccionExistente) {

            // Si ya era un LIKE, evitar duplicados
            if (interaccionExistente.tipo === "LIKE") {
                return res.status(409).json({
                    mensaje: "Ya has dado like a este usuario"
                });
            }

            // Si era un DISLIKE, cambiarlo a LIKE
            await interaccionExistente.update({
                tipo: "LIKE",
                fecha_interaccion: new Date()
            });

            nuevoLike = interaccionExistente;

        } else {

            // Si no existe interacción, crear un LIKE
            nuevoLike = await Interaccion.create({
                id_emisor,
                id_receptor,
                tipo: "LIKE",
                fecha_interaccion: new Date()
            });
        }

        // Buscar si el receptor ya nos dio like
        const likeReciproco = await Interaccion.findOne({
            where: {
                id_emisor: id_receptor,
                id_receptor: id_emisor,
                tipo: "LIKE"
            }
        });

        if (likeReciproco) {

            // Ordenar los identificadores
            const id_usuario1 = Math.min(id_emisor, id_receptor);
            const id_usuario2 = Math.max(id_emisor, id_receptor);

            // Comprobar si ya existe un match
            let match = await MatchUsuario.findOne({
                where: {
                    id_usuario1,
                    id_usuario2
                }
            });

            // Crear el match si todavía no existe
            if (!match) {
                match = await MatchUsuario.create({
                    id_usuario1,
                    id_usuario2,
                    fecha_match: new Date(),
                    estado: "Activo"
                });
            }

            return res.status(201).json({
                mensaje: "¡Es un MATCH!",
                like: nuevoLike,
                match
            });
        }

        // Si no hay reciprocidad, guardar solo el like
        return res.status(201).json({
            mensaje: "Like registrado correctamente",
            like: nuevoLike
        });

    } catch (error) {
        console.error("Error al dar like:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el like"
        });
    }
};

// Obtener los matches de un usuario
const obtenerMatches = async (req, res) => {
    try {
        // Obtener el ID de la URL
        const id = Number(req.params.id_usuario);

        // Validar el ID
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario no válido"
            });
        }

        // Comprobar que consulta sus propios matches
        if (id !== req.usuario.id_usuario) {
            return res.status(403).json({
                mensaje: "No puedes consultar los matches de otro usuario"
            });
        }

        // Buscar los matches activos del usuario
        const matches = await MatchUsuario.findAll({
            where: {
                estado: "Activo",
                [Op.or]: [
                    { id_usuario1: id },
                    { id_usuario2: id }
                ]
            },
            order: [["fecha_match", "DESC"]]
        });

        // Buscar bloqueos en ambas direcciones
        const bloqueos = await Bloqueo.findAll({
            where: {
                [Op.or]: [
                    { id_bloqueador: id },
                    { id_bloqueado: id }
                ]
            }
        });

        // Obtener los IDs de los usuarios bloqueados
        const usuariosBloqueados = new Set();

        bloqueos.forEach(bloqueo => {
            const otroUsuario =
                bloqueo.id_bloqueador === id
                    ? bloqueo.id_bloqueado
                    : bloqueo.id_bloqueador;

            usuariosBloqueados.add(otroUsuario);
        });

        // Excluir los matches con usuarios bloqueados
        const matchesFiltrados = matches.filter(match => {
            const otroUsuario =
                match.id_usuario1 === id
                    ? match.id_usuario2
                    : match.id_usuario1;

            return !usuariosBloqueados.has(otroUsuario);
        });

        return res.status(200).json(matchesFiltrados);

    } catch (error) {
        console.error("Error al obtener matches:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los matches"
        });
    }
};

const darDislike = async (req, res) => {
    try {
        // Obtener el emisor desde el JWT
        const id_emisor = req.usuario.id_usuario;

        // Obtener el receptor
        const id_receptor = Number(req.body.id_receptor);

        // Validar el ID
        if (!Number.isSafeInteger(id_receptor) || id_receptor <= 0) {
            return res.status(400).json({
                mensaje: "ID del receptor no válido"
            });
        }

        // Impedir darse dislike a uno mismo
        if (id_emisor === id_receptor) {
            return res.status(400).json({
                mensaje: "No puedes darte dislike a ti mismo"
            });
        }

        // Comprobar que el receptor existe y está activo
        const receptor = await Usuario.findByPk(id_receptor);

        if (!receptor || receptor.estado_cuenta !== "activo") {
            return res.status(404).json({
                mensaje: "Usuario receptor no encontrado o inactivo"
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
                mensaje: "No puedes interactuar con este usuario"
            });
        }

        
        // Comprobar si ya existe una interacción
        const interaccionExistente = await Interaccion.findOne({
            where: {
                id_emisor,
                id_receptor
            }
        });

        let nuevoDislike;

        if (interaccionExistente) {

            // Impedir dislikes duplicados
            if (interaccionExistente.tipo === "DISLIKE") {
                return res.status(409).json({
                    mensaje: "Ya has dado dislike a este usuario"
                });
            }

            // Ordenar los identificadores
            const id_usuario1 = Math.min(id_emisor, id_receptor);
            const id_usuario2 = Math.max(id_emisor, id_receptor);

            // Comprobar si existe un match activo
            const matchActivo = await MatchUsuario.findOne({
                where: {
                    id_usuario1,
                    id_usuario2,
                    estado: "Activo"
                }
            });

            if (matchActivo) {
                return res.status(409).json({
                    mensaje: "Debes deshacer el match antes de dar dislike"
                });
            }

            // Cambiar el LIKE existente a DISLIKE
            await interaccionExistente.update({
                tipo: "DISLIKE",
                fecha_interaccion: new Date()
            });

            nuevoDislike = interaccionExistente;

            return res.status(200).json({
                mensaje: "Like cambiado a dislike correctamente",
                dislike: nuevoDislike
            });

        } else {

            // Crear un dislike si no existe interacción
            nuevoDislike = await Interaccion.create({
                id_emisor,
                id_receptor,
                tipo: "DISLIKE",
                fecha_interaccion: new Date()
            });

            return res.status(201).json({
                mensaje: "Dislike registrado correctamente",
                dislike: nuevoDislike
            });
        }

    } catch (error) {
        console.error("Error al dar dislike:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el dislike"
        });
    }
};



module.exports = {
    darLike,
    darDislike,
    obtenerMatches
};
