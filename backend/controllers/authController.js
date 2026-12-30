const { Usuario } = require("../models");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const minimapaQueries = require("../queries/minimapa");
const authQueries = require("../queries/auth");
const {
    esFormatoTokenAuthValido,
    esEmailValido,
    obtenerOpcionesCookieSesion
} = require("../utils/tokensAuth");
const {
    enviarCorreoVerificacion,
    enviarCorreoRecuperacion
} = require("../utils/enviarCorreo");

const MENSAJE_RECUPERACION_GENERICO =
    "Si el correo está registrado en una cuenta activa, recibirás un enlace para restablecer tu contraseña";

// Iniciar sesión
const login = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        // Comprobar que llegan los datos
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                mensaje: "Email y contraseña obligatorios"
            });
        }

        // Buscar usuario en MySQL
        const usuario = await Usuario.findOne({
            where: {
                email: email.trim().toLowerCase()
            }
        });

        if (!usuario) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        // Comprobar contraseña
        const contraseñaCorrecta = await bcrypt.compare(
            password,
            usuario.password_hash
        );

        if (!contraseñaCorrecta) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        // Comprobar estado de la cuenta (no se bloquea por email_verificado === false)
        if (usuario.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "Cuenta no activa"
            });
        }

        // Generar JWT incluyendo token_version para poder revocarlo
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario,
                token_version: Number(usuario.token_version ?? 0)
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "2h"
            }
        );

        res.cookie("nebritinder_token", token, {
            ...obtenerOpcionesCookieSesion(),
            maxAge: 2 * 60 * 60 * 1000
        });

        return res.json({
            mensaje: "Inicio de sesión correcto",
            usuario: {
                id_usuario: usuario.id_usuario,
                email: usuario.email,
                rol: usuario.rol
            }
        });

    } catch (error) {
        console.error("Error en login:", error.message);

        return res.status(500).json({
            mensaje: "Error al iniciar sesión"
        });
    }
};

// Obtener los datos del usuario autenticado
const miCuenta = async (req, res) => {
    try {
        const usuario = await Usuario.findByPk(
            req.usuario.id_usuario,
            {
                attributes: [
                    "id_usuario",
                    "email",
                    "rol",
                    "estado_cuenta",
                    "email_verificado"
                ]
            }
        );

        if (!usuario) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        if (usuario.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "Cuenta no activa"
            });
        }

        return res.json(usuario);

    } catch (error) {
        return res.status(500).json({
            mensaje: "Error al obtener la cuenta"
        });
    }
};

// Cerrar sesión y retirar al usuario del minimapa
const logout = async (req, res) => {

    const token = req.cookies?.nebritinder_token;
    let datos = null;

    // Verificar la identidad antes de eliminar la presencia
    if (token) {
        try {
            datos = jwt.verify(token, process.env.JWT_SECRET, {
                algorithms: ["HS256"]
            });
        } catch (error) {
            datos = null;
        }
    }

    // Retirar al usuario del minimapa antes de cerrar su sesión
    try {
        if (datos && Number.isSafeInteger(datos.id_usuario) && datos.id_usuario > 0) {
            await minimapaQueries.eliminarPresenciaMapa(datos.id_usuario);
        }
    } catch (error) {
        console.error("Error al eliminar presencia durante el logout:", error.message);

        return res.status(500).json({
            mensaje: "No se ha podido cerrar la sesión. Inténtalo de nuevo"
        });
    }

    // Eliminar la cookie incluso si el token ya no es válido
    res.clearCookie("nebritinder_token", obtenerOpcionesCookieSesion());

    return res.status(200).json({
        mensaje: "Sesión cerrada correctamente"
    });
};

// PUT /api/auth/cambiar-password (protegido)
const cambiarPassword = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const {
            password_actual,
            password_nueva,
            confirmar_password
        } = req.body || {};

        if (
            typeof password_actual !== "string" ||
            typeof password_nueva !== "string" ||
            typeof confirmar_password !== "string" ||
            !password_actual ||
            !password_nueva ||
            !confirmar_password
        ) {
            return res.status(400).json({
                mensaje: "Debes indicar la contraseña actual, la nueva y su confirmación"
            });
        }

        if (password_nueva.length < 8) {
            return res.status(400).json({
                mensaje: "La nueva contraseña debe tener al menos 8 caracteres"
            });
        }

        if (password_nueva !== confirmar_password) {
            return res.status(400).json({
                mensaje: "La nueva contraseña y su confirmación no coinciden"
            });
        }

        if (password_nueva === password_actual) {
            return res.status(400).json({
                mensaje: "La nueva contraseña debe ser distinta a la actual"
            });
        }

        const resultado = await authQueries.cambiarPasswordUsuario({
            id_usuario: req.usuario.id_usuario,
            password_actual,
            password_nueva
        });

        if (resultado.status === 200) {
            res.clearCookie("nebritinder_token", obtenerOpcionesCookieSesion());
        }

        return res.status(resultado.status).json({
            mensaje: resultado.mensaje
        });

    } catch (error) {
        console.error("Error al cambiar la contraseña:", error.message);

        return res.status(500).json({
            mensaje: "Error al cambiar la contraseña"
        });
    }
};

