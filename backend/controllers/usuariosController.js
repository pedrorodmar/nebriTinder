const { Usuario } = require("../models");
const bcrypt = require("bcryptjs");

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
        if (usuarioAutenticado.rol !== "admin") {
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
        const nuevoUsuario = await Usuario.create({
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
const actualizarUsuario = (req, res) => {
    const id = parseInt(req.params.id);

    const usuario = usuarios.find(
        usuario => usuario.id_usuario === id
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    const { nombre, edad, ciudad } = req.body;

    if (!nombre || !edad || !ciudad) {
        return res.status(400).json({
            mensaje: "Faltan datos del usuario"
        });
    }

    usuario.nombre = nombre;
    usuario.edad = edad;
    usuario.ciudad = ciudad;

    res.json({
        mensaje: "Usuario actualizado correctamente",
        usuario: usuario
    });
};

// DELETE - Eliminar usuario
const eliminarUsuario = (req, res) => {
    const id = parseInt(req.params.id);

    const indice = usuarios.findIndex(
        usuario => usuario.id_usuario === id
    );

    if (indice === -1) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    usuarios.splice(indice, 1);

    res.json({
        mensaje: "Usuario eliminado correctamente"
    });
};



module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario, 
    actualizarUsuario,
    eliminarUsuario
};
