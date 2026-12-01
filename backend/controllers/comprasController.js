
const usuarios = require("../data/usuarios");
const servicios = require("../data/servicios");
const activaciones = require("../data/activaciones");
const compras = require("../data/compras");

// Registrar una solicitud de compra
const crearCompra = (req, res) => {

    const id_usuario = Number(req.body.id_usuario);
    const id_servicio = Number(req.body.id_servicio);

    if (!Number.isInteger(id_usuario) ||
        !Number.isInteger(id_servicio) ||
        id_usuario <= 0 ||
        id_servicio <= 0) {

        return res.status(400).json({
            mensaje: "Datos de compra no válidos"
        });
    }

    // Comprobar que existe el usuario
    const usuario = usuarios.find(
        u => u.id_usuario === id_usuario
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    // Comprobar que existe el servicio
    const servicio = servicios.find(
        s => s.id_servicio === id_servicio
    );

    if (!servicio) {
        return res.status(404).json({
            mensaje: "Servicio no encontrado"
        });
    }

    // Crear activación pendiente
    const nuevaActivacion = {
        id_activacion: Math.max(
            0, ...activaciones.map(a => a.id_activacion)
        ) + 1,
        id_usuario,
        id_servicio,
        id_suscripcion: null,
        estado: "pendiente",
        fecha_inicio: null,
        fecha_fin: null
    };

    activaciones.push(nuevaActivacion);

    // Crear compra asociada a la activación
    const nuevaCompra = {
        id_compra: Math.max(
            0, ...compras.map(c => c.id_compra)
        ) + 1,
        id_activacion: nuevaActivacion.id_activacion,
        importe: servicio.precio,
        estado: "pendiente",
        fecha_compra: new Date().toISOString()
    };

    compras.push(nuevaCompra);

    res.status(201).json({
        mensaje: "Solicitud de compra registrada",
        compra: nuevaCompra,
        activacion: nuevaActivacion
    });
};

// Consultar compras de un usuario
const obtenerComprasUsuario = (req, res) => {

    const id_usuario = Number(req.params.id_usuario);

    if (!Number.isInteger(id_usuario) || id_usuario <= 0) {
        return res.status(400).json({
            mensaje: "ID de usuario no válido"
        });
    }

    const usuario = usuarios.find(
        u => u.id_usuario === id_usuario
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    // Buscar las activaciones del usuario
    const activacionesUsuario = activaciones.filter(
        a => a.id_usuario === id_usuario
    );

    // Buscar las compras de esas activaciones
    const comprasUsuario = compras.filter(c =>
        activacionesUsuario.some(
            a => a.id_activacion === c.id_activacion
        )
    );

    res.json(comprasUsuario);
};

module.exports = {
    crearCompra,
    obtenerComprasUsuario
};
