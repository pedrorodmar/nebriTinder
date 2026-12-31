const { sequelize, Usuario } = require("../models");
const bcrypt = require("bcryptjs");
const {
    invalidarVerificacionesEmailPendientes,
    invalidarTokensRecuperacionPendientes
} = require("../queries/auth");
const { obtenerOpcionesCookieSesion } = require("../utils/tokensAuth");

// Obtener todos los usuarios

const obtenerUsuarios = async (req, res) => {
    try {
        // Buscar al usuario autenticado
        const usuarioAutenticado = await Usuario.findByPk(
            req.usuario.id_usuario
        );

        if (!usuarioAutenticado ||
            usuarioAutenticado.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "Cuenta no disponible"
            });
        }

        // Solo los administradores pueden consultar todos los usuarios 
        if (usuarioAutenticado.rol !== "administrador") {
            return res.status(403).json({
                mensaje: "No tienes permisos de administrador"
            });
        }

        // Consultar todos los usuarios en MySQL
        const usuarios = await Usuario.findAll({
            attributes: [
                "id_usuario",
                "email",
                "rol",
                "estado_cuenta",
                "email_verificado",
                "fecha_registro"
            ],
            order: [["id_usuario", "ASC"]]
        });

        return res.status(200).json(usuarios);

    } catch (error) {
        console.error("Error al obtener usuarios:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los usuarios"
        });
    }
};


// Obtener un usuario por su ID
const obtenerUsuarioPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validar el ID recibido
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario no válido"
            });
        }

        // Buscar el usuario en MySQL
        const usuario = await Usuario.findByPk(id, {
            attributes: [
                "id_usuario",
                "email",
                "rol",
                "estado_cuenta",
                "email_verificado",
                "fecha_registro"
            ]
        });

        if (!usuario) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        // Comprobar que consulta su propia cuenta
        if (id !== req.usuario.id_usuario) {
            return res.status(403).json({
                mensaje: "No tienes permiso para consultar este usuario"
            });
        }

        return res.status(200).json(usuario);

    } catch (error) {
        console.error("Error al obtener usuario:", error);

        return res.status(500).json({
            mensaje: "Error al obtener el usuario"
        });
    }
};


// Crear un usuario

const crearUsuario = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validar los datos recibidos
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            password.length < 8
        ) {
            return res.status(400).json({
                mensaje: "Introduce un email y una contraseña de al menos 8 caracteres"
            });
        }

        const emailLimpio = email.trim().toLowerCase();

        // Validar formato básico del email
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpio)) {
            return res.status(400).json({
                mensaje: "Formato de email no válido"
            });
        }

        // Comprobar si el email ya existe
        const usuarioExistente = await Usuario.findOne({
            where: { email: emailLimpio }
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: "Ya existe un usuario con ese email"
            });
        }

        // Generar el hash de la contraseña
        const passwordHash = await bcrypt.hash(password, 10);

        // Crear el usuario en MySQL
        const nuevoUsuario = await Usuario.create({  //!modular la cantidad de atributos que tenemos al comprobar
            email: emailLimpio,
            password_hash: passwordHash,
            fecha_registro: new Date(),
            email_verificado: false,
            estado_cuenta: "activo",
            rol: "usuario",
            fecha_eliminacion: null
        });

        // Devolver únicamente datos públicos de la cuenta
        return res.status(201).json({
            mensaje: "Usuario creado correctamente",
            usuario: {
                id_usuario: nuevoUsuario.id_usuario,
                email: nuevoUsuario.email,
                rol: nuevoUsuario.rol,
                estado_cuenta: nuevoUsuario.estado_cuenta
            }
        });

    } catch (error) {
        console.error("Error al crear usuario:", error);

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "Ya existe un usuario con ese email"
            });
        }

        return res.status(500).json({
            mensaje: "Error al crear el usuario"
        });
    }
};


// PUT - Actualizar usuario
const actualizarUsuario = async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario no válido"
            });
        }

        if (id !== req.usuario.id_usuario) {
            return res.status(403).json({
                mensaje: "No puedes modificar otro usuario"
            });
        }

        const { email } = req.body || {};

        if (
            typeof email !== "string" ||
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ) {
            return res.status(400).json({
                mensaje: "Introduce un email válido"
            });
        }

        const emailLimpio = email.trim().toLowerCase();

        const resultado = await sequelize.transaction(async (transaction) => {
            const usuario = await Usuario.findByPk(id, {
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (!usuario) {
                return {
                    status: 404,
                    mensaje: "Usuario no encontrado"
                };
            }

            if (usuario.estado_cuenta !== "activo") {
                return {
                    status: 403,
                    mensaje: "La cuenta no está activa"
                };
            }

            const usuarioExistente = await Usuario.findOne({
                where: { email: emailLimpio },
                transaction
            });

            if (usuarioExistente && usuarioExistente.id_usuario !== id) {
                return {
                    status: 409,
                    mensaje: "Ese email ya está registrado"
                };
            }

            if (usuario.email !== emailLimpio) {
                const ahora = new Date();

                await usuario.update({
                    email: emailLimpio,
                    email_verificado: false
                }, { transaction });

                // Invalidar verificaciones y tokens de recuperación pendientes del email anterior
                await invalidarVerificacionesEmailPendientes(
                    usuario.id_usuario,
                    ahora,
                    transaction
                );

                await invalidarTokensRecuperacionPendientes(
                    usuario.id_usuario,
                    ahora,
                    transaction
                );
            }

            return {
                status: 200,
                datos: {
                    mensaje: "Usuario actualizado correctamente",
                    usuario: {
                        id_usuario: usuario.id_usuario,
                        email: usuario.email,
                        rol: usuario.rol,
                        estado_cuenta: usuario.estado_cuenta,
                        email_verificado: usuario.email_verificado
                    }
                }
            };
        });

        return res.status(resultado.status).json(
            resultado.datos || { mensaje: resultado.mensaje }
        );

    } catch (error) {
        console.error("Error al actualizar usuario:", error.message);

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "Ese email ya está registrado"
            });
        }

        return res.status(500).json({
            mensaje: "Error al actualizar el usuario"
        });
    }
};


// DELETE - Eliminar usuario
const eliminarUsuario = async (req, res) => {
    try {
        const id = Number(req.params.id);

        // Validar el ID
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario no válido"
            });
        }

        // Comprobar que elimina su propia cuenta
        if (id !== req.usuario.id_usuario) {
            return res.status(403).json({
                mensaje: "No puedes eliminar otro usuario"
            });
        }

        // Buscar usuario en MySQL
        const usuario = await Usuario.findByPk(id);

        if (!usuario) {
            return res.status(404).json({
                mensaje: "Usuario no encontrado"
            });
        }

        // Comprobar que la cuenta sigue activa
        if (usuario.estado_cuenta !== "activo") {
            return res.status(409).json({
                mensaje: "La cuenta no está activa"
            });
        }

        // Baja lógica: no borramos físicamente al usuario
        await usuario.update({
            estado_cuenta: "inactivo",
            fecha_eliminacion: new Date()
        });

        // Limpiar la cookie de sesión
        res.clearCookie("nebritinder_token", obtenerOpcionesCookieSesion());

        return res.status(200).json({
            mensaje: "Cuenta desactivada correctamente"
        });

    } catch (error) {
        console.error("Error al desactivar usuario:", error);

        return res.status(500).json({
            mensaje: "Error al desactivar la cuenta"
        });
    }
};

module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario,
    actualizarUsuario,
    eliminarUsuario
};