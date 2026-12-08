
require("dotenv").config();

const { Usuario, Perfil, sequelize } = require("../models");

async function crearPerfilPrueba() {
    try {
        // Buscar nuestro usuario de prueba
        const usuario = await Usuario.findOne({
            where: {
                email: "loginprueba2@ejemplo.com"
            }
        });

        if (!usuario) {
            console.log("Usuario no encontrado");
            return;
        }

        // Comprobar si ya tiene un perfil
        const perfilExistente = await Perfil.findOne({
            where: {
                id_usuario: usuario.id_usuario
            }
        });

        if (perfilExistente) {
            console.log("El usuario ya tiene un perfil");
            console.log("ID perfil:", perfilExistente.id_perfil);
            return;
        }

        // Crear un perfil en MySQL
        const perfil = await Perfil.create({
            id_usuario: usuario.id_usuario,
            nombre: "Usuario Prueba",
            fecha_nacimiento: "2001-06-15",
            genero: "masculino",
            descripcion: "Perfil de prueba de NebriTinder",
            ciudad: "Madrid",
            tipo_relacion: "Soltero"
        });

        console.log("Perfil creado correctamente");
        console.log("ID perfil:", perfil.id_perfil);
        console.log("ID usuario:", perfil.id_usuario);

    } catch (error) {
        console.error("Error al crear el perfil:", error);
    } finally {
        await sequelize.close();
    }
}

crearPerfilPrueba();
