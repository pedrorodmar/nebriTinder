const minimapaQueries = require("../queries/minimapa");
const premiumQueries = require("../queries/premiumGundo");

const DURACION_PRESENCIA_MINUTOS = 5;
const MAXIMO_USUARIOS_MAPA = 50;

// Obtener el acceso vigente al minimapa
const obtenerAccesoMapa = async (id_usuario, transaction) => {

    const suscripcion =
        await premiumQueries.buscarSuscripcionVigente(
            id_usuario,
            transaction
        );

    // Comprobar si el plan vigente incluye el minimapa
    const suscripcionMapa = suscripcion && suscripcion.plan.minimapa_incluido
        ? suscripcion
        : null;

    const activaciones =
        await premiumQueries.obtenerActivacionesVigentes(
            id_usuario,
            "MAPA_24H",
            transaction
        );

    // Las activaciones están ordenadas por fecha de fin ascendente
    const activacion = activaciones.length > 0
        ? activaciones[activaciones.length - 1]
        : null;

    if (!suscripcionMapa && !activacion) {
        return {
            disponible: false,
            origen: null,
            fin: null
        };
    }

    // Conservar el acceso con la fecha de caducidad más lejana
    if (suscripcionMapa && (!activacion || new Date(suscripcionMapa.fin) >= new Date(activacion.fin))) {
        return {
            disponible: true,
            origen: "suscripcion",
            fin: suscripcionMapa.fin
        };
    }

    return {
        disponible: true,
        origen: "compra",
        fin: activacion.fin
    };
};

// Comprobar si el usuario puede aparecer públicamente
const privacidadPermiteMapa = async (id_usuario, transaction) => {

    const privacidad =
        await minimapaQueries.buscarPrivacidadMapa(
            id_usuario,
            transaction
        );

    return Boolean(
        privacidad &&
        !privacidad.solicita_modo_discreto &&
        privacidad.mostrar_en_descubrimiento
    );
};

// Comprobar los requisitos para participar en el minimapa
const comprobarParticipacionMapa = async (
    id_usuario,
    transaction
) => {

    const usuario =
        await minimapaQueries.buscarUsuarioMapa(
            id_usuario,
            transaction
        );

    if (
        !usuario ||
        usuario.estado_cuenta !== "activo" ||
        usuario.rol !== "usuario"
    ) {
        return {
            permitido: false,
            mensaje: "La cuenta no está disponible"
        };
    }

    const acceso = await obtenerAccesoMapa(
        id_usuario,
        transaction
    );

    if (!acceso.disponible) {
        return {
            permitido: false,
            mensaje: "No dispones de acceso al minimapa"
        };
    }

    const configuracion =
        await minimapaQueries.buscarConfiguracionMapa(
            id_usuario,
            transaction
        );

    if (
        !configuracion ||
        !configuracion.consentimiento ||
        !configuracion.visible_mapa
    ) {
        return {
            permitido: false,
            mensaje: "Debes aceptar el consentimiento y activar la visibilidad"
        };
    }

    const privacidad = await privacidadPermiteMapa(
        id_usuario,
        transaction
    );

    if (!privacidad) {
        return {
            permitido: false,
            mensaje: "Tu configuración de privacidad no permite aparecer en el minimapa"
        };
    }

    const perfil = await minimapaQueries.buscarPerfilMapa(
        id_usuario,
        transaction
    );

    if (!perfil) {
        return {
            permitido: false,
            mensaje: "Debes crear un perfil antes de utilizar el minimapa"
        };
    }

    return {
        permitido: true,
        acceso,
        perfil
    };
};

// Consultar si el usuario dispone del minimapa
const comprobarAccesoMapa = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;

        const acceso = await obtenerAccesoMapa(id_usuario);

        return res.status(200).json(acceso);

    } catch (error) {

        console.error("Error al comprobar el acceso:", error);

        return res.status(500).json({
            mensaje: "Error al comprobar el acceso al minimapa"
        });
    }
};

// Consultar las zonas del minimapa
const obtenerZonas = async (req, res) => {

    try {

        const acceso = await obtenerAccesoMapa(
            req.usuario.id_usuario
        );

        if (!acceso.disponible) {
            return res.status(403).json({
                mensaje: "No dispones de acceso al minimapa"
            });
        }

        const zonas =
            await minimapaQueries.obtenerZonasMapa();

        return res.status(200).json(zonas);

    } catch (error) {

        console.error("Error al obtener zonas:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las zonas"
        });
    }
};

