const verificarServicioPremium = (servicio) => {
    return async (req, res, next) => {

        // TODO: Integrar la comprobación de servicios de P2.

        // Permitir el acceso provisionalmente en desarrollo
        if (process.env.NODE_ENV === "development") {
            return next();
        }

        return res.status(503).json({
            mensaje: "Comprobación de servicios premium no disponible"
        });
    };
};

module.exports = verificarServicioPremium;