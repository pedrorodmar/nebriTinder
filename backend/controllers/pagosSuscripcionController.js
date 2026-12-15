
const {
    prepararPagoRenovacion,
    simularResultadoPago,
    aplicarPagoRenovacion
} = require("../queries/suscripciones/pagosRenovacion");


const prepararPagoRenovacionDemo = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Pagos simulados solo disponibles en desarrollo"
        });
    }

    try {

        const id_usuario = req.usuario.id_usuario;

        const resultado = await prepararPagoRenovacion(
            id_usuario
        );

        const { status, ...datos } = resultado;

        res.set("Cache-Control", "no-store");

        return res.status(status).json(datos);

    } catch (error) {
        console.error(
            "Error al preparar pago de renovacion:",
            error
        );

        return res.status(500).json({
            mensaje: "Error al preparar el pago"
        });
    }
};

const simularPagoDemo = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Operacion demo no disponible"
        });
    }

    const id_pago = Number(req.params.id_pago);
    const estado = req.body?.estado;

    if (!Number.isSafeInteger(id_pago) || id_pago <= 0) {
        return res.status(400).json({
            mensaje: "ID de pago no valido"
        });
    }

    if (!["confirmado", "rechazado"].includes(estado)) {
        return res.status(400).json({
            mensaje: "Estado permitido: confirmado o rechazado"
        });
    }

    try {
        const resultado = await simularResultadoPago(
            req.usuario.id_usuario,
            id_pago,
            estado
        );

        const { status, ...datos } = resultado;
        res.set("Cache-Control", "no-store");

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al simular pago:", error);
        return res.status(500).json({
            mensaje: "Error al simular el pago"
        });
    }
};


const aplicarRenovacionDemo = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Operacion demo no disponible"
        });
    }

    const id_pago = Number(req.params.id_pago);

    if (!Number.isSafeInteger(id_pago) || id_pago <= 0) {
        return res.status(400).json({
            mensaje: "ID de pago no valido"
        });
    }

    try {
        const resultado = await aplicarPagoRenovacion(
            req.usuario.id_usuario,
            id_pago
        );

        const { status, ...datos } = resultado;
        res.set("Cache-Control", "no-store");

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al aplicar renovacion:", error);
        return res.status(500).json({
            mensaje: "Error al renovar la suscripcion"
        });
    }
};



module.exports = {
    prepararPagoRenovacionDemo,
    simularPagoDemo,
    aplicarRenovacionDemo
};