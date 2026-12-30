const socialQueries = require("../queries/social");
const perfilesQueries = require("../queries/perfiles");
const premiumQueries = require("../queries/premium");
const { obtenerEstadoPrivacidad, puedeVerPerfilDescubrimiento } = require("../utils/privacidad");
const { obtenerMapaFotografias } = require("../utils/fotografia");
const mensajesQueries = require("../queries/mensajes");


// Días de ocultación tras retirar un like
const DIAS_OCULTACION = 7;

// Multiplicador del límite diario de likes durante Hot Hour
const MULTIPLICADOR_LIKES_HOT_HOUR = 2;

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

        const id_emisor = Number(req.usuario.id_usuario);
        const id_receptor = Number(req.body?.id_receptor);

        // Validar el receptor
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

        const resultado =
            await socialQueries.ejecutarTransaccion(
                async transaction => {

                    // Bloquear temporalmente las cuentas
                    const usuarios =
                        await socialQueries.bloquearUsuariosLike(
                            id_emisor,
                            id_receptor,
                            transaction
                        );
                    
                    

                    const emisor = usuarios.find(
                        usuario =>
                            Number(usuario.id_usuario) === id_emisor
                    );

                    const receptor = usuarios.find(
                        usuario =>
                            Number(usuario.id_usuario) === id_receptor
                    );

                    // Comprobar el emisor
                    if (!emisor || emisor.estado_cuenta !== "activo" || emisor.rol !== "usuario") {
                        return {
                            status: 403,
                            mensaje: "Tu cuenta no está disponible"
                        };
                    }

                    // Comprobar el receptor
                    if (!receptor || receptor.estado_cuenta !== "activo" || receptor.rol !== "usuario") {
                        return {
                            status: 404,
                            mensaje: "Usuario receptor no encontrado o inactivo"
                        };
                    }

                    // Comprobar bloqueos
                    const bloqueo =
                        await socialQueries.buscarBloqueo(
                            id_emisor,
                            id_receptor,
                            transaction
                        );

                    if (bloqueo) {
                        return {
                            status: 403,
                            mensaje: "No puedes dar like a este usuario"
                        };
                    }

                    // Comprobar si el emisor puede realizar interacciones
                    const privacidad = await obtenerEstadoPrivacidad(id_emisor, transaction);

                    if (!privacidad.puedeExplorar) {
                        return {
                            status: 403,
                            mensaje: "No puedes realizar interacciones con el perfil pausado"
                        };
                    }

                    // Comprobar la privacidad del receptor
                    const puedeInteractuar = await puedeVerPerfilDescubrimiento(id_emisor, id_receptor, transaction);

                    if (!puedeInteractuar) {
                        return {
                            status: 403,
                            mensaje: "Este perfil no está disponible para interacciones"
                        };
                    }

                    // Buscar una interacción anterior
                    const interaccionExistente =
                        await socialQueries.buscarInteraccion(
                            id_emisor,
                            id_receptor,
                            transaction
                        );

                    // Evitar likes duplicados
                    if (interaccionExistente && interaccionExistente.tipo === "LIKE") {
                        return {
                            status: 409,
                            mensaje: "Ya has dado like a este usuario"
                        };
                    }

                    // Obtener los likes disponibles
                    const fecha = obtenerFechaConsumo();

                    const disponibilidad =
                        await calcularLikesDisponibles(
                            id_emisor,
                            fecha,
                            transaction
                        );

                    if (!disponibilidad) {
                        return {
                            status: 409,
                            mensaje: "No existe un plan disponible"
                        };
                    }

                    // Comprobar el límite diario en planes con likes limitados
                    if (!disponibilidad.ilimitados && disponibilidad.restantes <= 0) {
                        return {
                            status: 429,
                            mensaje: "Has alcanzado el límite diario de likes",
                            limite: disponibilidad.limite,
                            likes_restantes: 0
                        };
                    }

                    let nuevoLike;

                    // Actualizar una interacción anterior
                    if (interaccionExistente) {

                        await socialQueries.actualizarInteraccion(
                            interaccionExistente,
                            {
                                tipo: "LIKE",
                                fecha_interaccion: new Date()
                            },
                            transaction
                        );

                        nuevoLike = interaccionExistente;

                    } else {

                        // Crear una nueva interacción
                        nuevoLike =
                            await socialQueries.crearInteraccion({
                                id_emisor,
                                id_receptor,
                                tipo: "LIKE",
                                fecha_interaccion: new Date()
                            }, transaction);
                    }

                    // Registrar el consumo del like
                    const consumo =
                        await socialQueries.registrarConsumoLike(
                            id_emisor,
                            fecha,
                            disponibilidad.consumo,
                            transaction
                        );

                    // Calcular los likes restantes después de registrar el consumo
                    const likes_restantes = disponibilidad.ilimitados
                        ? null
                        : Math.max(0, disponibilidad.limite - consumo.likes_usados);

                    // Buscar un posible like recíproco
                    const likeReciproco =
                        await socialQueries.buscarInteraccion(
                            id_receptor,
                            id_emisor,
                            transaction
                        );

                    if (likeReciproco && likeReciproco.tipo === "LIKE") {

                        const id_usuario1 = Math.min(id_emisor, id_receptor);

                        const id_usuario2 = Math.max(id_emisor, id_receptor);

                       // Obtener, reactivar o crear el match
                        const match = await socialQueries.obtenerOCrearMatch(id_usuario1, id_usuario2, transaction);

                        return {
                            status: 201,
                            mensaje: "¡Es un MATCH!",
                            like: nuevoLike,
                            match,
                            likes_restantes
                        };
                    }

                    return {
                        status: 201,
                        mensaje: "Like registrado correctamente",
                        like: nuevoLike,
                        likes_restantes
                    };
                }
            );

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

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

        // Obtener los identificadores de los otros usuarios
        const idsUsuarios = matchesFiltrados.map(match => {

            return Number(match.id_usuario1) === Number(id)
                ? Number(match.id_usuario2)
                : Number(match.id_usuario1);
        });

        // Obtener los perfiles de los usuarios activos
        const perfiles = await perfilesQueries.obtenerPerfilesPorUsuarios(idsUsuarios);

        // Relacionar cada usuario con su perfil
        const mapaPerfiles = new Map();

        for (const perfil of perfiles) {
            mapaPerfiles.set(Number(perfil.id_usuario), perfil);
        }

        // Obtener los identificadores de los perfiles
        const idsPerfiles = perfiles.map(perfil => perfil.id_perfil);

        // Obtener las fotografías principales
        const mapaFotografias = await obtenerMapaFotografias(idsPerfiles);

        // Obtener los identificadores de los matches
        const idsMatches = matchesFiltrados.map(match => match.id_match);

        // Obtener el resumen de las conversaciones
        const conversaciones = await mensajesQueries.obtenerResumenConversaciones(idsMatches, id);

        // Relacionar cada match con su conversación
        const mapaConversaciones = new Map();

        for (const conversacion of conversaciones) {
            mapaConversaciones.set(String(conversacion.id_match), conversacion);
        }

        // Preparar los matches para el frontend
        const resultado = [];

        for (const match of matchesFiltrados) {

            // Identificar al otro participante
            const id_otro_usuario = Number(match.id_usuario1) === Number(id)
                ? Number(match.id_usuario2)
                : Number(match.id_usuario1);

            // Obtener el perfil correspondiente
            const perfil = mapaPerfiles.get(id_otro_usuario);

            // Excluir usuarios sin perfil disponible
            if (!perfil) {
                continue;
            }

            // Obtener el resumen de la conversación
            const conversacion = mapaConversaciones.get(String(match.id_match));

            // Incorporar los datos del usuario y su conversación
            resultado.push({
                ...match.toJSON(),

                usuario: {
                    id_usuario: perfil.id_usuario,
                    id_perfil: perfil.id_perfil,
                    nombre: perfil.nombre,
                    fotografia_principal: mapaFotografias.get(Number(perfil.id_perfil)) ?? null
                },

                ultimo_mensaje: conversacion?.id_mensaje != null
                    ? {
                        id_mensaje: conversacion.id_mensaje,
                        contenido: conversacion.contenido,
                        id_emisor: conversacion.id_emisor,
                        fecha_envio: conversacion.fecha_envio
                    }
                    : null,

                mensajes_sin_leer: Number(conversacion?.mensajes_sin_leer ?? 0)
            });
        }

        // Ordenar conversaciones por actividad más reciente
        resultado.sort((a, b) => {

            const fechaA = new Date(
                a.ultimo_mensaje?.fecha_envio ?? a.fecha_match
            );

            const fechaB = new Date(
                b.ultimo_mensaje?.fecha_envio ?? b.fecha_match
            );

            return fechaB.getTime() - fechaA.getTime();
        });

        // Evitar almacenar información privada en caché
        res.set("Cache-Control", "no-store");

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al obtener matches:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los matches"
        });
    }
};

