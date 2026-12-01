
require("dotenv").config();

const { Usuario } = require("../models");
const sequelize = require("../config/database");

async function probarUsuario() {
    try {
        const usuario = await Usuario.findOne({
            attributes: [
                "id_usuario",
                "email",
                "estado_cuenta"
            ]
        });

        if (!usuario) {
            console.log("No hay usuarios en la base de datos");
            return;
        }

        console.log("Usuario encontrado:");
        console.log(usuario.toJSON());

    } catch (error) {
        console.error("Error al consultar usuarios:");
        console.error(error.message);

    } finally {
        await sequelize.close();
    }
}

probarUsuario();
