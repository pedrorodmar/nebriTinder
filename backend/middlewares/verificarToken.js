
const jwt = require("jsonwebtoken");

const verificarToken = (req, res, next) => {

    const authHeader = req.headers.authorization;

    if (!authHeader ||
        !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            mensaje: "Token no proporcionado"
        });
    }

    const token = authHeader.split(" ")[1];

    try {
        const datos = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        req.usuario = datos;
        next();

    } catch (error) {
        res.status(401).json({
            mensaje: "Token inválido o caducado"
        });
    }
};

module.exports = verificarToken;
