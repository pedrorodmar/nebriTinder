

const { obtenerPlanUsuario } = require("../queries/premiumGundo");

const {
    obtenerHistorialSuscripciones,
    crearSuscripcionDemo,
    cambiarPlanDemo,
    cancelarMiSuscripcionDemo
} = require("../queries/suscripciones");

const consultarMiPlan = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        // Reutilizamos la logica premium de Pedro
        const resultado = await obtenerPlanUsuario(id_usuario);

        if (!resultado) {
            return res.status(404).json({
                mensaje: "No hay ningun plan disponible"
            });
        }

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            mensaje: "Plan actual obtenido correctamente",
            origen: resultado.origen,
            id_suscripcion: resultado.id_suscripcion,
            fin: resultado.fin,
            plan: resultado.plan
        });

    } catch (error) {
        console.error("Error al consultar mi plan:", error);

        return res.status(500).json({
            mensaje: "Error al consultar el plan actual"
        });
    }
};

const consultarMiHistorial = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const suscripciones =
            await obtenerHistorialSuscripciones(id_usuario);

        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            mensaje: "Historial obtenido correctamente",
            total: suscripciones.length,
            suscripciones
        });

    } catch (error) {
        console.error("Error al consultar historial:", error);

        return res.status(500).json({
            mensaje: "Error al consultar suscripciones"
        });
    }
};

const contratarPlanDemo = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Contratacion demo solo disponible en desarrollo"
        });
    }

    const id_plan = Number(req.body?.id_plan);

    if (!Number.isSafeInteger(id_plan) || id_plan <= 0) {
        return res.status(400).json({
            mensaje: "ID de plan no valido"
        });
    }

    try {
        const resultado = await crearSuscripcionDemo(
            req.usuario.id_usuario,
            id_plan
        );

        const { status, ...datos } = resultado;

        res.set("Cache-Control", "no-store");

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al contratar plan:", error);

        return res.status(500).json({
            mensaje: "Error al contratar la suscripcion"
        });
    }
};

const cambiarPlan = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Cambio demo solo disponible en desarrollo"
        });
    }

    const id_plan = Number(req.body?.id_plan);

    if (!Number.isSafeInteger(id_plan) || id_plan <= 0) {
        return res.status(400).json({
            mensaje: "ID de plan no valido"
        });
    }

    try {
        const resultado = await cambiarPlanDemo(
            req.usuario.id_usuario,
            id_plan
        );

        const { status, ...datos } = resultado;

        res.set("Cache-Control", "no-store");

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al cambiar de plan:", error);

        return res.status(500).json({
            mensaje: "Error al cambiar de plan"
        });
    }
};



const cancelarSuscripcionDemo = async (req, res) => {

    if (process.env.NODE_ENV !== "development") {
        return res.status(403).json({
            mensaje: "Cancelacion demo solo disponible en desarrollo"
        });
    }

    try {
        const resultado = await cancelarMiSuscripcionDemo(
            req.usuario.id_usuario
        );

        const { status, ...datos } = resultado;

        res.set("Cache-Control", "no-store");

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al cancelar suscripcion:", error);

        return res.status(500).json({
            mensaje: "Error al cancelar la suscripcion"
        });
    }
};


module.exports = {
    consultarMiPlan,
    consultarMiHistorial,
    contratarPlanDemo,
    cambiarPlan,
    cancelarSuscripcionDemo
};
