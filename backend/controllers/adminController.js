const adminQueries = require("../queries/admin");
const perfilesQueries = require("../queries/perfiles");
const { garantizarFotografiaPrincipal } = require("../utils/fotografia");
const { obtenerFotografiaCloudinary } = require("../utils/cloudinary");

const LIMITE = 50;

const obtenerPaginacion = (req) => {

    const pagina = Number(req.query.pagina || 1);

    if (
        !Number.isSafeInteger(pagina) ||
        pagina < 1 ||
        pagina > 10000
    ) {
        return null;
    }

    return {
        pagina,
        limit: LIMITE,
        offset: (pagina - 1) * LIMITE
    };
};

const consultarRecurso = async (req, res) => {

    try {

        const recurso = req.params.recurso;

        const paginacion = obtenerPaginacion(req);

        if (!paginacion) {
            return res.status(400).json({
                mensaje: "Página incorrecta"
            });
        }

        const resultado = await adminQueries.consultarRecurso(
            recurso,
            paginacion.limit,
            paginacion.offset
        );

        if (!resultado) {
            return res.status(404).json({
                mensaje: "Recurso administrativo no disponible"
            });
        }

        return res.status(200).json({
            recurso,
            pagina: paginacion.pagina,
            total: resultado.count,
            totalPaginas: Math.ceil(resultado.count / LIMITE),
            datos: resultado.rows
        });

    } catch (error) {

        console.error("Error en consulta administrativa:", error);

        return res.status(500).json({
            mensaje: "Error al consultar el recurso"
        });
    }
};

const obtenerEstadisticas = async (req, res) => {

    try {

        const estadisticas =
            await adminQueries.obtenerEstadisticas();

        return res.status(200).json(estadisticas);

    } catch (error) {

        console.error("Error al obtener estadísticas:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las estadísticas"
        });
    }
};

const obtenerMensajesAdmin = async (req, res) => {

    try {

        const id_match = Number(req.params.id_match);

        const paginacion = obtenerPaginacion(req);

        const motivo = req.query.motivo;

        if (
            !Number.isSafeInteger(id_match) ||
            id_match <= 0 ||
            !paginacion
        ) {
            return res.status(400).json({
                mensaje: "Datos incorrectos"
            });
        }

        if (!["denuncia", "incidencia"].includes(motivo)) {
            return res.status(400).json({
                mensaje: "Debes indicar un motivo de moderación"
            });
        }

        const resultado =
            await adminQueries.obtenerMensajesAdmin(
                id_match,
                paginacion.limit,
                paginacion.offset
            );

        console.info("Acceso administrativo a mensajes", {
            administrador: req.usuario.id_usuario,
            id_match,
            motivo,
            fecha: new Date()
        });

        return res.status(200).json({
            id_match,
            pagina: paginacion.pagina,
            total: resultado.count,
            mensajes: resultado.rows
        });

    } catch (error) {

        console.error("Error al consultar mensajes:", error);

        return res.status(500).json({
            mensaje: "Error al consultar los mensajes"
        });
    }
};

const obtenerRespuestasAdmin = async (req, res) => {

    try {

        const id_sesion = Number(req.params.id_sesion);

        const paginacion = obtenerPaginacion(req);

        const motivo = req.query.motivo;

        if (
            !Number.isSafeInteger(id_sesion) ||
            id_sesion <= 0 ||
            !paginacion
        ) {
            return res.status(400).json({
                mensaje: "Datos incorrectos"
            });
        }

        if (!["denuncia", "incidencia"].includes(motivo)) {
            return res.status(400).json({
                mensaje: "Debes indicar un motivo de moderación"
            });
        }

        const resultado =
            await adminQueries.obtenerRespuestasAdmin(
                id_sesion,
                paginacion.limit,
                paginacion.offset
            );

        console.info("Acceso administrativo a respuestas", {
            administrador: req.usuario.id_usuario,
            id_sesion,
            motivo,
            fecha: new Date()
        });

        return res.status(200).json({
            id_sesion,
            pagina: paginacion.pagina,
            total: resultado.count,
            respuestas: resultado.rows
        });

    } catch (error) {

        console.error("Error al consultar respuestas:", error);

        return res.status(500).json({
            mensaje: "Error al consultar las respuestas"
        });
    }
};

