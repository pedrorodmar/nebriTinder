require("dotenv").config();

const cloudinary = require("../config/cloudinary");

// Comprobar la conexión con Cloudinary
const comprobarConexion = async () => {

    try {

        const resultado = await cloudinary.api.ping();

        console.log("Conexión con Cloudinary correcta");
        console.log("Estado:", resultado.status);

    } catch (error) {

        console.error("Error al conectar con Cloudinary:", error.message);
    }
};

comprobarConexion();