const { Op } = require("sequelize");
const { sequelize, Usuario, VerificacionCuenta } = require("../../models");
const { generarTokenAuth, hashTokenAuth } = require("../../utils/tokensAuth");
const { crearNotificacion } = require("../../utils/crearNotificacion");

const COOLDOWN_VERIFICACION_MS = 60 * 1000;
const TTL_VERIFICACION_EMAIL_MS = 24 * 60 * 60 * 1000;

// Invalidar verificaciones de correo pendientes sin alargar expiraciones pasadas
const invalidarVerificacionesEmailPendientes = async (id_usuario, ahora, transaction) => {
    await VerificacionCuenta.update(
        {
            estado: "rechazada",
            fecha_validacion: null,
            fecha_expiracion: ahora
        },
        {
            where: {
                id_usuario,
                tipo: "email",
                estado: "pendiente",
                fecha_expiracion: { [Op.gt]: ahora }
            },
            transaction
        }
    );

    await VerificacionCuenta.update(
        {
            estado: "rechazada",
            fecha_validacion: null
        },
        {
            where: {
                id_usuario,
                tipo: "email",
                estado: "pendiente",
                fecha_expiracion: { [Op.lte]: ahora }
            },
            transaction
        }
    );
};

// Solicitar un nuevo enlace de verificación de correo
const solicitarVerificacionEmail = async (id_usuario) => {
    return sequelize.transaction(async (transaction) => {
        const ahora = new Date();

        const usuario = await Usuario.findByPk(id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!usuario) {
            return {
                status: 404,
                mensaje: "Usuario no encontrado"
            };
        }

        if (usuario.estado_cuenta !== "activo") {
            return {
                status: 403,
                mensaje: "La cuenta no está activa"
            };
        }

        if (usuario.email_verificado) {
            return {
                status: 409,
                mensaje: "Tu correo electrónico ya está verificado"
            };
        }

        // Ignorar registros demo del panel admin para no interferir con pruebas del equipo
        const ultima = await VerificacionCuenta.findOne({
            where: {
                id_usuario,
                tipo: "email",
                codigo_hash: { [Op.notLike]: "DEMO-ADMIN-VERIF-%" }
            },
            order: [["fecha_emision", "DESC"], ["id_verificacion", "DESC"]],
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (ultima) {
            const transcurrido = ahora.getTime() - new Date(ultima.fecha_emision).getTime();

            if (transcurrido < COOLDOWN_VERIFICACION_MS) {
                const retryAfter = Math.max(
                    1,
                    Math.ceil((COOLDOWN_VERIFICACION_MS - transcurrido) / 1000)
                );

                return {
                    status: 429,
                    mensaje: `Espera ${retryAfter} segundos antes de solicitar otro enlace`,
                    retryAfter
                };
            }
        }

        await invalidarVerificacionesEmailPendientes(id_usuario, ahora, transaction);

        const tokenPlano = generarTokenAuth();
        const tokenHash = hashTokenAuth(tokenPlano);
        const fechaExpiracion = new Date(ahora.getTime() + TTL_VERIFICACION_EMAIL_MS);

        const verificacion = await VerificacionCuenta.create({
            id_usuario,
            tipo: "email",
            codigo_hash: tokenHash,
            fecha_emision: ahora,
            fecha_expiracion: fechaExpiracion,
            fecha_validacion: null,
            estado: "pendiente"
        }, { transaction });

        return {
            status: 200,
            email: usuario.email,
            tokenPlano,
            id_verificacion: verificacion.id_verificacion
        };
    });
};

// Rechazar una verificación concreta si falló el envío de correo tras el commit
const marcarVerificacionEmailRechazada = async (id_verificacion) => {
    return sequelize.transaction(async (transaction) => {
        const ahora = new Date();

        const verificacion = await VerificacionCuenta.findByPk(id_verificacion, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!verificacion || verificacion.estado !== "pendiente") {
            return;
        }

        const datos = {
            estado: "rechazada",
            fecha_validacion: null
        };

        if (new Date(verificacion.fecha_expiracion) > ahora) {
            datos.fecha_expiracion = ahora;
        }

        await verificacion.update(datos, { transaction });
    });
};

// Confirmar el correo electrónico a partir del token recibido
const confirmarVerificacionEmail = async (tokenPlano) => {
    const tokenHash = hashTokenAuth(tokenPlano);

    return sequelize.transaction(async (transaction) => {
        const ahora = new Date();

        // Lectura previa sin bloqueo para respetar el orden de lock: Usuario -> VerificacionCuenta
        const referencia = await VerificacionCuenta.findOne({
            where: {
                codigo_hash: tokenHash,
                tipo: "email"
            },
            attributes: ["id_verificacion", "id_usuario"],
            transaction
        });

        if (!referencia) {
            return {
                status: 404,
                mensaje: "Enlace de verificación no encontrado"
            };
        }

        const usuario = await Usuario.findByPk(referencia.id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const verificacion = await VerificacionCuenta.findByPk(referencia.id_verificacion, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!verificacion) {
            return {
                status: 404,
                mensaje: "Enlace de verificación no encontrado"
            };
        }

        if (verificacion.estado !== "pendiente") {
            return {
                status: 409,
                mensaje: "Este enlace de verificación ya ha sido utilizado o invalidado"
            };
        }

        // No se cambia el estado porque el ENUM de verificacion_cuenta no tiene 'expirada'
        // y así los reintentos siguen devolviendo 410 de forma consistente
        if (new Date(verificacion.fecha_expiracion) <= ahora) {
            return {
                status: 410,
                mensaje: "El enlace de verificación ha caducado"
            };
        }

        if (!usuario) {
            return {
                status: 404,
                mensaje: "Usuario no encontrado"
            };
        }

        if (usuario.estado_cuenta !== "activo") {
            return {
                status: 403,
                mensaje: "La cuenta no está activa"
            };
        }

        if (usuario.email_verificado) {
            return {
                status: 409,
                mensaje: "El correo electrónico ya está verificado"
            };
        }

        await verificacion.update({
            estado: "validada",
            fecha_validacion: ahora
        }, { transaction });

        await usuario.update({
            email_verificado: true
        }, { transaction });

        await invalidarVerificacionesEmailPendientes(usuario.id_usuario, ahora, transaction);

        await crearNotificacion(
            usuario.id_usuario,
            "SEGURIDAD",
            "Tu correo electrónico ha sido verificado correctamente.",
            transaction
        );

        return {
            status: 200,
            mensaje: "Correo electrónico verificado correctamente"
        };
    });
};

module.exports = {
    invalidarVerificacionesEmailPendientes,
    solicitarVerificacionEmail,
    marcarVerificacionEmailRechazada,
    confirmarVerificacionEmail
};