const suspenderUsuario = async (req, res) => {

    try {

        const id_usuario = Number(req.params.id_usuario);
        const id_admin = Number(req.usuario.id_usuario);

        // Validar el identificador
        if (
            !Number.isSafeInteger(id_usuario) ||
            id_usuario <= 0
        ) {
            return res.status(400).json({
                mensaje: "ID de usuario incorrecto"
            });
        }

        // Evitar que se suspenda a sí mismo
        if (id_usuario === id_admin) {
            return res.status(403).json({
                mensaje: "No puedes suspender tu propia cuenta"
            });
        }

        const resultado =
            await adminQueries.ejecutarTransaccionAdmin(
                async (transaction) => {

                    // Buscar usuario
                    const usuario =
                        await adminQueries.buscarUsuarioAdmin(
                            id_usuario,
                            transaction
                        );

                    if (!usuario) {
                        return {
                            status: 404,
                            mensaje: "Usuario no encontrado"
                        };
                    }

                    // Proteger otras cuentas administrativas
                    if (usuario.rol === "administrador") {
                        return {
                            status: 403,
                            mensaje: "No puedes suspender a un administrador"
                        };
                    }

                    // Comprobar el estado actual
                    if (usuario.estado_cuenta !== "activo") {
                        return {
                            status: 409,
                            mensaje: "Solo se pueden suspender cuentas activas"
                        };
                    }

                    // Suspender la cuenta
                    await adminQueries.actualizarEstadoCuenta(
                        usuario,
                        "suspendido",
                        transaction
                    );

                    // Cancelar sesiones a ciegas
                    await adminQueries.cancelarSesionesUsuario(
                        id_usuario,
                        transaction
                    );

                    // Retirar del minimapa
                    await adminQueries.retirarPresenciaMapa(
                        id_usuario,
                        transaction
                    );

                    return {
                        status: 200,
                        mensaje: "Usuario suspendido correctamente",
                        usuario: {
                            id_usuario: usuario.id_usuario,
                            estado_cuenta: usuario.estado_cuenta
                        }
                    };
                }
            );

        if (resultado.status === 200) {
            console.info("Usuario suspendido", {
                id_administrador: id_admin,
                id_usuario,
                fecha: new Date()
            });
        }

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        console.error("Error al suspender usuario:", error);

        return res.status(500).json({
            mensaje: "Error al suspender el usuario"
        });
    }
};

const reactivarUsuario = async (req, res) => {

    try {

        const id_usuario = Number(req.params.id_usuario);

        // Validar el identificador
        if (
            !Number.isSafeInteger(id_usuario) ||
            id_usuario <= 0
        ) {
            return res.status(400).json({
                mensaje: "ID de usuario incorrecto"
            });
        }

        const resultado =
            await adminQueries.ejecutarTransaccionAdmin(
                async (transaction) => {

                    const usuario =
                        await adminQueries.buscarUsuarioAdmin(
                            id_usuario,
                            transaction
                        );

                    if (!usuario) {
                        return {
                            status: 404,
                            mensaje: "Usuario no encontrado"
                        };
                    }

                    if (usuario.rol === "administrador") {
                        return {
                            status: 403,
                            mensaje: "No puedes modificar cuentas administrativas"
                        };
                    }

                    // Solo reactivar usuarios suspendidos
                    if (
                        usuario.estado_cuenta !== "suspendido"
                    ) {
                        return {
                            status: 409,
                            mensaje: "El usuario no está suspendido"
                        };
                    }

                    await adminQueries.actualizarEstadoCuenta(
                        usuario,
                        "activo",
                        transaction
                    );

                    return {
                        status: 200,
                        mensaje: "Usuario reactivado correctamente",
                        usuario: {
                            id_usuario: usuario.id_usuario,
                            estado_cuenta: usuario.estado_cuenta
                        }
                    };
                }
            );

        if (resultado.status === 200) {
            console.info("Usuario reactivado", {
                id_administrador: req.usuario.id_usuario,
                id_usuario,
                fecha: new Date()
            });
        }

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        console.error("Error al reactivar usuario:", error);

        return res.status(500).json({
            mensaje: "Error al reactivar el usuario"
        });
    }
};

const gestionarDenuncia = async (req, res) => {

    try {

        const id_denuncia = Number(req.params.id_denuncia);
        const id_admin = Number(req.usuario.id_usuario);

        const { estado } = req.body || {};

        // Validar identificador
        if (
            !Number.isSafeInteger(id_denuncia) ||
            id_denuncia <= 0
        ) {
            return res.status(400).json({
                mensaje: "ID de denuncia incorrecto"
            });
        }

        // Estados permitidos
        const estadosValidos = [
            "en_revision",
            "aceptada",
            "rechazada"
        ];

        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({
                mensaje: "Estado de denuncia incorrecto"
            });
        }

        const resultado =
            await adminQueries.ejecutarTransaccionAdmin(
                async (transaction) => {

                    // Buscar denuncia
                    const denuncia =
                        await adminQueries.buscarDenunciaAdmin(
                            id_denuncia,
                            transaction
                        );

                    if (!denuncia) {
                        return {
                            status: 404,
                            mensaje: "Denuncia no encontrada"
                        };
                    }

                    // Evitar modificar denuncias resueltas
                    if (
                        denuncia.estado === "aceptada" ||
                        denuncia.estado === "rechazada"
                    ) {
                        return {
                            status: 409,
                            mensaje: "La denuncia ya ha sido resuelta"
                        };
                    }

                    // Evitar revisar sus propias denuncias
                    if (
                        denuncia.id_denunciante === id_admin ||
                        denuncia.id_denunciado === id_admin
                    ) {
                        return {
                            status: 403,
                            mensaje: "No puedes gestionar una denuncia en la que participas"
                        };
                    }

                    // Evitar repetir el mismo estado
                    if (denuncia.estado === estado) {
                        return {
                            status: 409,
                            mensaje: "La denuncia ya tiene ese estado"
                        };
                    }

                    // Actualizar denuncia
                    await adminQueries.actualizarDenunciaAdmin(
                        denuncia,
                        {
                            estado,
                            id_administrador: id_admin
                        },
                        transaction
                    );

                    return {
                        status: 200,
                        mensaje: "Denuncia actualizada correctamente",
                        denuncia
                    };
                }
            );

        if (resultado.status === 200) {
            console.info("Denuncia gestionada", {
                id_administrador: id_admin,
                id_denuncia,
                estado,
                fecha: new Date()
            });
        }

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        console.error("Error al gestionar denuncia:", error);

        return res.status(500).json({
            mensaje: "Error al gestionar la denuncia"
        });
    }
};

