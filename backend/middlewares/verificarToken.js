
const jwt = require("jsonwebtoken");
const { Usuario } = require("../models");

const verificarToken = async (req, res, next) => {

    // Recuperar el JWT almacenado en la cookie
    const token = req.cookies?.nebritinder_token;

    if (!token) {
        return res.status(401).json({
            mensaje: "No has iniciado sesión"
        });
    }

    let datos;

    // Comprobar que el token sea válido
    try {
        datos = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ["HS256"]
        });
    } catch (error) {
        return res.status(401).json({
            mensaje: "Token inválido o caducado"
        });
    }

    try {
        // Buscar al usuario del JWT en MySQL
        const usuario = await Usuario.findByPk(datos.id_usuario);

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return res.status(401).json({
                mensaje: "La cuenta no existe o está desactivada"
            });
        }

        //GUNDOOO
        // Compatibilidad con JWT previos al despliegue mientras la cuenta siga en versión 0;
        // tras cualquier cambio/restablecimiento (versionBD > 0) quedan revocados.
        
        const versionBD = Number(usuario.token_version ?? 0);
        const versionToken = datos.token_version === undefined
            ? 0
            : Number(datos.token_version);

        if (
            !Number.isSafeInteger(versionToken) ||
            versionToken < 0 ||
            versionToken !== versionBD
        ) {
            return res.status(401).json({
                mensaje: "Sesión caducada o revocada. Vuelve a iniciar sesión"
            });
        }

        // Guardar los datos del usuario autenticado
        req.usuario = {
            ...datos,
            id_usuario: usuario.id_usuario,
            rol: usuario.rol
        };

        // Permitir continuar a la siguiente función
        next();

    } catch (error) {
        console.error("Error al verificar usuario:", error);

        return res.status(500).json({
            mensaje: "Error al verificar la sesión"
        });
    }
};

module.exports = verificarToken;



//! agregar más atributos a la hora de hacer el jwt

//? agregar al contenido del token el rol cuando se crea y crear función que verifique el rol 