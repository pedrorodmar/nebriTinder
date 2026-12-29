const ciegasQueries = require("../queries/ciegas");
const socialQueries = require("../queries/social");
const perfilesQueries = require("../queries/perfiles");
const premiumQueries = require("../queries/premium");

// Usuarios esperando una conexión a ciegas
const colaEspera = new Map();

// Tiempo máximo de espera: 5 minutos
const TIEMPO_ESPERA = 5 * 60 * 1000;

const MINIMO_PREGUNTAS_REVELACION = 1;

// Evitar emparejamientos simultáneos en el servidor local
let procesando = false;


// Obtener los datos públicos del participante revelado
const obtenerPerfilRevelado = async (id_usuario, transaction) => {

    // Obtener el perfil del participante
    const perfil = await perfilesQueries.buscarPerfilPorUsuario(id_usuario, transaction);

    if (!perfil) {
        return null;
    }

    // Obtener la fotografía principal
    const fotografia = await perfilesQueries.buscarFotografiaPrincipal(
        perfil.id_perfil,
        transaction
    );

    // Comprobar que la fotografía está aprobada y disponible
    const fotografiaDisponible =
        fotografia &&
        fotografia.estado_moderacion === "aprobada" &&
        fotografia.public_id;

    // Preparar los datos para el frontend
    return {
        id_perfil: perfil.id_perfil,
        id_usuario: perfil.id_usuario,
        nombre: perfil.nombre,
        fotografia_principal: fotografiaDisponible
            ? `/api/fotografias/${fotografia.id_foto}/imagen`
            : null
    };
};

// Obtener las preguntas activas
const obtenerPreguntas = async (req, res) => {
    try {
        const preguntas =
            await ciegasQueries.obtenerPreguntasActivas();

        return res.status(200).json(preguntas);

    } catch (error) {
        console.error("Error al obtener preguntas:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las preguntas"
        });
    }
};

const calcularEdad = (fecha_nacimiento) => {

    const nacimiento = new Date(fecha_nacimiento);
    const hoy = new Date();

    let edad = hoy.getFullYear() - nacimiento.getUTCFullYear();

    const mes = hoy.getMonth() - nacimiento.getUTCMonth();

    if (
        mes < 0 ||
        (mes === 0 && hoy.getDate() < nacimiento.getUTCDate())
    ) {
        edad--;
    }

    return edad;
};

const cumplePreferencias = (perfil, preferencias) => {

    const edad = calcularEdad(perfil.fecha_nacimiento);

    if (!Number.isFinite(edad) || edad < 18) {
        return false;
    }

    if (!preferencias) {
        return true;
    }

    if (
        edad < preferencias.edad_minima ||
        edad > preferencias.edad_maxima
    ) {
        return false;
    }

    if (
        preferencias.genero_buscado !== "todos" &&
        preferencias.genero_buscado !== perfil.genero
    ) {
        return false;
    }

    // Pendiente de implementar el cálculo de distancia
    if (preferencias.distancia_maxima_km != null) {
        return false;
    }

    return true;
};

const obtenerDatosParticipante = async (id_usuario) => {

    const usuario = await socialQueries.buscarUsuario(id_usuario);

    if (!usuario || usuario.estado_cuenta !== "activo") {
        return null;
    }

    const perfil = await perfilesQueries.buscarPerfilPorUsuario(
        id_usuario
    );

    if (!perfil) {
        return null;
    }

    const configuraciones =
        await socialQueries.obtenerConfiguracionesVisibles(
            [id_usuario]
        );

    if (configuraciones.length === 0) {
        return null;
    }

    const preferencias =
        await perfilesQueries.buscarPreferenciasPorUsuario(
            id_usuario
        );

    return {
        perfil,
        preferencias
    };
};