// Consultar la configuración personal del minimapa
const obtenerConfiguracion = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;

        const configuracion =
            await minimapaQueries.buscarConfiguracionMapa(
                id_usuario
            );

        if (!configuracion) {
            return res.status(200).json({
                consentimiento: false,
                visible_mapa: false,
                fecha_consentimiento: null
            });
        }

        return res.status(200).json(configuracion);

    } catch (error) {

        console.error("Error al obtener configuración:", error);

        return res.status(500).json({
            mensaje: "Error al obtener la configuración"
        });
    }
};

// Actualizar el consentimiento y visibilidad del minimapa
const actualizarConfiguracion = async (req, res) => {

    const id_usuario = req.usuario.id_usuario;

    const {
        consentimiento,
        visible_mapa
    } = req.body || {};

    if (
        typeof consentimiento !== "boolean" ||
        typeof visible_mapa !== "boolean"
    ) {
        return res.status(400).json({
            mensaje: "La configuración debe contener valores booleanos"
        });
    }

    if (!consentimiento && visible_mapa) {
        return res.status(400).json({
            mensaje: "No puedes aparecer en el mapa sin consentimiento"
        });
    }

    try {

        const resultado =
            await minimapaQueries.ejecutarTransaccionMapa(
                async transaction => {

                    const usuario =
                        await minimapaQueries.buscarUsuarioMapa(
                            id_usuario,
                            transaction
                        );

                    if (!usuario || usuario.estado_cuenta !== "activo") {
                        return {
                            status: 403,
                            mensaje: "La cuenta no está disponible"
                        };
                    }

                    if (visible_mapa) {

                        const acceso = await obtenerAccesoMapa(
                            id_usuario,
                            transaction
                        );

                        const privacidad = await privacidadPermiteMapa(
                            id_usuario,
                            transaction
                        );

                        if (!acceso.disponible || !privacidad) {
                            return {
                                status: 403,
                                mensaje: "No puedes activar la visibilidad del minimapa"
                            };
                        }
                    }

                    let configuracion =
                        await minimapaQueries.buscarConfiguracionMapa(
                            id_usuario,
                            transaction
                        );

                    if (!configuracion) {

                        configuracion =
                            await minimapaQueries.crearConfiguracionMapa({
                                id_usuario,
                                consentimiento,
                                visible_mapa,
                                fecha_consentimiento: new Date()
                            }, transaction);

                    } else {

                        const datos = {
                            consentimiento,
                            visible_mapa
                        };

                        if (
                            Boolean(configuracion.consentimiento) !==
                            consentimiento
                        ) {
                            datos.fecha_consentimiento = new Date();
                        }

                        await minimapaQueries.actualizarConfiguracionMapa(
                            configuracion,
                            datos,
                            transaction
                        );
                    }

                    // Retirar al usuario si deja de ser visible
                    if (!consentimiento || !visible_mapa) {

                        await minimapaQueries.eliminarPresenciaMapa(
                            id_usuario,
                            transaction
                        );
                    }

                    return {
                        status: 200,
                        mensaje: "Configuración actualizada correctamente",
                        configuracion
                    };
                }
            );

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        console.error("Error al actualizar configuración:", error);

        return res.status(500).json({
            mensaje: "Error al actualizar la configuración"
        });
    }
};

// Registrar o renovar la presencia de un usuario
const registrarPresencia = async (req, res) => {

    const id_usuario = req.usuario.id_usuario;

    // Comprobar que la sesión tiene una fecha de expiración válida
    if (!Number.isFinite(req.usuario.exp)) {
        return res.status(401).json({
            mensaje: "La sesión no tiene una expiración válida"
        });
    }

    const { id_zona } = req.body || {};

    if (!Number.isSafeInteger(id_zona) || id_zona <= 0) {

        return res.status(400).json({
            mensaje: "Identificador de zona incorrecto"
        });
    }

    try {

        const resultado =
            await minimapaQueries.ejecutarTransaccionMapa(
                async transaction => {

                    const participacion =
                        await comprobarParticipacionMapa(
                            id_usuario,
                            transaction
                        );

                    if (!participacion.permitido) {
                        return {
                            status: 403,
                            mensaje: participacion.mensaje
                        };
                    }

                    const zona =
                        await minimapaQueries.buscarZonaMapa(
                            id_zona,
                            transaction
                        );

                    if (!zona) {
                        return {
                            status: 404,
                            mensaje: "Zona no encontrada"
                        };
                    }

// Calcular la duración máxima de la presencia
                    const ahora = new Date();

                    const expiracionPresencia =
                        ahora.getTime() +
                        DURACION_PRESENCIA_MINUTOS * 60 * 1000;

                    // Obtener la expiración del acceso premium
                    const expiracionAcceso =
                        new Date(participacion.acceso.fin).getTime();

                    // Obtener la expiración de la sesión JWT
                    const expiracionSesion =
                        req.usuario.exp * 1000;

                    // Utilizar la fecha de expiración más próxima
                    const fecha_expiracion = new Date(
                        Math.min(
                            expiracionPresencia,
                            expiracionAcceso,
                            expiracionSesion
                        )
                    );

                    let presencia =
                        await minimapaQueries.buscarPresenciaMapa(
                            id_usuario,
                            transaction
                        );

                    const datos = {
                        id_zona,
                        ultima_actualizacion: ahora,
                        fecha_expiracion
                    };

                    if (!presencia) {

                        presencia =
                            await minimapaQueries.crearPresenciaMapa({
                                id_usuario,
                                ...datos
                            }, transaction);

                    } else {

                        await minimapaQueries.actualizarPresenciaMapa(
                            presencia,
                            datos,
                            transaction
                        );
                    }

                    return {
                        status: 200,
                        mensaje: "Presencia actualizada correctamente",
                        presencia
                    };
                }
            );

        return res.status(resultado.status).json(resultado);

    } catch (error) {

        console.error("Error al registrar presencia:", error);

        return res.status(500).json({
            mensaje: "Error al registrar la presencia"
        });
    }
};

