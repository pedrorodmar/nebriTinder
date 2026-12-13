const {
    Perfil,
    Fotografia,
    MatchUsuario,
    SesionACiegas,
    Interaccion
} = require("../../models");

// Buscar un perfil
const buscarPerfilAdmin = async (id_perfil, transaction) => {
    return await Perfil.findByPk(id_perfil, {
        transaction,
        lock: true
    });
};

// Buscar una fotografía
const buscarFotografiaAdmin = async (id_foto, transaction) => {
    return await Fotografia.findByPk(id_foto, {
        transaction,
        lock: true
    });
};

// Buscar un match
const buscarMatchAdmin = async (id_match, transaction) => {
    return await MatchUsuario.findByPk(id_match, {
        transaction,
        lock: true
    });
};

// Buscar una sesión a ciegas
const buscarSesionAdmin = async (id_sesion, transaction) => {
    return await SesionACiegas.findByPk(id_sesion, {
        transaction,
        lock: true
    });
};

// Actualizar un registro
const actualizarContenidoAdmin = async (
    registro,
    datos,
    transaction
) => {

    return await registro.update(datos, {
        transaction
    });
};

// Retirar las interacciones entre dos usuarios
const retirarInteraccionesAdmin = async (
    id_usuario1,
    id_usuario2,
    transaction
) => {

    const parejas = [
        [id_usuario1, id_usuario2],
        [id_usuario2, id_usuario1]
    ];

    for (const [id_emisor, id_receptor] of parejas) {

        await Interaccion.upsert({
            id_emisor,
            id_receptor,
            tipo: "RETIRADO",
            fecha_interaccion: new Date()
        }, {
            transaction
        });
    }
};

module.exports = {
    buscarPerfilAdmin,
    buscarFotografiaAdmin,
    buscarMatchAdmin,
    buscarSesionAdmin,
    actualizarContenidoAdmin,
    retirarInteraccionesAdmin
};