const comprobarAccesoSesion = async (sesion, id_usuario, transaction) => {

    if (!sesion) {
        return {
            status: 404,
            mensaje: "La sesión no existe"
        };
    }

    if (
        sesion.id_usuario1 !== id_usuario &&
        sesion.id_usuario2 !== id_usuario
    ) {
        return {
            status: 403,
            mensaje: "No perteneces a esta sesión"
        };
    }

    if (sesion.estado !== "En proceso") {
        return {
            status: 409,
            mensaje: "La sesión ya no está activa"
        };
    }

const bloqueo = await socialQueries.buscarBloqueo(sesion.id_usuario1, sesion.id_usuario2, transaction);

    if (bloqueo) {
        return {
            status: 403,
            mensaje: "No puedes participar en esta sesión"
        };
    }

    return null;
};

// Obtener la sesión activa del usuario autenticado
const obtenerSesionActiva = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const sesion =
            await ciegasQueries.buscarSesionActivaPorUsuario(
                id_usuario
            );

        if (!sesion) {
            return res.status(200).json({
                sesionActiva: false
            });
        }

        return res.status(200).json({
            sesionActiva: true,
            datos: {
                id_sesion: sesion.id_sesion,
                estado: sesion.estado,
                fecha_inicio: sesion.fecha_inicio
            }
        });

    } catch (error) {
        console.error("Error al obtener sesión activa:", error);

        return res.status(500).json({
            mensaje: "Error al obtener la sesión activa"
        });
    }
};