const gestionarRegistro = async (
    req,
    res,
    parametro,
    operacion
) => {

    try {

        const id = parametro
            ? Number(req.params[parametro])
            : null;

        if (
            parametro &&
            (!Number.isSafeInteger(id) || id <= 0)
        ) {
            return res.status(400).json({
                mensaje: "Identificador incorrecto"
            });
        }

        const resultado =
            await adminQueries.ejecutarTransaccionAdmin(
                async (transaction) => {
                    return await operacion(id, transaction);
                }
            );

        if (resultado.status < 300) {

            console.info("Acción administrativa", {
                id_administrador: req.usuario.id_usuario,
                metodo: req.method,
                ruta: req.originalUrl,
                fecha: new Date()
            });
        }

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "Ya existe un registro con esos datos"
            });
        }

        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({
                mensaje: "El registro tiene relaciones con otros datos"
            });
        }

        console.error("Error administrativo:", error);

        return res.status(500).json({
            mensaje: "Error al realizar la operación"
        });
    }
};

const textoValido = (texto, longitudMaxima) => {

    return (
        typeof texto === "string" &&
        texto.trim().length > 0 &&
        texto.trim().length <= longitudMaxima
    );
};

const moderarPerfil = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_perfil",
        async (id_perfil, transaction) => {

            const perfil = await adminQueries.buscarPerfilAdmin(
                id_perfil,
                transaction
            );

            if (!perfil) {
                return {
                    status: 404,
                    mensaje: "Perfil no encontrado"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                perfil,
                {
                    descripcion: "Descripción retirada por moderación."
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Perfil moderado correctamente",
                perfil
            };
        }
    );
};

// Visualizar una fotografía desde administración
const visualizarFotografiaAdmin = async (req, res) => {

    try {

        const id_foto = Number(req.params.id_foto);

        // Validar el identificador de la fotografía
        if (!Number.isSafeInteger(id_foto) || id_foto <= 0) {
            return res.status(400).json({
                mensaje: "ID de fotografía no válido"
            });
        }

        // Buscar la fotografía en MySQL
        const fotografia = await perfilesQueries.buscarFotografiaPorId(id_foto);

        if (!fotografia) {
            return res.status(404).json({
                mensaje: "Fotografía no encontrada"
            });
        }

        // Comprobar que existe una referencia en Cloudinary
        if (!fotografia.public_id) {
            return res.status(404).json({
                mensaje: "Fotografía no disponible en Cloudinary"
            });
        }

        let imagen;

        try {

            // Obtener la fotografía protegida
            imagen = await obtenerFotografiaCloudinary(fotografia.public_id);

        } catch (error) {

            console.error("Error al descargar fotografía:", error.message);

            return res.status(502).json({
                mensaje: "Error al obtener la fotografía de Cloudinary"
            });
        }

        // Registrar el acceso administrativo
        console.info("Visualización administrativa de fotografía", {
            id_administrador: req.usuario.id_usuario,
            id_foto,
            fecha: new Date()
        });

        // Configurar la respuesta HTTP
        res.set("Content-Type", "image/webp");
        res.set("Cache-Control", "private, no-store");
        res.set("X-Content-Type-Options", "nosniff");

        // Devolver la fotografía al administrador
        return res.status(200).send(imagen);

    } catch (error) {

        console.error("Error al visualizar fotografía desde administración:", error);

        return res.status(500).json({
            mensaje: "Error al visualizar la fotografía"
        });
    }
};

// Aprobar o rechazar una fotografía
const moderarFotografia = async (req, res) => {

    const { estado_moderacion } = req.body || {};

    // Validar el estado de moderación
    if (!["aprobada", "rechazada"].includes(estado_moderacion)) {
        return res.status(400).json({
            mensaje: "Estado de moderación incorrecto"
        });
    }

    return gestionarRegistro(req, res, "id_foto", async (id_foto, transaction) => {

        // Obtener el perfil al que pertenece la fotografía
        const referencia = await perfilesQueries.buscarFotografiaPorId(id_foto);

        if (!referencia) {
            return {
                status: 404,
                mensaje: "Fotografía no encontrada"
            };
        }

        // Bloquear temporalmente el perfil
        const perfil = await adminQueries.buscarPerfilAdmin(referencia.id_perfil, transaction);

        if (!perfil) {
            return {
                status: 404,
                mensaje: "Perfil no encontrado"
            };
        }

        // Bloquear y comprobar nuevamente la fotografía
        const fotografia = await adminQueries.buscarFotografiaAdmin(id_foto, transaction);

        if (!fotografia || fotografia.id_perfil !== perfil.id_perfil) {
            return {
                status: 404,
                mensaje: "Fotografía no encontrada"
            };
        }

        // Evitar repetir el mismo estado
        if (fotografia.estado_moderacion === estado_moderacion) {
            return {
                status: 409,
                mensaje: "La fotografía ya tiene ese estado"
            };
        }

        const datos = {
            estado_moderacion
        };

        // Impedir que una fotografía rechazada sea principal
        if (estado_moderacion === "rechazada") {
            datos.es_principal = false;
        }

        // Actualizar el estado de moderación
        await adminQueries.actualizarContenidoAdmin(fotografia, datos, transaction);

        // Garantizar una fotografía principal válida
        const principal = await garantizarFotografiaPrincipal(perfil.id_perfil, transaction);

        return {
            status: 200,
            mensaje: "Fotografía moderada correctamente",
            fotografia: {
                id_foto: fotografia.id_foto,
                id_perfil: fotografia.id_perfil,
                estado_moderacion: fotografia.estado_moderacion,
                es_principal: principal?.id_foto === fotografia.id_foto
            },
            id_foto_principal: principal?.id_foto ?? null
        };
    });
};

const desactivarMatchAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_match",
        async (id_match, transaction) => {

            const match = await adminQueries.buscarMatchAdmin(
                id_match,
                transaction
            );

            if (!match) {
                return {
                    status: 404,
                    mensaje: "Match no encontrado"
                };
            }

            if (match.estado !== "Activo") {
                return {
                    status: 409,
                    mensaje: "El match ya está desactivado"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                match,
                {
                    estado: "Desactivado"
                },
                transaction
            );

            await adminQueries.retirarInteraccionesAdmin(
                match.id_usuario1,
                match.id_usuario2,
                transaction
            );

            return {
                status: 200,
                mensaje: "Match desactivado correctamente",
                match
            };
        }
    );
};

const cancelarSesionAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_sesion",
        async (id_sesion, transaction) => {

            const sesion = await adminQueries.buscarSesionAdmin(
                id_sesion,
                transaction
            );

            if (!sesion) {
                return {
                    status: 404,
                    mensaje: "Sesión no encontrada"
                };
            }

            if (sesion.estado !== "En proceso") {
                return {
                    status: 409,
                    mensaje: "La sesión ya no está activa"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                sesion,
                {
                    estado: "Cancelado",
                    fecha_fin: new Date()
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Sesión cancelada por el administrador",
                sesion
            };
        }
    );
};

const crearPreguntaAdmin = async (req, res) => {

    const { enunciado, categoria } = req.body || {};

    if (
        !textoValido(enunciado, 1000) ||
        !textoValido(categoria, 50)
    ) {
        return res.status(400).json({
            mensaje: "Enunciado o categoría incorrectos"
        });
    }

    return gestionarRegistro(req, res, null, async (id, transaction) => {

            const pregunta =
                await adminQueries.crearPreguntaAdmin({
                    enunciado: enunciado.trim(),
                    categoria: categoria.trim(),
                    activa: true
                }, transaction);

            return {
                status: 201,
                mensaje: "Pregunta creada correctamente",
                pregunta
            };
        }
    );
};

const modificarPreguntaAdmin = async (req, res) => {

    const { enunciado, categoria, activa } = req.body || {};

    if (
        !textoValido(enunciado, 1000) ||
        !textoValido(categoria, 50) ||
        (activa !== undefined && typeof activa !== "boolean")
    ) {
        return res.status(400).json({
            mensaje: "Datos de la pregunta incorrectos"
        });
    }

    return gestionarRegistro(req, res, "id_pregunta", async (id_pregunta, transaction) => {

            const pregunta =
                await adminQueries.buscarPreguntaAdmin(
                    id_pregunta,
                    transaction
                );

            if (!pregunta) {
                return {
                    status: 404,
                    mensaje: "Pregunta no encontrada"
                };
            }

            const totalRespuestas =
                await adminQueries.contarRespuestasPregunta(
                    id_pregunta,
                    transaction
                );

            if (
                totalRespuestas > 0 &&
                pregunta.enunciado !== enunciado.trim()
            ) {
                return {
                    status: 409,
                    mensaje: "No puedes modificar el enunciado de una pregunta respondida"
                };
            }

            const datos = {
                enunciado: enunciado.trim(),
                categoria: categoria.trim()
            };

            if (activa !== undefined) {
                datos.activa = activa;
            }

            await adminQueries.actualizarContenidoAdmin(
                pregunta,
                datos,
                transaction
            );

            return {
                status: 200,
                mensaje: "Pregunta modificada correctamente",
                pregunta
            };
        }
    );
};

const desactivarPreguntaAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_pregunta",
        async (id_pregunta, transaction) => {

            const pregunta =
                await adminQueries.buscarPreguntaAdmin(
                    id_pregunta,
                    transaction
                );

            if (!pregunta) {
                return {
                    status: 404,
                    mensaje: "Pregunta no encontrada"
                };
            }

            if (!pregunta.activa) {
                return {
                    status: 409,
                    mensaje: "La pregunta ya está desactivada"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                pregunta,
                {
                    activa: false
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Pregunta desactivada correctamente",
                pregunta
            };
        }
    );
};

const crearInteresAdmin = async (req, res) => {

    const {
        nombre,
        categoria,
        descripcion
    } = req.body || {};

    if (
        !textoValido(nombre, 100) ||
        !textoValido(categoria, 50) ||
        !textoValido(descripcion, 255)
    ) {
        return res.status(400).json({
            mensaje: "Datos del interés incorrectos"
        });
    }

    return gestionarRegistro(
        req,
        res,
        null,
        async (id, transaction) => {

            const interes =
                await adminQueries.crearInteresAdmin({
                    nombre: nombre.trim(),
                    categoria: categoria.trim(),
                    descripcion: descripcion.trim()
                }, transaction);

            return {
                status: 201,
                mensaje: "Interés creado correctamente",
                interes
            };
        }
    );
};

