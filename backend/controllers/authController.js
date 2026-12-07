
const { Usuario } = require("../models");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Iniciar sesión
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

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
        console.log("Usuario encontrado:", Boolean(usuario));
        console.log("ID encontrado:", usuario?.id_usuario);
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
        console.log("¿Contraseña correcta?:", contraseñaCorrecta);
        if (!contraseñaCorrecta) {
            return res.status(401).json({
                mensaje: "Credenciales incorrectas"
            });
        }

        // Comprobar estado de la cuenta
        if (usuario.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "Cuenta no activa"
            });
        }

        // Generar JWT
        const token = jwt.sign(
            {
                id_usuario: usuario.id_usuario
            },
            process.env.JWT_SECRET,
            {
                algorithm: "HS256",
                expiresIn: "2h"
            }
        );
        
        // Comprobación del JWT
        res.cookie("nebritinder_token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            //sameSite: "lax",  //permite navegar desde un enlace externo
            maxAge: 2 * 60 * 60 * 1000,
            path: "/"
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

        res.status(500).json({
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
                    "estado_cuenta"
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

        res.json(usuario);

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener la cuenta"
        });
    }
};
// Cerrar sesión
const logout = (req, res) => {
    res.clearCookie("nebritinder_token", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        //sameSite: "lax",
        path: "/"
    });

    return res.status(200).json({
        mensaje: "Sesión cerrada correctamente"
    });
};

module.exports = {
    login,
    miCuenta,
    logout
};