const crearSesion = async (req, res) => {

    if (procesando) {
        return res.status(409).json({
            mensaje: "Hay un emparejamiento en proceso. Inténtalo nuevamente"
        });
    }

    procesando = true;

    try {

        const id_usuario = Number(req.usuario.id_usuario);

        // Comprobar si ya tiene una sesión activa
        const sesionActiva =
            await ciegasQueries.buscarSesionActivaPorUsuario(
                id_usuario
            );

        if (sesionActiva) {
            colaEspera.delete(id_usuario);

            return res.status(409).json({
                mensaje: "Ya tienes una sesión activa",
                id_sesion: sesionActiva.id_sesion
            });
        }

        // Comprobar que dispone de sesiones del plan o créditos adicionales
        const disponibilidad =
            await calcularSesionesDisponibles(
                id_usuario,
                obtenerMesConsumo()
            );

        if (disponibilidad.total <= 0) {

            colaEspera.delete(id_usuario);

            return res.status(403).json({
                mensaje: "No tienes sesiones a ciegas disponibles"
            });
        }

        // Obtener perfil y preferencias
        const datosUsuario =
            await obtenerDatosParticipante(id_usuario);

        if (!datosUsuario) {
            return res.status(403).json({
                mensaje: "No tienes un perfil disponible para conexión a ciegas"
            });
        }

        // Comprobar edad mínima y distancia pendiente
        if (!cumplePreferencias(datosUsuario.perfil, null)) {
            return res.status(403).json({
                mensaje: "No cumples los requisitos de edad"
            });
        }

        if (
            datosUsuario.preferencias &&
            datosUsuario.preferencias.distancia_maxima_km != null
        ) {
            return res.status(409).json({
                mensaje: "El filtro de distancia todavía no está disponible"
            });
        }

        // Eliminar usuarios cuyo tiempo de espera haya expirado
        for (const [id, fecha] of colaEspera) {

            if (Date.now() - fecha >= TIEMPO_ESPERA) {
                colaEspera.delete(id);
            }
        }

        // Si ya está esperando, no duplicarlo
        if (colaEspera.has(id_usuario)) {
            return res.status(202).json({
                mensaje: "Sigues esperando una conexión",
                enEspera: true
            });
        }

        // Buscar un participante compatible
        for (const [id_candidato] of colaEspera) {

            if (id_candidato === id_usuario) {
                continue;
            }

            // Comprobar si el candidato ya tiene sesión
            const sesionCandidato =
                await ciegasQueries.buscarSesionActivaPorUsuario(
                    id_candidato
                );

            if (sesionCandidato) {
                colaEspera.delete(id_candidato);
                continue;
            }

            // Comprobar bloqueos
            const bloqueo = await socialQueries.buscarBloqueo(
                id_usuario,
                id_candidato
            );

            if (bloqueo) {
                continue;
            }

            // Evitar emparejar usuarios que ya tienen match
            const match = await socialQueries.buscarMatchActivo(
                id_usuario,
                id_candidato
            );

            if (match) {
                continue;
            }

            // Obtener los datos del candidato
            const datosCandidato =
                await obtenerDatosParticipante(id_candidato);

            if (!datosCandidato) {
                colaEspera.delete(id_candidato);
                continue;
            }

            // Comprobar compatibilidad mutua
            const compatible1 = cumplePreferencias(
                datosCandidato.perfil,
                datosUsuario.preferencias
            );

            const compatible2 = cumplePreferencias(
                datosUsuario.perfil,
                datosCandidato.preferencias
            );

            if (!compatible1 || !compatible2) {
                continue;
            }

            // Crear sesión y consumir una sesión del plan o un crédito
            const sesion =
                await socialQueries.ejecutarTransaccion(
                    async transaction => {

                        // Bloquear temporalmente las cuentas
                        const usuarios =
                            await socialQueries.bloquearUsuariosLike(
                                id_candidato,
                                id_usuario,
                                transaction
                            );

                        if (usuarios.length !== 2 || usuarios.some(usuario => usuario.estado_cuenta !== "activo" || usuario.rol !== "usuario")) {
                            return null;
                        }

                        // Volver a comprobar las sesiones activas
                        const sesion1 =
                            await ciegasQueries.buscarSesionActivaPorUsuario(
                                id_candidato,
                                transaction
                            );

                        const sesion2 =
                            await ciegasQueries.buscarSesionActivaPorUsuario(
                                id_usuario,
                                transaction
                            );

                        if (sesion1 || sesion2) {
                            return null;
                        }

                        // Volver a comprobar los bloqueos
                        const bloqueo =
                            await socialQueries.buscarBloqueo(
                                id_candidato,
                                id_usuario,
                                transaction
                            );

                        if (bloqueo) {
                            return null;
                        }

                        // Comprobar que no existe un match activo
                        const match =
                            await socialQueries.buscarMatchActivo(
                                id_candidato,
                                id_usuario,
                                transaction
                            );

                        if (match) {
                            return null;
                        }

                        const mes = obtenerMesConsumo();

                        // Comprobar disponibilidad del primer participante
                        const disponibilidadCandidato =
                            await calcularSesionesDisponibles(
                                id_candidato,
                                mes,
                                transaction
                            );

                        // Comprobar disponibilidad del segundo participante
                        const disponibilidadUsuario =
                            await calcularSesionesDisponibles(
                                id_usuario,
                                mes,
                                transaction
                            );

                        if (disponibilidadCandidato.total <= 0 || disponibilidadUsuario.total <= 0) {
                            return null;
                        }

                        let activacionCandidato = null;
                        let mes_consumo_plan = null;

                        // Priorizar las sesiones incluidas en el plan
                        if (disponibilidadCandidato.restantes > 0) {

                            mes_consumo_plan = mes;

                        } else {

                            // Buscar un crédito adicional disponible
                            activacionCandidato =
                                await ciegasQueries.buscarActivacionDisponible(
                                    id_candidato,
                                    transaction
                                );

                            if (!activacionCandidato) {
                                return null;
                            }
                        }

                        // Crear la sesión a ciegas
                        const nuevaSesion =
                            await ciegasQueries.crearSesion({
                                id_usuario1: id_candidato,
                                id_usuario2: id_usuario,
                                fecha_inicio: new Date(),
                                fecha_fin: null,
                                estado: "En proceso",
                                aceptar_revelar1: false,
                                aceptar_revelar2: false,
                                id_activacion_consumida: activacionCandidato
                                    ? activacionCandidato.id_activacion
                                    : null,
                                mes_consumo_plan
                            }, transaction);

                        // Consumir un crédito adicional si procede
                        if (activacionCandidato) {

                            const creditosUsados = Number(activacionCandidato.creditos_usados) + 1;

                            const estado = creditosUsados >= activacionCandidato.creditos_total
                                ? "consumida"
                                : "activa";

                            await ciegasQueries.actualizarActivacion(
                                activacionCandidato,
                                {
                                    creditos_usados: creditosUsados,
                                    estado
                                },
                                transaction
                            );
                        }

                        return nuevaSesion;
                    }
                );

            if (!sesion) {
                continue;
            }

            // Eliminar de la cola a ambos usuarios
            colaEspera.delete(id_candidato);
            colaEspera.delete(id_usuario);

            return res.status(201).json({
                mensaje: "¡Conexión a ciegas encontrada!",
                enEspera: false,
                datos: {
                    id_sesion: sesion.id_sesion,
                    fecha_inicio: sesion.fecha_inicio,
                    estado: sesion.estado
                }
            });
        }

        // Si no hay candidatos, añadir al usuario a la cola
        colaEspera.set(id_usuario, Date.now());

        return res.status(202).json({
            mensaje: "Buscando una conexión compatible",
            enEspera: true
        });

    } catch (error) {

        console.error("Error al crear sesión a ciegas:", error);

        return res.status(500).json({
            mensaje: "Error al crear la sesión a ciegas"
        });

    } finally {
        procesando = false;
    }
};