const modificarInteresAdmin = async (req, res) => {

    const {
        nombre,
        categoria,
        descripcion
    } = req.body || {};

    if (
        !textoValido(nombre, 100) ||
        !textoValido(categoria, 50) ||
        !textoValido(descripcion, 255)
    ) {
        return res.status(400).json({
            mensaje: "Datos del interés incorrectos"
        });
    }

    return gestionarRegistro(
        req,
        res,
        "id_interes",
        async (id_interes, transaction) => {

            const interes =
                await adminQueries.buscarInteresAdmin(
                    id_interes,
                    transaction
                );

            if (!interes) {
                return {
                    status: 404,
                    mensaje: "Interés no encontrado"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                interes,
                {
                    nombre: nombre.trim(),
                    categoria: categoria.trim(),
                    descripcion: descripcion.trim()
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Interés modificado correctamente",
                interes
            };
        }
    );
};

const eliminarInteresAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_interes",
        async (id_interes, transaction) => {

            const interes =
                await adminQueries.buscarInteresAdmin(
                    id_interes,
                    transaction
                );

            if (!interes) {
                return {
                    status: 404,
                    mensaje: "Interés no encontrado"
                };
            }

            const totalUsuarios =
                await adminQueries.contarUsuariosInteres(
                    id_interes,
                    transaction
                );

            if (totalUsuarios > 0) {
                return {
                    status: 409,
                    mensaje: "No puedes eliminar un interés utilizado por usuarios",
                    totalUsuarios
                };
            }

            await adminQueries.eliminarInteresAdmin(
                interes,
                transaction
            );

            return {
                status: 200,
                mensaje: "Interés eliminado correctamente"
            };
        }
    );
};

// Validar un precio con un máximo de dos decimales
const precioValido = (precio) => {

    return (
        typeof precio === "number" &&
        Number.isFinite(precio) &&
        precio >= 0 &&
        precio <= 999999.99 &&
        Math.abs(precio * 100 - Math.round(precio * 100)) < 0.000001
    );
};

// Validar una cantidad entera positiva o cero
const cantidadValida = (cantidad) => {

    return (
        Number.isSafeInteger(cantidad) &&
        cantidad >= 0 &&
        cantidad <= 4294967295
    );
};

// Validar los datos de un plan
const datosPlanValidos = (datos) => {

    return (
        textoValido(datos.nombre, 30) &&
        precioValido(datos.precio_mensual) &&
        (datos.likes_diarios === null || cantidadValida(datos.likes_diarios)) &&
        cantidadValida(datos.sesiones_ciegas_mes) &&
        typeof datos.minimapa_incluido === "boolean" &&
        typeof datos.modo_discreto_incluido === "boolean" &&
        typeof datos.filtros_avanzados === "boolean" &&
        typeof datos.prioridad_descubrimiento === "boolean" &&
        typeof datos.activo === "boolean"
    );
};

const crearPlanAdmin = async (req, res) => {

    const {
        nombre,
        precio_mensual,
        likes_diarios,
        sesiones_ciegas_mes,
        minimapa_incluido,
        modo_discreto_incluido,
        filtros_avanzados,
        prioridad_descubrimiento,
        activo = true
    } = req.body || {};

    const datos = {
        nombre,
        precio_mensual,
        likes_diarios,
        sesiones_ciegas_mes,
        minimapa_incluido,
        modo_discreto_incluido,
        filtros_avanzados,
        prioridad_descubrimiento,
        activo
    };

    if (!datosPlanValidos(datos)) {
        return res.status(400).json({
            mensaje: "Datos del plan incorrectos"
        });
    }

    datos.nombre = nombre.trim();

    return gestionarRegistro(
        req,
        res,
        null,
        async (id, transaction) => {

            const plan = await adminQueries.crearPlanAdmin(
                datos,
                transaction
            );

            return {
                status: 201,
                mensaje: "Plan creado correctamente",
                plan
            };
        }
    );
};

const modificarPlanAdmin = async (req, res) => {

    const {
        nombre,
        precio_mensual,
        likes_diarios,
        sesiones_ciegas_mes,
        minimapa_incluido,
        modo_discreto_incluido,
        filtros_avanzados,
        prioridad_descubrimiento,
        activo
    } = req.body || {};

    const datos = {
        nombre,
        precio_mensual,
        likes_diarios,
        sesiones_ciegas_mes,
        minimapa_incluido,
        modo_discreto_incluido,
        filtros_avanzados,
        prioridad_descubrimiento,
        activo
    };

    if (!datosPlanValidos(datos)) {
        return res.status(400).json({
            mensaje: "Datos del plan incorrectos"
        });
    }

    datos.nombre = nombre.trim();

    return gestionarRegistro(
        req,
        res,
        "id_plan",
        async (id_plan, transaction) => {

            const plan = await adminQueries.buscarPlanAdmin(
                id_plan,
                transaction
            );

            if (!plan) {
                return {
                    status: 404,
                    mensaje: "Plan no encontrado"
                };
            }

            const suscripciones =
                await adminQueries.contarSuscripcionesPlan(
                    id_plan,
                    transaction
                );

            // Proteger las condiciones de planes contratados
            if (suscripciones > 0) {

                const modificaBeneficios =
                    datos.likes_diarios !== plan.likes_diarios ||
                    datos.sesiones_ciegas_mes !== plan.sesiones_ciegas_mes ||
                    datos.minimapa_incluido !== plan.minimapa_incluido ||
                    datos.modo_discreto_incluido !== plan.modo_discreto_incluido ||
                    datos.filtros_avanzados !== plan.filtros_avanzados ||
                    datos.prioridad_descubrimiento !== plan.prioridad_descubrimiento;

                if (!datos.activo || modificaBeneficios) {
                    return {
                        status: 409,
                        mensaje: "El plan tiene suscripciones vigentes o pendientes"
                    };
                }
            }

            await adminQueries.actualizarContenidoAdmin(
                plan,
                datos,
                transaction
            );

            return {
                status: 200,
                mensaje: "Plan modificado correctamente",
                plan
            };
        }
    );
};

