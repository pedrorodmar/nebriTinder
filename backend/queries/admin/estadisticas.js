const {
    Usuario,
    Perfil,
    MatchUsuario,
    Mensaje,
    Denuncia,
    SesionACiegas,
    Suscripcion,
    CompraServicio
} = require("../../models");

// Obtener estadísticas generales
const obtenerEstadisticas = async () => {

    const usuarios = await Usuario.count();

    const usuariosActivos = await Usuario.count({
        where: {
            estado_cuenta: "activo",
            rol: "usuario"
        }
    });

    const usuariosSuspendidos = await Usuario.count({
        where: {
            estado_cuenta: "suspendido"
        }
    });

    const perfiles = await Perfil.count();

    const matchesActivos = await MatchUsuario.count({
        where: {
            estado: "Activo"
        }
    });

    const mensajes = await Mensaje.count();

    const denunciasPendientes = await Denuncia.count({
        where: {
            estado: "pendiente"
        }
    });

    const sesionesCiegasActivas = await SesionACiegas.count({
        where: {
            estado: "En proceso"
        }
    });

    const suscripcionesActivas = await Suscripcion.count({
        where: {
            estado: "activa"
        }
    });

    const comprasConfirmadas = await CompraServicio.count({
        where: {
            estado: "confirmada"
        }
    });

    return {
        usuarios,
        usuariosActivos,
        usuariosSuspendidos,
        perfiles,
        matchesActivos,
        mensajes,
        denunciasPendientes,
        sesionesCiegasActivas,
        suscripcionesActivas,
        comprasConfirmadas
    };
};

module.exports = {
    obtenerEstadisticas
};