const cancelarEspera = async (req, res) => {

    if (procesando) {
        return res.status(409).json({
            mensaje: "Hay un emparejamiento en proceso. Inténtalo nuevamente"
        });
    }

    const id_usuario = Number(req.usuario.id_usuario);

    if (!colaEspera.has(id_usuario)) {
        return res.status(404).json({
            mensaje: "No estás en la cola de espera"
        });
    }

    colaEspera.delete(id_usuario);

    return res.status(200).json({
        mensaje: "Has abandonado la cola de espera"
    });
};

const registrarRespuesta = async (req, res) => {

    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const id_sesion = Number(req.params.id_sesion);

        const { id_pregunta, respuesta } = req.body || {};

        // Validar el identificador de sesión
        if (!Number.isSafeInteger(id_sesion) || id_sesion <= 0) {
            return res.status(400).json({
                mensaje: "Identificador de sesión incorrecto"
            });
        }

        // Validar el identificador de pregunta
        if (
            !Number.isSafeInteger(id_pregunta) ||
            id_pregunta <= 0
        ) {
            return res.status(400).json({
                mensaje: "Identificador de pregunta incorrecto"
            });
        }

        // Validar la respuesta
        if (
            typeof respuesta !== "string" ||
            respuesta.trim().length === 0 ||
            respuesta.trim().length > 1000
        ) {
            return res.status(400).json({
                mensaje: "La respuesta debe tener entre 1 y 1000 caracteres"
            });
        }

        // Obtener la sesión antes de iniciar la transacción
        const sesionInicial = await ciegasQueries.buscarSesionPorId(id_sesion);

        const errorInicial = await comprobarAccesoSesion(sesionInicial, id_usuario);

        if (errorInicial) {
            return res.status(errorInicial.status).json({
                mensaje: errorInicial.mensaje
            });
        }

        const resultado =
            await socialQueries.ejecutarTransaccion(
                async (transaction) => {

                    // Bloquear las filas de ambos participantes
                    const usuarios = await socialQueries.bloquearUsuariosLike(sesionInicial.id_usuario1, sesionInicial.id_usuario2, transaction);

                    if (usuarios.length !== 2 || usuarios.some(usuario => usuario.estado_cuenta !== "activo")) {
                        return {
                            status: 403,
                            mensaje: "Alguno de los participantes no está disponible"
                        };
                    }

                    // Buscar y bloquear la sesión
                    const sesion =
                        await ciegasQueries.buscarSesionParaActualizar(
                            id_sesion,
                            transaction
                        );

                    // Comprobar acceso
                    const errorAcceso = await comprobarAccesoSesion(sesion, id_usuario, transaction);

                    if (errorAcceso) {
                        return errorAcceso;
                    }

                    // Buscar la pregunta
                    const pregunta =
                        await ciegasQueries.buscarPreguntaPorId(
                            id_pregunta
                        );

                    if (!pregunta || !pregunta.activa) {
                        return {
                            status: 404,
                            mensaje: "La pregunta no está disponible"
                        };
                    }

                    // Comprobar si ya ha respondido
                    const respuestaExistente =
                        await ciegasQueries.buscarRespuesta(
                            id_sesion,
                            id_pregunta,
                            id_usuario,
                            transaction
                        );

                    if (respuestaExistente) {
                        return {
                            status: 409,
                            mensaje: "Ya has respondido a esta pregunta"
                        };
                    }

                    // Registrar la respuesta
                    const nuevaRespuesta =
                        await ciegasQueries.crearRespuesta({
                            id_sesion,
                            id_pregunta,
                            id_usuario,
                            respuesta: respuesta.trim(),
                            fecha_respuesta: new Date()
                        }, transaction);

                    return {
                        status: 201,
                        mensaje: "Respuesta registrada correctamente",
                        datos: {
                            id_respuesta: nuevaRespuesta.id_respuesta,
                            id_pregunta: nuevaRespuesta.id_pregunta,
                            respuesta: nuevaRespuesta.respuesta,
                            fecha_respuesta:
                                nuevaRespuesta.fecha_respuesta
                        }
                    };
                }
            );

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "Ya has respondido a esta pregunta"
            });
        }

        console.error("Error al registrar respuesta:", error);

        return res.status(500).json({
            mensaje: "Error al registrar la respuesta"
        });
    }
};

