
require("dotenv").config();

const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const { Usuario, sequelize } = require("../models");

async function crearUsuarioPrueba() {
    try {
        const email = "pruebalogin@ejemplo.com";

        // Comprobar si ya existe
        const existe = await Usuario.findOne({
            where: { email }
        });

        if (existe) {
            console.log("El usuario de prueba ya existe");
            return;
        }

        // Generar una contraseña de prueba
        const password = crypto.randomBytes(12).toString("hex");

        // Crear el hash de la contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Guardar usuario en MySQL
        const usuario = await Usuario.create({
            email: email,
            password_hash: passwordHash,
            fecha_registro: new Date(),
            email_verificado: true,
            estado_cuenta: "activo",
            rol: "usuario",
            fecha_eliminacion: null
        });

        console.log("Usuario creado correctamente");
        console.log("ID:", usuario.id_usuario);
        console.log("Email:", email);
        console.log("Contraseña:", password);

    
    } catch (error) {
        console.error("ERROR COMPLETO:");
        console.error(error);

        console.error("Tipo de error:", error?.name);
        console.error("Mensaje SQL:", error?.parent?.sqlMessage);
    }
    finally {
            await sequelize.close();
    }
}

crearUsuarioPrueba();