const crearServicioAdmin = async (req, res) => {

    const {
        codigo,
        nombre,
        precio,
        duracion_horas,
        creditos,
        activo = true
    } = req.body || {};

    if (
        !textoValido(codigo, 40) ||
        !/^[A-Z0-9_]+$/.test(codigo) ||
        !textoValido(nombre, 100) ||
        !precioValido(precio) ||
        !cantidadValida(duracion_horas) ||
        !cantidadValida(creditos) ||
        typeof activo !== "boolean"
    ) {
        return res.status(400).json({
            mensaje: "Datos del servicio incorrectos"
        });
    }

    // El servicio debe ofrecer tiempo, créditos o ambos
    if (duracion_horas === 0 && creditos === 0) {
        return res.status(400).json({
            mensaje: "El servicio debe tener una duración o créditos"
        });
    }

    // Evitar duraciones desproporcionadas
    if (duracion_horas > 8760) {
        return res.status(400).json({
            mensaje: "La duración máxima es de 8760 horas"
        });
    }

    return gestionarRegistro(
        req,
        res,
        null,
        async (id, transaction) => {

            const servicio =
                await adminQueries.crearServicioAdmin({
                    codigo,
                    nombre: nombre.trim(),
                    precio,
                    duracion_horas,
                    creditos,
                    activo
                }, transaction);

            return {
                status: 201,
                mensaje: "Servicio creado correctamente",
                servicio
            };
        }
    );
};

const modificarServicioAdmin = async (req, res) => {

    const {
        nombre,
        precio,
        activo
    } = req.body || {};

    if (
        !textoValido(nombre, 100) ||
        !precioValido(precio) ||
        typeof activo !== "boolean"
    ) {
        return res.status(400).json({
            mensaje: "Datos del servicio incorrectos"
        });
    }

    return gestionarRegistro(
        req,
        res,
        "id_servicio",
        async (id_servicio, transaction) => {

            const servicio =
                await adminQueries.buscarServicioAdmin(
                    id_servicio,
                    transaction
                );

            if (!servicio) {
                return {
                    status: 404,
                    mensaje: "Servicio no encontrado"
                };
            }

            if (!activo) {

                const activaciones =
                    await adminQueries.contarActivacionesServicio(
                        id_servicio,
                        transaction
                    );

                if (activaciones > 0) {
                    return {
                        status: 409,
                        mensaje: "El servicio tiene activaciones vigentes"
                    };
                }
            }

            await adminQueries.actualizarContenidoAdmin(
                servicio,
                {
                    nombre: nombre.trim(),
                    precio,
                    activo
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Servicio modificado correctamente",
                servicio
            };
        }
    );
};

const cancelarSuscripcionAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_suscripcion",
        async (id_suscripcion, transaction) => {

            const suscripcion =
                await adminQueries.buscarSuscripcionAdmin(
                    id_suscripcion,
                    transaction
                );

            if (!suscripcion) {
                return {
                    status: 404,
                    mensaje: "Suscripción no encontrada"
                };
            }

            if (
                !["activa", "pendiente"].includes(suscripcion.estado)
            ) {
                return {
                    status: 409,
                    mensaje: "La suscripción no se puede cancelar"
                };
            }

            const gratuita =
                Number(suscripcion.precio_contratado) === 0 &&
                suscripcion.referencia_proveedor === null;

            const suscripcionDemo =
                process.env.NODE_ENV === "development" &&
                String(suscripcion.referencia_proveedor)
                    .startsWith("SUB-DEMO-");

            // Las suscripciones reales requieren cancelar
            // también la contratación con el proveedor de pagos
            if (!gratuita && !suscripcionDemo) {
                return {
                    status: 409,
                    mensaje: "La suscripción requiere cancelación mediante el proveedor de pagos"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                suscripcion,
                {
                    estado: "cancelada",
                    renovacion_automatica: false
                },
                transaction
            );

            await adminQueries.cancelarActivacionesSuscripcion(
                id_suscripcion,
                transaction
            );

            await adminQueries.retirarPresenciaMapa(
                suscripcion.id_usuario,
                transaction
            );

            return {
                status: 200,
                mensaje: "Suscripción cancelada correctamente",
                suscripcion
            };
        }
    );
};