const obtenerRespuestas = async (req, res) => {

    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const id_sesion = Number(req.params.id_sesion);

        // Validar el identificador de sesión
        if (!Number.isSafeInteger(id_sesion) || id_sesion <= 0) {
            return res.status(400).json({
                mensaje: "Identificador de sesión incorrecto"
            });
        }

        // Buscar la sesión
        const sesion = await ciegasQueries.buscarSesionPorId(
            id_sesion
        );

        // Comprobar acceso
        const errorAcceso = await comprobarAccesoSesion(
            sesion,
            id_usuario
        );

        if (errorAcceso) {
            return res.status(errorAcceso.status).json({
                mensaje: errorAcceso.mensaje
            });
        }

        // Obtener todas las respuestas
        const respuestas =
            await ciegasQueries.obtenerRespuestasSesion(
                id_sesion
            );

        // Obtener el identificador del otro participante
        const id_pareja =
            sesion.id_usuario1 === id_usuario
                ? sesion.id_usuario2
                : sesion.id_usuario1;

        // Separar las respuestas
        const misRespuestas = respuestas.filter(
            respuesta => respuesta.id_usuario === id_usuario
        );

        const respuestasPareja = respuestas.filter(
            respuesta => respuesta.id_usuario === id_pareja
        );

        // Preguntas que ya he respondido
        const preguntasRespondidas = new Set(
            misRespuestas.map(
                respuesta => respuesta.id_pregunta
            )
        );

        // Mostrar únicamente las respuestas de la pareja
        // a preguntas que también he respondido
        const respuestasVisibles = respuestasPareja.filter(
            respuesta => preguntasRespondidas.has(
                respuesta.id_pregunta
            )
        );

        // Eliminar datos que puedan identificar al usuario
        const formatearRespuesta = respuesta => ({
            id_pregunta: respuesta.id_pregunta,
            respuesta: respuesta.respuesta,
            fecha_respuesta: respuesta.fecha_respuesta
        });

        return res.status(200).json({
            id_sesion,
            misRespuestas: misRespuestas.map(
                formatearRespuesta
            ),
            respuestasPareja: respuestasVisibles.map(
                formatearRespuesta
            )
        });

    } catch (error) {

        console.error("Error al obtener respuestas:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las respuestas"
        });
    }
};

