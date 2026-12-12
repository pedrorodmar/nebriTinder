const socialQueries = require("../queries/social");
const perfilesQueries = require("../queries/perfiles");

// Días de ocultación tras retirar un like
const DIAS_OCULTACION = 7;

// Calcular la edad a partir de la fecha de nacimiento
const calcularEdad = (fecha_nacimiento) => {
    const hoy = new Date();
    const nacimiento = new Date(fecha_nacimiento);

    let edad = hoy.getFullYear() - nacimiento.getUTCFullYear();

    const diferenciaMeses =
        hoy.getMonth() - nacimiento.getUTCMonth();

    if (
        diferenciaMeses < 0 ||
        (
            diferenciaMeses === 0 &&
            hoy.getDate() < nacimiento.getUTCDate()
        )
    ) {
        edad--;
    }

    return edad;
};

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
        const receptor = await socialQueries.buscarUsuario(id_receptor);

        if (!receptor || receptor.estado_cuenta !== "activo") {
            return res.status(404).json({
                mensaje: "Usuario receptor no encontrado o inactivo"
            });
        }
        

        // Comprobar bloqueos en ambas direcciones
        const bloqueo = await socialQueries.buscarBloqueo(
            id_emisor,
            id_receptor
        );

        if (bloqueo) {
            return res.status(403).json({
                mensaje: "No puedes dar like a este usuario"
            });
        }

        
        // Buscar una interacción anterior
        const interaccionExistente =
            await socialQueries.buscarInteraccion(
                id_emisor,
                id_receptor
            );

        let nuevoLike;

        if (interaccionExistente) {

            // Si ya era un LIKE, evitar duplicados
            if (interaccionExistente.tipo === "LIKE") {
                return res.status(409).json({
                    mensaje: "Ya has dado like a este usuario"
                });
            }

            // Si era un DISLIKE o RETIRADO, cambiarlo a LIKE
            await socialQueries.actualizarInteraccion(
                interaccionExistente,
                {
                    tipo: "LIKE",
                    fecha_interaccion: new Date()
                }
            );

            nuevoLike = interaccionExistente;

        } else {

            nuevoLike = await socialQueries.crearInteraccion({
                id_emisor,
                id_receptor,
                tipo: "LIKE",
                fecha_interaccion: new Date()
            });
        }
        
        // Buscar si el receptor ya nos dio like
        const likeReciproco =
            await socialQueries.buscarLikeReciproco(
                id_emisor,
                id_receptor
            );

        if (likeReciproco) {

            // Ordenar los identificadores
            const id_usuario1 = Math.min(id_emisor, id_receptor);
            const id_usuario2 = Math.max(id_emisor, id_receptor);

            // Comprobar si ya existe un match activo
            let match = await socialQueries.buscarMatchActivo(
                id_usuario1,
                id_usuario2
            );

            // Crear el match si todavía no existe
            if (!match) {
                match = await socialQueries.crearMatch({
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
        const matches = await socialQueries.obtenerMatchesActivos(id);

        // Buscar bloqueos en ambas direcciones
        const bloqueos = await socialQueries.obtenerBloqueos(id);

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
        const receptor = await socialQueries.buscarUsuario(id_receptor);

        if (!receptor || receptor.estado_cuenta !== "activo") {
            return res.status(404).json({
                mensaje: "Usuario receptor no encontrado o inactivo"
            });
        }

        // Comprobar bloqueos en ambas direcciones
        const bloqueo = await socialQueries.buscarBloqueo(
            id_emisor,
            id_receptor
        );

        if (bloqueo) {
            return res.status(403).json({
                mensaje: "No puedes interactuar con este usuario"
            });
        }

        
        // Comprobar si ya existe una interacción
        const interaccionExistente =
            await socialQueries.buscarInteraccion(
                id_emisor,
                id_receptor
            );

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
            const matchActivo = await socialQueries.buscarMatchActivo(
                id_usuario1,
                id_usuario2
            );

            if (matchActivo) {
                return res.status(409).json({
                    mensaje: "Debes deshacer el match antes de dar dislike"
                });
            }

            // Cambiar el LIKE existente a DISLIKE
            await socialQueries.actualizarInteraccion(
                interaccionExistente,
                {
                    tipo: "DISLIKE",
                    fecha_interaccion: new Date()
                }
            );

            nuevoDislike = interaccionExistente;

            return res.status(200).json({
                mensaje: "Like cambiado a dislike correctamente",
                dislike: nuevoDislike
            });

        } else {

            // Crear un dislike si no existe interacción
            nuevoDislike = await socialQueries.crearInteraccion({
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

// Retirar un like
const retirarLike = async (req, res) => {
    try {
        // Obtener el emisor desde el JWT
        const id_emisor = req.usuario.id_usuario;

        // Obtener el receptor desde la URL
        const id_receptor = Number(req.params.id_receptor);

        // Validar el ID
        if (!Number.isSafeInteger(id_receptor) || id_receptor <= 0) {
            return res.status(400).json({
                mensaje: "ID del receptor no válido"
            });
        }

        // Impedir interactuar consigo mismo
        if (id_emisor === id_receptor) {
            return res.status(400).json({
                mensaje: "No puedes retirar un like a ti mismo"
            });
        }

        // Buscar la interacción existente
        const interaccion = await socialQueries.buscarInteraccion(
                id_emisor,
                id_receptor
        );

        if (!interaccion) {
            return res.status(404).json({
                mensaje: "No existe ninguna interacción con este usuario"
            });
        }

        // Comprobar que la interacción es un LIKE
        if (interaccion.tipo !== "LIKE") {
            return res.status(409).json({
                mensaje: "No tienes un like activo con este usuario"
            });
        }

        // Comprobar si existe un match activo
        const matchActivo = await socialQueries.buscarMatchActivo(
            id_emisor,
            id_receptor
        );

        if (matchActivo) {
            return res.status(409).json({
                mensaje: "Debes deshacer el match antes de retirar el like"
            });
        }

        // Retirar el like sin eliminar la interacción
        await socialQueries.actualizarInteraccion(
            interaccion,
            {
                tipo: "RETIRADO",
                fecha_interaccion: new Date()
            }
        );

        return res.status(200).json({
            mensaje: "Like retirado correctamente",
            interaccion
        });

    } catch (error) {
        console.error("Error al retirar like:", error);

        return res.status(500).json({
            mensaje: "Error al retirar el like"
        });
    }
};

// Deshacer un match
const deshacerMatch = async (req, res) => {
    try {
        // Obtener el usuario autenticado
        const id_usuario = req.usuario.id_usuario;

        // Obtener el ID del match
        const id_match = Number(req.params.id_match);

        // Validar el ID
        if (!Number.isSafeInteger(id_match) || id_match <= 0) {
            return res.status(400).json({
                mensaje: "ID del match no válido"
            });
        }

        // Iniciar una transacción
        const resultado = await socialQueries.ejecutarTransaccion(async (t) => {

            // Buscar el match
            const match = await socialQueries.buscarMatchParaActualizar(
                id_match,
                t
            );

            if (!match) {
                return {
                    status: 404,
                    mensaje: "Match no encontrado"
                };
            }

            // Comprobar que pertenece al match
            if (
                match.id_usuario1 !== id_usuario &&
                match.id_usuario2 !== id_usuario
            ) {
                return {
                    status: 403,
                    mensaje: "No perteneces a este match"
                };
            }

            // Comprobar que el match sigue activo
            if (match.estado !== "Activo") {
                return {
                    status: 409,
                    mensaje: "El match ya no está activo"
                };
            }

            // Desactivar el match
            await socialQueries.actualizarMatch(
                match,
                {
                    estado: "Desactivado"
                },
                t
            );

            // Guardar la fecha de retirada
            const fechaRetirada = new Date();

            // Preparar las interacciones en ambas direcciones
            const parejas = [
                {
                    id_emisor: match.id_usuario1,
                    id_receptor: match.id_usuario2
                },
                {
                    id_emisor: match.id_usuario2,
                    id_receptor: match.id_usuario1
                }
            ];

            // Retirar ambas interacciones
            for (const pareja of parejas) {

                const interaccion = await socialQueries.buscarInteraccion(
                    pareja.id_emisor,
                    pareja.id_receptor,
                    t
                );

                if (interaccion) {
                    await socialQueries.actualizarInteraccion(
                        interaccion,
                        {
                            tipo: "RETIRADO",
                            fecha_interaccion: fechaRetirada
                        },
                        t
                    );
                } else {
                    await socialQueries.crearInteraccion(
                        {
                            ...pareja,
                            tipo: "RETIRADO",
                            fecha_interaccion: fechaRetirada
                        },
                        t
                    );
                }
            }

            return {
                status: 200,
                mensaje: "Match deshecho correctamente"
            };
        });

        return res.status(resultado.status).json({
            mensaje: resultado.mensaje
        });

    } catch (error) {
        console.error("Error al deshacer match:", error);

        return res.status(500).json({
            mensaje: "Error al deshacer el match"
        });
    }
};

// Obtener perfiles recomendados
const obtenerRecomendaciones = async (req, res) => {
    try {
        // Obtener el usuario autenticado
        const id_usuario = req.usuario.id_usuario;

        // Obtener las preferencias del usuario autenticado
        const preferencias =
            await perfilesQueries.buscarPreferenciasPorUsuario(
                id_usuario
            );

        // Calcular la fecha límite de ocultación
        const fechaLimite = new Date(
            Date.now() - DIAS_OCULTACION * 24 * 60 * 60 * 1000
        );

        // Conjunto de usuarios que no deben aparecer
        const usuariosExcluidos = new Set();

        // Excluir al propio usuario
        usuariosExcluidos.add(id_usuario);

        // 1. Buscar usuarios bloqueados en ambas direcciones
        const bloqueos = await socialQueries.obtenerBloqueos(id_usuario);

        bloqueos.forEach(bloqueo => {
            const otroUsuario =
                bloqueo.id_bloqueador === id_usuario
                    ? bloqueo.id_bloqueado
                    : bloqueo.id_bloqueador;

            usuariosExcluidos.add(otroUsuario);
        });

        // 2. Buscar interacciones que impiden recomendar perfiles
        const interacciones =
            await socialQueries.obtenerInteraccionesExcluidas(
                id_usuario,
                fechaLimite
            );

        interacciones.forEach(interaccion => {
            usuariosExcluidos.add(interaccion.id_receptor);
        });

        // 3. Buscar matches activos
        const matches = await socialQueries.obtenerMatchesActivos(
            id_usuario
        );

        matches.forEach(match => {
            const otroUsuario =
                match.id_usuario1 === id_usuario
                    ? match.id_usuario2
                    : match.id_usuario1;

            usuariosExcluidos.add(otroUsuario);
        });

        // 4. Buscar usuarios activos que no estén excluidos
        const usuariosActivos =
            await socialQueries.obtenerUsuariosActivos(
                [...usuariosExcluidos]
            );

        const idsActivos = usuariosActivos.map(
            usuario => usuario.id_usuario
        );

        // 5. Comprobar la configuración de privacidad
        const configuraciones =
            await socialQueries.obtenerConfiguracionesVisibles(
                idsActivos
            );

        const idsVisibles = configuraciones.map(
            configuracion => configuracion.id_usuario
        );

        // 6. Obtener los perfiles disponibles
        const perfiles = await socialQueries.obtenerPerfilesVisibles(
            idsVisibles
        );

        // 7. Aplicar las preferencias del usuario
        let perfilesRecomendados = perfiles;

        if (preferencias) {
            perfilesRecomendados = perfiles.filter(perfil => {

                const edad = calcularEdad(perfil.fecha_nacimiento);
            
                // Comprobar el rango de edad
                const cumpleEdad =
                    edad >= preferencias.edad_minima &&
                    edad <= preferencias.edad_maxima;

                // Comprobar el género buscado
                const cumpleGenero =
                    preferencias.genero_buscado === "todos" ||
                    perfil.genero === preferencias.genero_buscado;

                return cumpleEdad && cumpleGenero;
            });
        }

        console.log("Usuarios recomendados:", perfilesRecomendados.map(p => p.id_usuario));
        console.log("Usuarios excluidos:", [...usuariosExcluidos]);
        console.log("Usuarios recomendados:", perfiles.map(p => p.id_usuario));
        
        // 8. Preparar los datos para el frontend
        const resultado = perfilesRecomendados.map(perfil => {
            const datos = perfil.toJSON();

            datos.edad = calcularEdad(datos.fecha_nacimiento);

            // No mostrar la fecha de nacimiento completa
            delete datos.fecha_nacimiento;

            return datos;
        });

return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al obtener recomendaciones:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los perfiles recomendados"
        });
    }
};



module.exports = {
    darLike,
    darDislike,
    obtenerMatches,
    retirarLike,
    deshacerMatch,
    obtenerRecomendaciones
};
