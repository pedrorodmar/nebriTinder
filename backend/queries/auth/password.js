const bcrypt = require("bcryptjs");
const { sequelize, Usuario } = require("../../models");
const { crearNotificacion } = require("../../utils/crearNotificacion");
const { invalidarTokensRecuperacionPendientes } = require("./recuperacionPassword");

// Cambiar contraseña de un usuario autenticado y revocar sesiones anteriores
const cambiarPasswordUsuario = async ({
    id_usuario,
    password_actual,
    password_nueva
}) => {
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

        const passwordCorrecta = await bcrypt.compare(
            password_actual,
            usuario.password_hash
        );

        if (!passwordCorrecta) {
            return {
                status: 401,
                mensaje: "La contraseña actual no es correcta"
            };
        }

        if (password_nueva === password_actual) {
            return {
                status: 400,
                mensaje: "La nueva contraseña debe ser distinta a la actual"
            };
        }

        const passwordHash = await bcrypt.hash(password_nueva, 10);
        const nuevaVersion = Number(usuario.token_version ?? 0) + 1;

        await usuario.update({
            password_hash: passwordHash,
            token_version: nuevaVersion
        }, { transaction });

        await invalidarTokensRecuperacionPendientes(usuario.id_usuario, ahora, transaction);

        await crearNotificacion(
            usuario.id_usuario,
            "SEGURIDAD",
            "Tu contraseña se ha actualizado correctamente. Se han cerrado tus sesiones activas.",
            transaction
        );

        return {
            status: 200,
            mensaje: "Contraseña actualizada correctamente. Vuelve a iniciar sesión."
        };
    });
};

module.exports = {
    cambiarPasswordUsuario
};