// Obtener el número de preguntas respondidas por ambos usuarios
const contarPreguntasCompartidas = async (
    sesion,
    transaction
) => {

    const respuestas =
        await ciegasQueries.obtenerPreguntasRespondidas(
            sesion.id_sesion,
            transaction
        );

    const preguntasUsuario1 = respuestas
        .filter(respuesta =>
            Number(respuesta.id_usuario) ===
            Number(sesion.id_usuario1)
        )
        .map(respuesta => Number(respuesta.id_pregunta));

    const preguntasUsuario2 = respuestas
        .filter(respuesta =>
            Number(respuesta.id_usuario) ===
            Number(sesion.id_usuario2)
        )
        .map(respuesta => Number(respuesta.id_pregunta));

    const preguntasCompartidas = preguntasUsuario1.filter(
        pregunta => preguntasUsuario2.includes(pregunta)
    );

    return new Set(preguntasCompartidas).size;
};

// Comprobar que ambos participantes pueden continuar
const participantesDisponibles = async (
    sesion,
    transaction
) => {

    const participantes =
        await ciegasQueries.obtenerParticipantesSesion(
            sesion.id_usuario1,
            sesion.id_usuario2,
            transaction
        );

    if (
        participantes.length !== 2 ||
        participantes.some(
            usuario => usuario.estado_cuenta !== "activo"
        )
    ) {
        return false;
    }

    const bloqueo =
        await ciegasQueries.buscarBloqueoSesion(
            sesion.id_usuario1,
            sesion.id_usuario2,
            transaction
        );

    return !bloqueo;
};

// Gestionar una operación sobre una sesión a ciegas
const gestionarSesionCiegas = async (req, res, operacion) => {

    const id_sesion = Number(req.params.id_sesion);
    const id_usuario = Number(req.usuario.id_usuario);

    if (
        !Number.isSafeInteger(id_sesion) ||
        id_sesion <= 0
    ) {
        return res.status(400).json({
            mensaje: "Identificador de sesión incorrecto"
        });
    }

    try {

        // Buscar la sesión para identificar a los participantes
        const sesionInicial = await ciegasQueries.buscarSesionPorId(id_sesion);

        if (!sesionInicial) {
            return res.status(404).json({
                mensaje: "Sesión no encontrada"
            });
        }

        // Comprobar que el usuario pertenece a la sesión
        if (Number(sesionInicial.id_usuario1) !== id_usuario && Number(sesionInicial.id_usuario2) !== id_usuario) {
            return res.status(403).json({
                mensaje: "No perteneces a esta sesión"
            });
        }

        const resultado =
            await socialQueries.ejecutarTransaccion(
                async transaction => {
                    
                    // Bloquear primero las filas de los participantes
                    const usuarios = await socialQueries.bloquearUsuariosLike(sesionInicial.id_usuario1, sesionInicial.id_usuario2, transaction);

                    if (usuarios.length !== 2) {
                        return {
                            status: 404,
                            mensaje: "Alguno de los participantes no existe"
                        };
                    }

                    const sesion =
                        await ciegasQueries.buscarSesionParaActualizar(
                            id_sesion,
                            transaction
                        );

                    if (!sesion) {
                        return {
                            status: 404,
                            mensaje: "Sesión no encontrada"
                        };
                    }

                    const esUsuario1 =
                        Number(sesion.id_usuario1) === id_usuario;

                    const esUsuario2 =
                        Number(sesion.id_usuario2) === id_usuario;

                    if (!esUsuario1 && !esUsuario2) {
                        return {
                            status: 403,
                            mensaje: "No perteneces a esta sesión"
                        };
                    }

                    return await operacion(
                        sesion,
                        esUsuario1,
                        transaction
                    );
                }
            );

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        console.error("Error en sesión a ciegas:", error);

        return res.status(500).json({
            mensaje: "Error al gestionar la sesión"
        });
    }
};

