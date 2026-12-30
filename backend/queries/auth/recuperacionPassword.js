const bcrypt = require("bcryptjs");
const { Op } = require("sequelize");
const { sequelize, Usuario, RecuperacionPassword } = require("../../models");
const { generarTokenAuth, hashTokenAuth } = require("../../utils/tokensAuth");
const { crearNotificacion } = require("../../utils/crearNotificacion");

const COOLDOWN_RECUPERACION_MS = 60 * 1000;
const TTL_RECUPERACION_MS = 30 * 60 * 1000;

// Invalidar tokens pendientes previos sin alargar la fecha si ya habían caducado
const invalidarTokensRecuperacionPendientes = async (id_usuario, ahora, transaction) => {
    await RecuperacionPassword.update(
        {
            estado: "invalidada",
            fecha_expiracion: ahora
        },
        {
            where: {
                id_usuario,
                estado: "pendiente",
                fecha_expiracion: { [Op.gt]: ahora }
            },
            transaction
        }
    );

    await RecuperacionPassword.update(
        {
            estado: "invalidada"
        },
        {
            where: {
                id_usuario,
                estado: "pendiente",
                fecha_expiracion: { [Op.lte]: ahora }
            },
            transaction
        }
    );
};

// Emitir un token de recuperación si el usuario existe, está activo y no está en cooldown
const solicitarRecuperacionPassword = async (emailLimpio) => {
    return sequelize.transaction(async (transaction) => {
        const ahora = new Date();

        const usuario = await Usuario.findOne({
            where: { email: emailLimpio },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        // Anti-enumeración: no se revela al controlador HTTP el motivo de no envío
        if (!usuario || usuario.estado_cuenta !== "activo") {
            return { enviar: false };
        }

        const ultimo = await RecuperacionPassword.findOne({
            where: { id_usuario: usuario.id_usuario },
            order: [["fecha_emision", "DESC"], ["id_recuperacion", "DESC"]],
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (ultimo) {
            const transcurrido = ahora.getTime() - new Date(ultimo.fecha_emision).getTime();

            if (transcurrido < COOLDOWN_RECUPERACION_MS) {
                return { enviar: false };
            }
        }

        await invalidarTokensRecuperacionPendientes(usuario.id_usuario, ahora, transaction);

        const tokenPlano = generarTokenAuth();
        const tokenHash = hashTokenAuth(tokenPlano);
        const fechaExpiracion = new Date(ahora.getTime() + TTL_RECUPERACION_MS);

        const registro = await RecuperacionPassword.create({
            id_usuario: usuario.id_usuario,
            token_hash: tokenHash,
            fecha_emision: ahora,
            fecha_expiracion: fechaExpiracion,
            fecha_uso: null,
            estado: "pendiente"
        }, { transaction });

        return {
            enviar: true,
            email: usuario.email,
            tokenPlano,
            id_recuperacion: registro.id_recuperacion
        };
    });
};

// Invalidar un registro concreto si el envío del correo falló tras el commit
const marcarRecuperacionInvalidada = async (id_recuperacion) => {
    return sequelize.transaction(async (transaction) => {
        const ahora = new Date();

        const registro = await RecuperacionPassword.findByPk(id_recuperacion, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!registro || registro.estado !== "pendiente") {
            return;
        }

        const datos = { estado: "invalidada" };

        if (new Date(registro.fecha_expiracion) > ahora) {
            datos.fecha_expiracion = ahora;
        }

        await registro.update(datos, { transaction });
    });
};

// Validar el token, actualizar la contraseña, revocar sesiones y notificar
const restablecerPasswordConToken = async ({ tokenPlano, password_nueva }) => {
    const tokenHash = hashTokenAuth(tokenPlano);

    return sequelize.transaction(async (transaction) => {
        const ahora = new Date();

        // Lectura previa sin bloqueo para respetar el orden de lock: Usuario -> RecuperacionPassword
        const referencia = await RecuperacionPassword.findOne({
            where: { token_hash: tokenHash },
            attributes: ["id_recuperacion", "id_usuario"],
            transaction
        });

        if (!referencia) {
            return {
                status: 404,
                mensaje: "Enlace de recuperación no válido o no encontrado"
            };
        }

        const usuario = await Usuario.findByPk(referencia.id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        const registro = await RecuperacionPassword.findByPk(referencia.id_recuperacion, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!registro) {
            return {
                status: 404,
                mensaje: "Enlace de recuperación no válido o no encontrado"
            };
        }

        if (registro.estado === "expirada") {
            return {
                status: 410,
                mensaje: "El enlace de recuperación ha caducado"
            };
        }

        if (registro.estado !== "pendiente") {
            return {
                status: 409,
                mensaje: "Este enlace de recuperación ya no está disponible"
            };
        }

        // Al devolver sin lanzar excepción, Sequelize confirma el cambio a 'expirada'
        if (new Date(registro.fecha_expiracion) <= ahora) {
            await registro.update({ estado: "expirada" }, { transaction });

            return {
                status: 410,
                mensaje: "El enlace de recuperación ha caducado"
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

        const passwordHash = await bcrypt.hash(password_nueva, 10);
        const nuevaVersion = Number(usuario.token_version ?? 0) + 1;

        await usuario.update({
            password_hash: passwordHash,
            token_version: nuevaVersion
        }, { transaction });

        await registro.update({
            estado: "usada",
            fecha_uso: ahora
        }, { transaction });

        await invalidarTokensRecuperacionPendientes(usuario.id_usuario, ahora, transaction);

        await crearNotificacion(
            usuario.id_usuario,
            "SEGURIDAD",
            "Tu contraseña se ha restablecido correctamente. Se han cerrado tus sesiones activas.",
            transaction
        );

        return {
            status: 200,
            mensaje: "Contraseña restablecida correctamente. Ya puedes iniciar sesión."
        };
    });
};

module.exports = {
    invalidarTokensRecuperacionPendientes,
    solicitarRecuperacionPassword,
    marcarRecuperacionInvalidada,
    restablecerPasswordConToken
};