const confirmarCompraAdmin = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "La confirmación de compras demo solo está disponible en desarrollo"
        });
    }

    return gestionarRegistro(
        req,
        res,
        "id_compra",
        async (id_compra, transaction) => {

            const compra =
                await adminQueries.buscarCompraAdmin(
                    id_compra,
                    transaction
                );

            if (!compra) {
                return {
                    status: 404,
                    mensaje: "Compra no encontrada"
                };
            }

            if (compra.proveedor_pago !== "demo") {
                return {
                    status: 403,
                    mensaje: "Solo se pueden confirmar compras de prueba"
                };
            }

            if (compra.estado !== "pendiente") {
                return {
                    status: 409,
                    mensaje: "La compra no está pendiente"
                };
            }

            const usuario =
                await adminQueries.buscarUsuarioAdmin(
                    compra.id_usuario,
                    transaction
                );

            if (!usuario || usuario.estado_cuenta !== "activo") {
                return {
                    status: 409,
                    mensaje: "El usuario no tiene una cuenta activa"
                };
            }

            const servicio =
                await adminQueries.buscarServicioAdmin(
                    compra.id_servicio,
                    transaction
                );

            if (!servicio || !servicio.activo) {
                return {
                    status: 409,
                    mensaje: "El servicio no está disponible"
                };
            }

            const activacionExistente =
                await adminQueries.buscarActivacionPorCompraAdmin(
                    id_compra,
                    transaction
                );

            if (activacionExistente) {
                return {
                    status: 409,
                    mensaje: "La compra ya tiene una activación"
                };
            }

            // Calcular la duración del servicio
            let duracionHoras = servicio.duracion_horas;

            // Los servicios por créditos caducarán en 30 días
            if (duracionHoras === 0 && servicio.creditos > 0) {
                duracionHoras = 30 * 24;
            }

            if (duracionHoras <= 0 || duracionHoras > 8760) {
                return {
                    status: 409,
                    mensaje: "La duración del servicio es incorrecta"
                };
            }

            const inicio = new Date();

            const fin = new Date(
                inicio.getTime() +
                duracionHoras * 60 * 60 * 1000
            );

            // Confirmar la compra
            await adminQueries.actualizarContenidoAdmin(
                compra,
                {
                    estado: "confirmada",
                    fecha_confirmacion: inicio
                },
                transaction
            );

            // Generar la activación del servicio
            const activacion =
                await adminQueries.crearActivacionAdmin({
                    id_usuario: compra.id_usuario,
                    id_servicio: compra.id_servicio,
                    id_compra: compra.id_compra,
                    id_suscripcion: null,
                    inicio,
                    fin,
                    creditos_total: servicio.creditos,
                    creditos_usados: 0,
                    estado: "activa"
                }, transaction);

            return {
                status: 200,
                mensaje: "Compra confirmada y servicio activado",
                compra,
                activacion
            };
        }
    );
};

const cancelarCompraAdmin = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Operación disponible únicamente en desarrollo"
        });
    }

    return gestionarRegistro(
        req,
        res,
        "id_compra",
        async (id_compra, transaction) => {

            const compra =
                await adminQueries.buscarCompraAdmin(
                    id_compra,
                    transaction
                );

            if (!compra) {
                return {
                    status: 404,
                    mensaje: "Compra no encontrada"
                };
            }

            if (compra.proveedor_pago !== "demo") {
                return {
                    status: 403,
                    mensaje: "Solo se pueden cancelar compras demo"
                };
            }

            if (compra.estado !== "pendiente") {
                return {
                    status: 409,
                    mensaje: "Solo se pueden cancelar compras pendientes"
                };
            }

            const activacion =
                await adminQueries.buscarActivacionPorCompraAdmin(
                    id_compra,
                    transaction
                );

            if (activacion) {
                return {
                    status: 409,
                    mensaje: "La compra tiene una activación asociada"
                };
            }

            await adminQueries.actualizarContenidoAdmin(
                compra,
                {
                    estado: "cancelada"
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Compra cancelada correctamente",
                compra
            };
        }
    );
};

const cancelarActivacionAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_activacion",
        async (id_activacion, transaction) => {

            const activacion =
                await adminQueries.buscarActivacionAdmin(
                    id_activacion,
                    transaction
                );

            if (!activacion) {
                return {
                    status: 404,
                    mensaje: "Activación no encontrada"
                };
            }

            if (
                activacion.estado !== "activa" ||
                new Date(activacion.fin) <= new Date()
            ) {
                return {
                    status: 409,
                    mensaje: "La activación ya no está disponible"
                };
            }

            const servicio =
                await adminQueries.buscarServicioAdmin(
                    activacion.id_servicio,
                    transaction
                );

            await adminQueries.actualizarContenidoAdmin(
                activacion,
                {
                    estado: "cancelada"
                },
                transaction
            );

            // Retirar al usuario del mapa si procede
            if (servicio && servicio.codigo === "MAPA_24H") {

                await adminQueries.retirarPresenciaMapa(
                    activacion.id_usuario,
                    transaction
                );
            }

            return {
                status: 200,
                mensaje: "Activación cancelada correctamente",
                activacion
            };
        }
    );
};

// Devolver una verificación sin información confidencial
const formatearVerificacion = (verificacion) => {

    return {
        id_verificacion: verificacion.id_verificacion,
        id_usuario: verificacion.id_usuario,
        tipo: verificacion.tipo,
        estado: verificacion.estado,
        fecha_emision: verificacion.fecha_emision,
        fecha_expiracion: verificacion.fecha_expiracion,
        fecha_validacion: verificacion.fecha_validacion
    };
};