// Aceptar la revelación de identidades
const revelarIdentidad = async (req, res) => {

    if (!req.body || req.body.aceptar !== true) {

        return res.status(400).json({
            mensaje: "Debes aceptar expresamente la revelación"
        });
    }

    return gestionarSesionCiegas(
        req,
        res,
        async (sesion, esUsuario1, transaction) => {

            if (sesion.estado !== "En proceso") {
                return {
                    status: 409,
                    mensaje: "La sesión ya ha finalizado"
                };
            }

            const disponibles =
                await participantesDisponibles(
                    sesion,
                    transaction
                );

            if (!disponibles) {
                return {
                    status: 403,
                    mensaje: "La sesión no está disponible"
                };
            }

            const preguntasCompartidas =
                await contarPreguntasCompartidas(
                    sesion,
                    transaction
                );

            if (
                preguntasCompartidas <
                MINIMO_PREGUNTAS_REVELACION
            ) {
                return {
                    status: 409,
                    mensaje: "No habéis respondido suficientes preguntas en común"
                };
            }

            // Registrar la aceptación del participante
            if (esUsuario1) {

                await ciegasQueries.actualizarSesion(
                    sesion,
                    {
                        aceptar_revelar1: true
                    },
                    transaction
                );

            } else {

                await ciegasQueries.actualizarSesion(
                    sesion,
                    {
                        aceptar_revelar2: true
                    },
                    transaction
                );
            }

            // Comprobar si ambos han aceptado
            if (
                !sesion.aceptar_revelar1 ||
                !sesion.aceptar_revelar2
            ) {
                return {
                    status: 200,
                    mensaje: "Esperando la aceptación del otro participante",
                    id_sesion: sesion.id_sesion,
                    revelada: false
                };
            }

            // Obtener, reactivar o crear el match
            const match = await socialQueries.obtenerOCrearMatch(sesion.id_usuario1, sesion.id_usuario2, transaction);

            // Finalizar la sesión
            await ciegasQueries.actualizarSesion(
                sesion,
                {
                    estado: "Terminado",
                    fecha_fin: new Date()
                },
                transaction
            );

            const id_usuario_revelado = esUsuario1
                ? sesion.id_usuario2
                : sesion.id_usuario1;

            // Obtener los datos del participante tras la aceptación mutua
            const perfil_revelado = await obtenerPerfilRevelado(id_usuario_revelado, transaction);

            return {
                status: 200,
                mensaje: "¡Ambos habéis aceptado! Se ha generado un match",
                id_sesion: sesion.id_sesion,
                revelada: true,
                id_match: match.id_match,
                id_usuario_revelado,
                perfil_revelado
            };
        }
    );
};

// Consultar el estado y resultado de una sesión
const obtenerEstadoSesion = async (req, res) => {

    return gestionarSesionCiegas(
        req,
        res,
        async (sesion, esUsuario1, transaction) => {

            const datos = {
                id_sesion: sesion.id_sesion,
                estado: sesion.estado,
                has_aceptado: Boolean(
                    esUsuario1
                        ? sesion.aceptar_revelar1
                        : sesion.aceptar_revelar2
                ),
                revelada: false
            };

            // Una sesión cancelada nunca revela identidades
            if (sesion.estado === "Cancelado") {
                return {
                    status: 200,
                    ...datos
                };
            }

            const disponibles =
                await participantesDisponibles(
                    sesion,
                    transaction
                );

            if (!disponibles) {
                return {
                    status: 403,
                    mensaje: "La sesión no está disponible"
                };
            }

            // Comprobar si la sesión terminó correctamente
            if (
                sesion.estado === "Terminado" &&
                sesion.aceptar_revelar1 &&
                sesion.aceptar_revelar2
            ) {

                const match =
                    await socialQueries.buscarMatchActivo(
                        sesion.id_usuario1,
                        sesion.id_usuario2,
                        transaction
                    );

                if (match) {

                    datos.revelada = true;
                    datos.id_match = match.id_match;

                    // Identificar al participante revelado
                    datos.id_usuario_revelado = esUsuario1
                        ? sesion.id_usuario2
                        : sesion.id_usuario1;

                    // Obtener el nombre y la fotografía del participante
                    datos.perfil_revelado = await obtenerPerfilRevelado(
                        datos.id_usuario_revelado,
                        transaction
                    );
                }
            }

            return {
                status: 200,
                ...datos
            };
        }
    );
};