// POST /api/auth/verificacion-email/solicitar (protegido)
const solicitarVerificacionEmail = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const resultado = await authQueries.solicitarVerificacionEmail(
            req.usuario.id_usuario
        );

        if (resultado.status !== 200) {
            if (resultado.status === 429 && resultado.retryAfter) {
                res.set("Retry-After", String(resultado.retryAfter));
            }

            return res.status(resultado.status).json({
                mensaje: resultado.mensaje
            });
        }

        // Enviar fuera de la transacción para no retener bloqueos en MySQL
        const envio = enviarCorreoVerificacion(
            resultado.email,
            resultado.tokenPlano
        );

        if (!envio.enviado) {
            await authQueries.marcarVerificacionEmailRechazada(
                resultado.id_verificacion
            );

            return res.status(503).json({
                mensaje: "No se pudo enviar el correo de verificación en este momento"
            });
        }

        return res.status(200).json({
            mensaje: "Hemos enviado un enlace de verificación a tu correo electrónico"
        });

    } catch (error) {
        console.error("Error al solicitar verificación de email:", error.message);

        return res.status(500).json({
            mensaje: "Error al solicitar la verificación de correo"
        });
    }
};

// POST /api/auth/verificacion-email/confirmar (público: lo autentica el token de 256 bits)
const confirmarVerificacionEmail = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const { token } = req.body || {};

        if (!esFormatoTokenAuthValido(token)) {
            return res.status(400).json({
                mensaje: "El token de verificación no tiene un formato válido"
            });
        }

        const resultado = await authQueries.confirmarVerificacionEmail(token);

        return res.status(resultado.status).json({
            mensaje: resultado.mensaje
        });

    } catch (error) {
        console.error("Error al confirmar verificación de email:", error.message);

        return res.status(500).json({
            mensaje: "Error al confirmar la verificación de correo"
        });
    }
};

// POST /api/auth/recuperar-password (público con anti-enumeración)
const recuperarPassword = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const { email } = req.body || {};

        if (!esEmailValido(email)) {
            return res.status(400).json({
                mensaje: "Introduce un email válido"
            });
        }

        const emailLimpio = email.trim().toLowerCase();
        const resultado = await authQueries.solicitarRecuperacionPassword(emailLimpio);

        if (resultado.enviar) {
            const envio = enviarCorreoRecuperacion(
                resultado.email,
                resultado.tokenPlano
            );

            // Aunque falle el envío se responde 200 genérico para impedir enumeración
            if (!envio.enviado) {
                console.error("Error al enviar correo de recuperación de contraseña");
                await authQueries.marcarRecuperacionInvalidada(
                    resultado.id_recuperacion
                );
            }
        }

        return res.status(200).json({
            mensaje: MENSAJE_RECUPERACION_GENERICO
        });

    } catch (error) {
        console.error("Error al procesar recuperación de contraseña:", error.message);

        return res.status(500).json({
            mensaje: "Error al procesar la solicitud de recuperación"
        });
    }
};

// POST /api/auth/restablecer-password (público)
const restablecerPassword = async (req, res) => {
    res.set("Cache-Control", "no-store");

    try {
        const {
            token,
            password_nueva,
            confirmar_password
        } = req.body || {};

        if (!esFormatoTokenAuthValido(token)) {
            return res.status(400).json({
                mensaje: "El token de recuperación no tiene un formato válido"
            });
        }

        if (
            typeof password_nueva !== "string" ||
            typeof confirmar_password !== "string" ||
            !password_nueva ||
            !confirmar_password
        ) {
            return res.status(400).json({
                mensaje: "Debes indicar la nueva contraseña y su confirmación"
            });
        }

        if (password_nueva.length < 8) {
            return res.status(400).json({
                mensaje: "La nueva contraseña debe tener al menos 8 caracteres"
            });
        }

        if (password_nueva !== confirmar_password) {
            return res.status(400).json({
                mensaje: "La nueva contraseña y su confirmación no coinciden"
            });
        }

        const resultado = await authQueries.restablecerPasswordConToken({
            tokenPlano: token,
            password_nueva
        });

        if (resultado.status === 200) {
            res.clearCookie("nebritinder_token", obtenerOpcionesCookieSesion());
        }

        return res.status(resultado.status).json({
            mensaje: resultado.mensaje
        });

    } catch (error) {
        console.error("Error al restablecer la contraseña:", error.message);

        return res.status(500).json({
            mensaje: "Error al restablecer la contraseña"
        });
    }
};

module.exports = {
    login,
    miCuenta,
    logout,
    cambiarPassword,
    solicitarVerificacionEmail,
    confirmarVerificacionEmail,
    recuperarPassword,
    restablecerPassword
};