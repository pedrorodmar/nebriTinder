
require("dotenv").config();

const sequelize = require("../config/database");

async function comprobarBD() {
    try {
        console.log("Comprobando conexión con MySQL...");

        await sequelize.authenticate();

        console.log("Conexión con MySQL correcta");
        console.log("Sequelize funciona correctamente");

    } catch (error) {
        console.error("Error de conexión");
        console.error("Tipo:", error.name);
        console.error(
            "Código:",
            error.original?.code || error.parent?.code || "No disponible"
        );
        console.error("Mensaje:", error.message);

    } finally {
        await sequelize.close();
    }
}

comprobarBD();
