
require("dotenv").config();

const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { Usuario, sequelize } = require("../models");

async function resetPasswordPrueba() {
    try {
        // Buscar nuestro usuario de prueba
        const usuario = await Usuario.findOne({
            where: {
                email: "pruebalogin@ejemplo.com"
            }
        });

        if (!usuario) {
            console.log("Usuario no encontrado");
            return;
        }

        // Generar una contraseña nueva
        const password = crypto.randomBytes(12).toString("hex");

        // Crear su hash mediante bcrypt
        const passwordHash = await bcrypt.hash(password, 10);

        // Actualizar únicamente la contraseña
        await usuario.update({
            password_hash: passwordHash
        });

        await usuario.reload();

        // Comprobar que funciona
        const correcto = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        console.log("ID:", usuario.id_usuario);
        console.log("Contraseña actualizada:", correcto);
        console.log("Email:", usuario.email);
        console.log("Nueva contraseña:", password);

    } catch (error) {
        console.error("Error:", error);
    } finally {
        await sequelize.close();
    }
}

resetPasswordPrueba();
