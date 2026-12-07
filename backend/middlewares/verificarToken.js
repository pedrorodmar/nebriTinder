
const jwt = require("jsonwebtoken");

const verificarToken = (req, res, next) => {

    // Obtener el token desde la cookie
    const token = req.cookies?.nebritinder_token;

    if (!token) {
        return res.status(401).json({
            mensaje: "No has iniciado sesión"
        });
    }

    try {
        // Verificar la firma y caducidad
        const datos = jwt.verify(
            token,
            process.env.JWT_SECRET,
            { algorithms: ["HS256"] }
        );

        // Guardamos los datos del usuario
        req.usuario = datos;

        next();

    } catch (error) {
        return res.status(401).json({
            mensaje: "Sesión inválida o caducada"
        });
    }
};

module.exports = verificarToken;


//! agregar más atributos a la hora de hacer el jwt

//? agregar al contenido del token el rol cuando se crea y crear función que verifique el rol 