// Cancelar una sesión a ciegas
const cancelarSesion = async (req, res) => {

    return gestionarSesionCiegas(
        req,
        res,
        async (sesion, esUsuario1, transaction) => {

            if (sesion.estado !== "En proceso") {
                return {
                    status: 409,
                    mensaje: "La sesión ya ha finalizado"
                };
            }

            await ciegasQueries.actualizarSesion(
                sesion,
                {
                    estado: "Cancelado",
                    fecha_fin: new Date(),
                    aceptar_revelar1: false,
                    aceptar_revelar2: false
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Sesión cancelada correctamente",
                id_sesion: sesion.id_sesion,
                estado: "Cancelado",
                revelada: false
            };
        }
    );
};

// Obtener el periodo mensual de consumo
const obtenerMesConsumo = () => {

    const partes = new Intl.DateTimeFormat("es-ES", {
        timeZone: "Europe/Madrid",
        year: "numeric",
        month: "2-digit"
    }).formatToParts(new Date());

    const obtenerParte = tipo =>
        partes.find(parte => parte.type === tipo).value;

    return `${obtenerParte("year")}-${obtenerParte("month")}-01`;
};

// Calcular las sesiones disponibles del usuario
const calcularSesionesDisponibles = async (id_usuario, mes, transaction) => {

    const datosPlan =
        await premiumQueries.obtenerPlanUsuario(
            id_usuario,
            transaction
        );

    const limite = datosPlan
        ? Number(datosPlan.plan.sesiones_ciegas_mes)
        : 0;

    const usadas =
        await ciegasQueries.contarSesionesPlan(
            id_usuario,
            mes,
            transaction
        );

    const creditos =
        await premiumQueries.obtenerCreditosDisponibles(
            id_usuario,
            "CIEGAS_EXTRA",
            transaction
        );

    const restantes = Math.max(0, limite - usadas);

    return {
        plan: datosPlan ? datosPlan.plan.nombre : null,
        limite,
        usadas,
        restantes,
        creditos,
        total: restantes + creditos
    };
};

// Consultar las sesiones a ciegas disponibles
const obtenerLimiteCiegas = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;
        const mes = obtenerMesConsumo();

        const disponibilidad =
            await calcularSesionesDisponibles(
                id_usuario,
                mes
            );

        return res.status(200).json({
            mes,
            plan: disponibilidad.plan,
            sesiones_mensuales: disponibilidad.limite,
            sesiones_usadas: disponibilidad.usadas,
            sesiones_restantes: disponibilidad.restantes,
            creditos_adicionales: disponibilidad.creditos,
            total_disponibles: disponibilidad.total
        });

    } catch (error) {

        console.error("Error al consultar sesiones disponibles:", error);

        return res.status(500).json({
            mensaje: "Error al consultar las sesiones disponibles"
        });
    }
};

module.exports = {
    obtenerPreguntas,
    obtenerSesionActiva,
    comprobarAccesoSesion,
    crearSesion,
    cancelarEspera,
    registrarRespuesta,
    obtenerRespuestas,
    contarPreguntasCompartidas,
    participantesDisponibles,
    gestionarSesionCiegas,
    revelarIdentidad,
    obtenerEstadoSesion,
    cancelarSesion,
    obtenerMesConsumo,
    calcularSesionesDisponibles,
    obtenerLimiteCiegas
};