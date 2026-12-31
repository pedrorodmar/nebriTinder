const { crearNotificacionEnBD } = require("../queries/notificaciones");

const crearNotificacion= async (idUsuario, tipo, datos, transaction) =>{

    //Obtenemos el contenido de la notificacion
    const contenido = typeof datos === "string"
        ? datos
        :datos?.contenido;
    
    const id = Number(idUsuario);

    //Validamos el identificador
    if (!Number.isSafeInteger(id) || id <= 0){
        throw new Error ("ID de usuario no valido")
    }

     // Validamos el tipo de notificacion
    if (
        typeof tipo !== "string" ||
        tipo.trim().length === 0 ||
        tipo.length > 40
    ) {
        throw new Error("Tipo de notificacion no valido");
    }

    // Validamos el contenido
    if (
        typeof contenido !== "string" ||
        contenido.trim().length === 0 ||
        contenido.length > 255
    ) {
        throw new Error("Contenido de notificacion no valido");
    }

   // Guardamos la notificacion en MySQL mediante Sequelize
   return await crearNotificacionEnBD({
        id_usuario: id,
        tipo: tipo.trim(),
        contenido: contenido.trim(),
        fecha_creacion: new Date(),
        leida: false
    }, transaction);
}


module.exports = { crearNotificacion };