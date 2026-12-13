const verificarAdmin = (req, res, next) => {

    if (!req.usuario) {
        return res.status(401).json({
            mensaje: "No has iniciado sesión"
        });
    }

    if (req.usuario.rol !== "administrador") {
        return res.status(403).json({
            mensaje: "No tienes permisos de administrador"
        });
    }

    next();
};

module.exports = verificarAdmin;