// Obtener los usuarios disponibles en la misma zona
const obtenerUsuariosMapa = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;

        const participacion =
            await comprobarParticipacionMapa(id_usuario);

        if (!participacion.permitido) {

            return res.status(403).json({
                mensaje: participacion.mensaje
            });
        }

        const presencia =
            await minimapaQueries.buscarPresenciaMapa(
                id_usuario
            );

        if (
            !presencia ||
            new Date(presencia.fecha_expiracion) <= new Date()
        ) {
            return res.status(409).json({
                mensaje: "Debes entrar al minimapa antes de consultar usuarios"
            });
        }

        const presencias =
            await minimapaQueries.obtenerPresenciasZona(
                presencia.id_zona,
                id_usuario
            );

        const usuarios = [];

        for (const candidato of presencias) {

            // Comprobar bloqueos
            const bloqueo =
                await minimapaQueries.buscarBloqueoMapa(
                    id_usuario,
                    candidato.id_usuario
                );

            if (bloqueo) {
                continue;
            }

            // Comprobar acceso, privacidad y consentimiento
            const datos =
                await comprobarParticipacionMapa(
                    candidato.id_usuario
                );

            if (!datos.permitido) {
                continue;
            }

            // Comprobar que sigue presente en la misma zona
            const presenciaCandidato =
                await minimapaQueries.buscarPresenciaMapa(
                    candidato.id_usuario
                );

            if (
                !presenciaCandidato ||
                Number(presenciaCandidato.id_zona) !==
                    Number(presencia.id_zona) ||
                new Date(presenciaCandidato.fecha_expiracion) <=
                    new Date()
            ) {
                continue;
            }

            usuarios.push(datos.perfil);

            if (usuarios.length >= MAXIMO_USUARIOS_MAPA) {
                break;
            }
        }

        return res.status(200).json({
            id_zona: presencia.id_zona,
            total: usuarios.length,
            usuarios
        });

    } catch (error) {

        console.error("Error al obtener usuarios del mapa:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los usuarios del minimapa"
        });
    }
};

// Eliminar la presencia del usuario en el minimapa
const salirMapa = async (req, res) => {

    try {

        const id_usuario = req.usuario.id_usuario;

        await minimapaQueries.ejecutarTransaccionMapa(
            async transaction => {

                await minimapaQueries.buscarUsuarioMapa(
                    id_usuario,
                    transaction
                );

                await minimapaQueries.eliminarPresenciaMapa(
                    id_usuario,
                    transaction
                );
            }
        );

        return res.status(200).json({
            mensaje: "Has salido del minimapa correctamente"
        });

    } catch (error) {

        console.error("Error al salir del minimapa:", error);

        return res.status(500).json({
            mensaje: "Error al salir del minimapa"
        });
    }
};

module.exports = {

    // Bloque 1 - Acceso al minimapa
    comprobarAccesoMapa,

    // Bloque 2 - Zonas
    obtenerZonas,

    // Bloque 3 - Configuración
    obtenerConfiguracion,
    actualizarConfiguracion,

    // Bloque 4 - Presencia
    registrarPresencia,
    salirMapa,

    // Bloque 5 - Usuarios disponibles
    obtenerUsuariosMapa
};