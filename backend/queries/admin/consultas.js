const modelos = require("../../models");

// Recursos disponibles para administración
const recursos = new Map([

    ["usuarios", {
        modelo: modelos.Usuario,
        atributos: [
            "id_usuario",
            "email",
            "rol",
            "estado_cuenta",
            "email_verificado",
            "fecha_registro",
            "fecha_eliminacion"
        ]
    }],

    ["perfiles", {
        modelo: modelos.Perfil
    }],

    ["preferencias", {
        modelo: modelos.Preferencia
    }],

    ["intereses", {
        modelo: modelos.Interes
    }],

    ["perfiles-intereses", {
        modelo: modelos.PerfilInteres
    }],

    ["fotografias", {
        modelo: modelos.Fotografia
    }],

    ["interacciones", {
        modelo: modelos.Interaccion
    }],

    ["matches", {
        modelo: modelos.MatchUsuario
    }],

    ["bloqueos", {
        modelo: modelos.Bloqueo
    }],

    ["denuncias", {
        modelo: modelos.Denuncia
    }],

    ["sesiones-ciegas", {
        modelo: modelos.SesionACiegas
    }],

    ["preguntas-ciegas", {
        modelo: modelos.PreguntaACiegas
    }],

    ["privacidad", {
        modelo: modelos.ConfiguracionPrivacidad
    }],

    ["configuraciones-mapa", {
        modelo: modelos.ConfiguracionMapa
    }],

    ["presencias-mapa", {
        modelo: modelos.PresenciaMapa,
        atributos: [
            "id_presencia",
            "id_usuario",
            "ultima_actualizacion",
            "fecha_expiracion"
        ]
    }],

    ["zonas-mapa", {
        modelo: modelos.ZonaMapa
    }],

    ["planes", {
        modelo: modelos.Plan
    }],

    ["servicios", {
        modelo: modelos.Servicio
    }],

    ["suscripciones", {
        modelo: modelos.Suscripcion,
        excluir: ["referencia_proveedor"]
    }],

    ["compras", {
        modelo: modelos.CompraServicio,
        excluir: ["referencia_pago"]
    }],

    ["activaciones", {
        modelo: modelos.ActivacionServicio
    }],

    ["verificaciones", {
        modelo: modelos.VerificacionCuenta,
        excluir: ["codigo_hash"]
    }],

    ["eventos", {
        modelo: modelos.Evento
    }],

    ["participaciones", {
        modelo: modelos.ParticipacionEvento
    }],

    ["tokens", {
        modelo: modelos.TokenPromocional,
        excluir: ["codigo_hash"]
    }],

    ["canjes", {
        modelo: modelos.CanjeToken
    }],

    ["notificaciones", {
        modelo: modelos.Notificacion,
        excluir: ["contenido"]
    }]

]);

// Consultar un recurso administrativo
const consultarRecurso = async (recurso, limit, offset) => {

    const configuracion = recursos.get(recurso);

    if (!configuracion) {
        return null;
    }

    const modelo = configuracion.modelo;

    const opciones = {
        limit,
        offset,
        order: modelo.primaryKeyAttributes.map(
            atributo => [atributo, "ASC"]
        )
    };

    if (configuracion.atributos) {

        opciones.attributes = configuracion.atributos;

    } else if (configuracion.excluir) {

        opciones.attributes = {
            exclude: configuracion.excluir
        };
    }

    return await modelo.findAndCountAll(opciones);
};

module.exports = {
    consultarRecurso
};