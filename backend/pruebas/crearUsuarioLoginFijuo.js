
require("dotenv").config();

const bcrypt = require("bcryptjs");
const { Usuario, sequelize } = require("../models");

async function crearUsuarioLoginFijo() {
    try {
        // Credenciales SOLO para pruebas locales
        const email = "loginprueba2@ejemplo.com";
        const password = "NebriPrueba2026!";

        // Convertimos la contraseña a un hash
        const passwordHash = await bcrypt.hash(password, 10);

        // Buscamos si ya existe este usuario de prueba
        let usuario = await Usuario.findOne({
            where: { email }
        });

        if (!usuario) {
            // Crear un usuario nuevo
            usuario = await Usuario.create({
                email,
                password_hash: passwordHash,
                fecha_registro: new Date(),
                email_verificado: true,
                estado_cuenta: "activo",
                rol: "usuario",
                fecha_eliminacion: null
            });
        } else {
            // Si repetimos la prueba, actualizamos su contraseña
            await usuario.update({
                password_hash: passwordHash
            });
        }

        // Consultar de nuevo los datos guardados en MySQL
        await usuario.reload();

        // Verificar la contraseña contra la base de datos
        const correcto = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        console.log("ID:", usuario.id_usuario);
        console.log("Email:", usuario.email);
        console.log("Contraseña verificada:", correcto);
        console.log("Usuario activo:", usuario.estado_cuenta);

    } catch (error) {
        console.error("ERROR:", error);
    } finally {
        await sequelize.close();
    }
}

crearUsuarioLoginFijo();