// Aprobar una verificación de correo ficticia
const aprobarVerificacionAdmin = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "La aprobación manual solo está disponible en desarrollo"
        });
    }

    return gestionarRegistro(
        req,
        res,
        "id_verificacion",
        async (id_verificacion, transaction) => {

            // Buscar la verificación
            const verificacion =
                await adminQueries.buscarVerificacionAdmin(
                    id_verificacion,
                    transaction
                );

            if (!verificacion) {
                return {
                    status: 404,
                    mensaje: "Verificación no encontrada"
                };
            }

            // Comprobar que no es su propia verificación
            if (
                Number(verificacion.id_usuario) ===
                Number(req.usuario.id_usuario)
            ) {
                return {
                    status: 403,
                    mensaje: "No puedes aprobar tu propia verificación"
                };
            }

            // Comprobar el estado
            if (verificacion.estado !== "pendiente") {
                return {
                    status: 409,
                    mensaje: "La verificación ya ha sido resuelta"
                };
            }

            // Comprobar la fecha de expiración
            if (new Date(verificacion.fecha_expiracion) <= new Date()) {
                return {
                    status: 409,
                    mensaje: "La verificación ha caducado"
                };
            }

            // Solo verificaciones ficticias
            if (
                verificacion.tipo !== "email" ||
                !verificacion.codigo_hash.startsWith("DEMO-ADMIN-VERIF-")
            ) {
                return {
                    status: 403,
                    mensaje: "Solo se pueden aprobar verificaciones demo de correo"
                };
            }

            // Buscar el usuario
            const usuario =
                await adminQueries.buscarUsuarioAdmin(
                    verificacion.id_usuario,
                    transaction
                );

            if (!usuario) {
                return {
                    status: 404,
                    mensaje: "Usuario no encontrado"
                };
            }

            // Proteger cuentas reales y administrativas
            if (
                usuario.rol !== "usuario" ||
                !usuario.email.startsWith("prueba-verificacion-") ||
                !usuario.email.endsWith("@ejemplo.com")
            ) {
                return {
                    status: 403,
                    mensaje: "La cuenta no es una cuenta de prueba"
                };
            }

            if (
                !["activo", "pendiente"].includes(usuario.estado_cuenta)
            ) {
                return {
                    status: 409,
                    mensaje: "La cuenta no está disponible"
                };
            }

            if (usuario.email_verificado) {
                return {
                    status: 409,
                    mensaje: "El usuario ya tiene el correo verificado"
                };
            }

            // Actualizar la verificación
            await adminQueries.actualizarVerificacionAdmin(
                verificacion,
                {
                    estado: "validada",
                    fecha_validacion: new Date()
                },
                transaction
            );

            // Actualizar el usuario
            await adminQueries.actualizarContenidoAdmin(
                usuario,
                {
                    email_verificado: true
                },
                transaction
            );

            return {
                status: 200,
                mensaje: "Verificación aprobada correctamente",
                verificacion: formatearVerificacion(verificacion),
                usuario: {
                    id_usuario: usuario.id_usuario,
                    email_verificado: usuario.email_verificado,
                    estado_cuenta: usuario.estado_cuenta
                }
            };
        }
    );
};

// Rechazar una solicitud de verificación
const rechazarVerificacionAdmin = async (req, res) => {

    return gestionarRegistro(
        req,
        res,
        "id_verificacion",
        async (id_verificacion, transaction) => {

            // Buscar la verificación
            const verificacion =
                await adminQueries.buscarVerificacionAdmin(
                    id_verificacion,
                    transaction
                );

            if (!verificacion) {
                return {
                    status: 404,
                    mensaje: "Verificación no encontrada"
                };
            }

            // Evitar gestionar su propia verificación
            if (
                Number(verificacion.id_usuario) ===
                Number(req.usuario.id_usuario)
            ) {
                return {
                    status: 403,
                    mensaje: "No puedes rechazar tu propia verificación"
                };
            }

            // Comprobar que sigue pendiente
            if (verificacion.estado !== "pendiente") {
                return {
                    status: 409,
                    mensaje: "La verificación ya ha sido resuelta"
                };
            }

            const datos = {
                estado: "rechazada",
                fecha_validacion: null
            };

            // Invalidar el código si todavía no ha caducado
            if (new Date(verificacion.fecha_expiracion) > new Date()) {
                datos.fecha_expiracion = new Date();
            }

            // Actualizar la verificación
            await adminQueries.actualizarVerificacionAdmin(
                verificacion,
                datos,
                transaction
            );

            return {
                status: 200,
                mensaje: "Verificación rechazada correctamente",
                verificacion: formatearVerificacion(verificacion)
            };
        }
    );
};

module.exports = {

    // Bloque 1 - Consultas generales
    consultarRecurso,
    obtenerEstadisticas,
    obtenerMensajesAdmin,
    obtenerRespuestasAdmin,

    // Bloque 2 - Cuentas y seguridad
    suspenderUsuario,
    reactivarUsuario,
    gestionarDenuncia,

    // Bloque 3 - Moderación
    moderarPerfil,
    visualizarFotografiaAdmin,
    moderarFotografia,
    desactivarMatchAdmin,
    cancelarSesionAdmin,

    // Bloque 4 - Preguntas a ciegas
    crearPreguntaAdmin,
    modificarPreguntaAdmin,
    desactivarPreguntaAdmin,

    // Bloque 5 - Intereses
    crearInteresAdmin,
    modificarInteresAdmin,
    eliminarInteresAdmin,

    // Bloque 6 - Planes
    crearPlanAdmin,
    modificarPlanAdmin,

    // Bloque 7 - Servicios
    crearServicioAdmin,
    modificarServicioAdmin,

    // Bloque 8 - Suscripciones
    cancelarSuscripcionAdmin,

    // Bloque 9 - Compras
    confirmarCompraAdmin,
    cancelarCompraAdmin,

    // Bloque 10 - Activaciones
    cancelarActivacionAdmin,

    // Bloque 11 - Verificaciones
    aprobarVerificacionAdmin,
    rechazarVerificacionAdmin
};