// Dar dislike
const darDislike = async (req, res) => {
    try {

        const id_emisor = Number(req.usuario.id_usuario);
        const id_receptor = Number(req.body?.id_receptor);

        // Validar el identificador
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

        const resultado = await socialQueries.ejecutarTransaccion(async (transaction) => {

            // Bloquear temporalmente las cuentas
            const usuarios = await socialQueries.bloquearUsuariosLike(id_emisor, id_receptor, transaction);

            const emisor = usuarios.find(usuario => Number(usuario.id_usuario) === id_emisor);
            const receptor = usuarios.find(usuario => Number(usuario.id_usuario) === id_receptor);

            // Comprobar el emisor
            if (!emisor || emisor.estado_cuenta !== "activo" || emisor.rol !== "usuario") {
                return {
                    status: 403,
                    mensaje: "Tu cuenta no está disponible"
                };
            }

            // Comprobar el receptor
            if (!receptor || receptor.estado_cuenta !== "activo" || receptor.rol !== "usuario") {
                return {
                    status: 404,
                    mensaje: "Usuario receptor no encontrado o inactivo"
                };
            }

            // Comprobar bloqueos
            const bloqueo = await socialQueries.buscarBloqueo(id_emisor, id_receptor, transaction);

            if (bloqueo) {
                return {
                    status: 403,
                    mensaje: "No puedes interactuar con este usuario"
                };
            }

            // Comprobar si existe un match activo
            const matchActivo = await socialQueries.buscarMatchActivo(id_emisor, id_receptor, transaction);

            if (matchActivo) {
                return {
                    status: 409,
                    mensaje: "Debes deshacer el match antes de dar dislike"
                };
            }

            // Comprobar si el emisor puede realizar interacciones
            const privacidad = await obtenerEstadoPrivacidad(id_emisor, transaction);

            if (!privacidad.puedeExplorar) {
                return {
                    status: 403,
                    mensaje: "No puedes realizar interacciones con el perfil pausado"
                };
            }

            // Comprobar la privacidad del receptor
            const puedeInteractuar = await puedeVerPerfilDescubrimiento(id_emisor, id_receptor, transaction);

            if (!puedeInteractuar) {
                return {
                    status: 403,
                    mensaje: "Este perfil no está disponible para interacciones"
                };
            }

            // Buscar una interacción anterior
            const interaccion = await socialQueries.buscarInteraccion(id_emisor, id_receptor, transaction);

            if (interaccion) {

                // Impedir dislikes duplicados
                if (interaccion.tipo === "DISLIKE") {
                    return {
                        status: 409,
                        mensaje: "Ya has dado dislike a este usuario"
                    };
                }

                // Actualizar la interacción existente
                await socialQueries.actualizarInteraccion(interaccion, {
                    tipo: "DISLIKE",
                    fecha_interaccion: new Date()
                }, transaction);

                return {
                    status: 200,
                    mensaje: "Interacción cambiada a dislike correctamente",
                    dislike: interaccion
                };
            }

            // Crear un nuevo dislike
            const nuevoDislike = await socialQueries.crearInteraccion({
                id_emisor,
                id_receptor,
                tipo: "DISLIKE",
                fecha_interaccion: new Date()
            }, transaction);

            return {
                status: 201,
                mensaje: "Dislike registrado correctamente",
                dislike: nuevoDislike
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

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

        const id_emisor = Number(req.usuario.id_usuario);
        const id_receptor = Number(req.params.id_receptor);

        // Validar el identificador
        if (!Number.isSafeInteger(id_receptor) || id_receptor <= 0 || id_emisor === id_receptor) {
            return res.status(400).json({
                mensaje: "ID del receptor no válido"
            });
        }

        const resultado = await socialQueries.ejecutarTransaccion(async (transaction) => {

            // Bloquear temporalmente las cuentas
            const usuarios = await socialQueries.bloquearUsuariosLike(id_emisor, id_receptor, transaction);

            if (usuarios.length !== 2) {
                return {
                    status: 404,
                    mensaje: "Usuario no encontrado"
                };
            }

            // Comprobar bloqueos
            const bloqueo = await socialQueries.buscarBloqueo(id_emisor, id_receptor, transaction);

            if (bloqueo) {
                return {
                    status: 403,
                    mensaje: "No puedes interactuar con este usuario"
                };
            }

            // Buscar la interacción existente
            const interaccion = await socialQueries.buscarInteraccion(id_emisor, id_receptor, transaction);

            if (!interaccion) {
                return {
                    status: 404,
                    mensaje: "No existe ninguna interacción con este usuario"
                };
            }

            // Comprobar que la interacción es un like
            if (interaccion.tipo !== "LIKE") {
                return {
                    status: 409,
                    mensaje: "No tienes un like activo con este usuario"
                };
            }

            // Comprobar si existe un match activo
            const matchActivo = await socialQueries.buscarMatchActivo(id_emisor, id_receptor, transaction);

            if (matchActivo) {
                return {
                    status: 409,
                    mensaje: "Debes deshacer el match antes de retirar el like"
                };
            }

            // Marcar la interacción como retirada
            await socialQueries.actualizarInteraccion(interaccion, {
                tipo: "RETIRADO",
                fecha_interaccion: new Date()
            }, transaction);

            return {
                status: 200,
                mensaje: "Like retirado correctamente",
                interaccion
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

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

        // Buscar el match para identificar a los participantes
        const matchInicial = await socialQueries.buscarMatchPorId(id_match);

        if (!matchInicial) {
            return res.status(404).json({
                mensaje: "Match no encontrado"
            });
        }

        // Comprobar que pertenece al match
        if (matchInicial.id_usuario1 !== id_usuario && matchInicial.id_usuario2 !== id_usuario) {
            return res.status(403).json({
                mensaje: "No perteneces a este match"
            });
        }

        // Iniciar una transacción
        const resultado = await socialQueries.ejecutarTransaccion(async (t) => {

            // Bloquear primero las filas de ambos usuarios
            const usuarios = await socialQueries.bloquearUsuariosLike(matchInicial.id_usuario1, matchInicial.id_usuario2, t);

            if (usuarios.length !== 2) {
                return {
                    status: 404,
                    mensaje: "Alguno de los usuarios no existe"
                };
            }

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

        // Comprobar si el usuario puede acceder al descubrimiento
        const privacidad = await obtenerEstadoPrivacidad(id_usuario);

        if (!privacidad.puedeExplorar) {
            return res.status(403).json({
                mensaje: "Debes activar el descubrimiento o el modo discreto para explorar perfiles"
            });
        }

        // Obtener los filtros avanzados solicitados
        const { ciudad, tipo_relacion, id_interes } = req.query;

        // Comprobar si se ha solicitado algún filtro avanzado
        const utilizaFiltrosAvanzados = ciudad !== undefined || tipo_relacion !== undefined || id_interes !== undefined;

        // Comprobar que el plan permite utilizar filtros avanzados
        if (utilizaFiltrosAvanzados) {

            const datosPlan =
                await premiumQueries.obtenerPlanUsuario(
                    id_usuario
                );
    
            if (!datosPlan || !datosPlan.plan.filtros_avanzados) {
                return res.status(403).json({
                    mensaje: "Tu plan no incluye los filtros avanzados"
                });
            }

            // Validar la ciudad
            if (ciudad !== undefined && (typeof ciudad !== "string" || !ciudad.trim() || ciudad.length > 100)) {
                return res.status(400).json({
                    mensaje: "Ciudad no válida"
                });
            }

            // Validar el tipo de relación
            if (tipo_relacion !== undefined && (typeof tipo_relacion !== "string" || !tipo_relacion.trim() || tipo_relacion.length > 50)) {
                return res.status(400).json({
                    mensaje: "Tipo de relación no válido"
                });
            }

            // Validar el identificador del interés
            if (id_interes !== undefined && (typeof id_interes !== "string" || !/^[1-9]\d*$/.test(id_interes) || Number(id_interes) > 4294967295)) {
                return res.status(400).json({
                    mensaje: "Identificador de interés no válido"
                });
            }

            // Comprobar que el interés existe en el catálogo
            if (id_interes !== undefined) {

                const interes =
                    await perfilesQueries.buscarInteresPorId(
                        Number(id_interes)
                    );

                if (!interes) {
                    return res.status(404).json({
                        mensaje: "El interés indicado no existe"
                    });
                }
            }
        }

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

        // 5. Obtener los usuarios visibles públicamente
        const configuraciones = await socialQueries.obtenerConfiguracionesVisibles(idsActivos);

        const idsVisibles = new Set(
            configuraciones.map(configuracion => Number(configuracion.id_usuario))
        );

        // Obtener los likes recibidos de posibles candidatos
        const likesRecibidos = await socialQueries.obtenerLikesRecibidos(id_usuario, idsActivos);

        // Incorporar los perfiles discretos autorizados
        for (const like of likesRecibidos) {

            const id_emisor = Number(like.id_emisor);

            if (idsVisibles.has(id_emisor)) {
                continue;
            }

            const puedeVer = await puedeVerPerfilDescubrimiento(id_usuario, id_emisor);

            if (puedeVer) {
                idsVisibles.add(id_emisor);
            }
        }

        // 6. Obtener los perfiles disponibles
        const perfiles = await socialQueries.obtenerPerfilesVisibles([...idsVisibles]);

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

        // 8. Aplicar los filtros avanzados solicitados
        // Filtrar por ciudad
        if (ciudad !== undefined) {

            perfilesRecomendados = perfilesRecomendados.filter(perfil =>
                perfil.ciudad.trim().toLowerCase() ===
                ciudad.trim().toLowerCase()
            );
        }

        // Filtrar por tipo de relación
        if (tipo_relacion !== undefined) {

            perfilesRecomendados = perfilesRecomendados.filter(perfil =>
                perfil.tipo_relacion.trim().toLowerCase() ===
                tipo_relacion.trim().toLowerCase()
            );
        }

        // Filtrar por interés
        if (id_interes !== undefined) {

            const idsPerfilesInteres =
                await socialQueries.obtenerIdsPerfilesPorInteres(
                    Number(id_interes)
                );

            // Crear un conjunto con los perfiles que tienen el interés
            const perfilesConInteres = new Set(idsPerfilesInteres);

            perfilesRecomendados = perfilesRecomendados.filter(perfil =>
                perfilesConInteres.has(perfil.id_perfil)
            );
        }
        
        // 9. Priorizar los perfiles con Hot Hour activo
        const perfilesHotHour = [];
        const perfilesNormales = [];

        console.log("Orden inicial:", perfilesRecomendados.map(p => p.id_usuario));

        for (const perfil of perfilesRecomendados) {

            // Comprobar si el perfil tiene Hot Hour vigente
            const hotHourActivo =
                await premiumQueries.tieneServicioActivo(
                    perfil.id_usuario,
                    "HOT_BOOST"
                );

            console.log("Usuario:", perfil.id_usuario, "| Hot Hour:", hotHourActivo);

            // Separar los perfiles según su prioridad
            if (hotHourActivo) {
                perfilesHotHour.push(perfil);
            } else {
                perfilesNormales.push(perfil);
            }
        }

        // Colocar primero los perfiles con Hot Hour activo
        perfilesRecomendados = [...perfilesHotHour, ...perfilesNormales];

        // Colocar primero los perfiles con Hot Hour activo
        perfilesRecomendados = [...perfilesHotHour, ...perfilesNormales];

        // 10. Obtener los identificadores de los perfiles recomendados
        const idsPerfiles = perfilesRecomendados.map(perfil => perfil.id_perfil);

        // 11. Obtener las fotografías principales en una única consulta
        const mapaFotografias = await obtenerMapaFotografias(idsPerfiles);

        // 12. Preparar los datos para el frontend
        const resultado = perfilesRecomendados.map(perfil => {

            const datos = perfil.toJSON();

            // Calcular la edad del usuario
            datos.edad = calcularEdad(datos.fecha_nacimiento);

            // Incorporar la fotografía principal
            datos.fotografia_principal = mapaFotografias.get(Number(datos.id_perfil)) ?? null;

            // Evitar mostrar la fecha de nacimiento completa
            delete datos.fecha_nacimiento;

            return datos;
        });

        // Evitar almacenar recomendaciones privadas en caché
        res.set("Cache-Control", "no-store");

        return res.status(200).json(resultado);

    } catch (error) {
        console.error("Error al obtener recomendaciones:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los perfiles recomendados"
        });
    }
};

//agregamos estas dos nuevas funciones auxiliares que utilizan las queries de planes

// Obtener la fecha actual utilizando el horario español peninsular
const obtenerFechaConsumo = () => {

    const partes = new Intl.DateTimeFormat("es-ES", {
        timeZone: "Europe/Madrid",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).formatToParts(new Date());

    const obtenerParte = tipo =>
        partes.find(parte => parte.type === tipo).value;

    return `${obtenerParte("year")}-${obtenerParte("month")}-${obtenerParte("day")}`;
};

// Obtener el límite y consumo diario del usuario
const calcularLikesDisponibles = async (id_usuario, fecha, transaction) => {

    const datosPlan =
        await premiumQueries.obtenerPlanUsuario(
            id_usuario,
            transaction
        );

    if (!datosPlan) {
        return null;
    }

//Consultar el consumo diario 
    const consumo =
        await socialQueries.buscarConsumoLikes(
            id_usuario,
            fecha,
            transaction
        );
    const usados = consumo
        ? Number(consumo.likes_usados)
        : 0;
// Comprobar si el usuario tiene Hot Hour vigente
    const hotHourActivo =
        await premiumQueries.tieneServicioActivo(
            id_usuario,
            "HOT_BOOST",
            transaction
        );

    // Comprobar si el plan tiene likes ilimitados
    const ilimitados = datosPlan.plan.likes_diarios === null;

    // Obtener el límite original del plan
    const limiteBase = ilimitados
        ? null
        : Number(datosPlan.plan.likes_diarios);

    // Ampliar el límite durante Hot Hour
    const limite = ilimitados
        ? null
        : limiteBase * (hotHourActivo ? MULTIPLICADOR_LIKES_HOT_HOUR : 1);

    // Calcular los likes restantes
    const restantes = ilimitados ? null : Math.max(0, limite - usados);

    return {
        plan: datosPlan.plan.nombre,
        limiteBase,
        limite,
        ilimitados,
        hotHourActivo,
        usados,
        restantes,
        consumo
    };
};

// Consultar el consumo y límite diario de likes
const obtenerLimiteLikes = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;
        const fecha = obtenerFechaConsumo();
        
        // Obtener el límite vigente y el consumo diario
        const disponibilidad =
            await calcularLikesDisponibles(
                id_usuario,
                fecha
            );

        if (!disponibilidad) {
            return res.status(409).json({
                mensaje: "No existe un plan disponible"
            });
        }

        return res.status(200).json({
            fecha,
            plan: disponibilidad.plan,
            likes_diarios_base: disponibilidad.limiteBase,
            likes_diarios: disponibilidad.limite,
            likes_ilimitados: disponibilidad.ilimitados,
            hot_hour_activo: disponibilidad.hotHourActivo,
            likes_usados: disponibilidad.usados,
            likes_restantes: disponibilidad.restantes
        });

    } catch (error) {

        console.error("Error al consultar límite:", error);

        return res.status(500).json({
            mensaje: "Error al consultar el límite de likes"
        });
    }
};

// Consultar el estado y la caducidad de Hot Hour
const obtenerEstadoHotHour = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;

        // Recuperar las activaciones vigentes de Hot Hour
        const activaciones =
            await premiumQueries.obtenerActivacionesVigentes(
                id_usuario,
                "HOT_BOOST"
            );

        // Seleccionar la activación con mayor duración
        const activacion = activaciones.length > 0
            ? activaciones[activaciones.length - 1]
            : null;

        return res.status(200).json({
            activo: activacion !== null,
            fin: activacion ? activacion.fin : null
        });

    } catch (error) {

        console.error("Error al consultar Hot Hour:", error);

        return res.status(500).json({
            mensaje: "Error al consultar el estado de Hot Hour"
        });
    }
};

module.exports = {
    darLike,
    darDislike,
    obtenerMatches,
    retirarLike,
    deshacerMatch,
    obtenerRecomendaciones,
    obtenerFechaConsumo,
    calcularLikesDisponibles,
    obtenerLimiteLikes,
    obtenerEstadoHotHour
};
