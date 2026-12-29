const perfilesQueries = require("../queries/perfiles");
const socialQueries = require("../queries/social");
const { puedeConsultarPerfil } = require("../utils/privacidad");

// Obtener los perfiles disponibles
const obtenerPerfiles = async (req, res) => {
    try {
        const id_usuario = Number(req.usuario.id_usuario);

        // Obtener los bloqueos en ambas direcciones
        const bloqueos = await socialQueries.obtenerBloqueos(id_usuario);

        // Obtener los identificadores excluidos
        const excluidos = bloqueos.map(bloqueo =>
            Number(bloqueo.id_bloqueador) === id_usuario
                ? Number(bloqueo.id_bloqueado)
                : Number(bloqueo.id_bloqueador)
        );

        excluidos.push(id_usuario);

        // Obtener los usuarios activos
        const activos = await socialQueries.obtenerUsuariosActivos(excluidos);

        const idsActivos = activos.map(usuario => usuario.id_usuario);

        // Comprobar la configuración de privacidad
        const visibles = await socialQueries.obtenerConfiguracionesVisibles(idsActivos);

        const idsVisibles = visibles.map(configuracion => configuracion.id_usuario);

        // Permitir consultar también el perfil propio
        idsVisibles.push(id_usuario);

        // Obtener los perfiles autorizados
        const perfiles = await socialQueries.obtenerPerfilesVisibles(idsVisibles);

        return res.status(200).json(perfiles);

    } catch (error) {
        console.error("Error al obtener perfiles:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los perfiles"
        });
    }
};


// Obtener perfil por ID
const obtenerPerfilPorId = async (req, res) => {
    try {
        const id = Number(req.params.id);
        const id_usuario = Number(req.usuario.id_usuario);

        // Validar el identificador
        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de perfil no válido"
            });
        }

        // Buscar el perfil
        const perfil = await perfilesQueries.buscarPerfilPorId(id);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil no encontrado"
            });
        }

        const id_titular = Number(perfil.id_usuario);

        // Comprobar permisos si se consulta un perfil ajeno
        if (id_usuario !== id_titular) {

            const usuario = await socialQueries.buscarUsuario(id_titular);

            const bloqueo = await socialQueries.buscarBloqueo(id_usuario, id_titular);

            // Comprobar si el usuario puede consultar el perfil
            const puedeConsultar = await puedeConsultarPerfil(Number(req.usuario.id_usuario), Number(id_titular));

            if (!puedeConsultar) {
                return res.status(403).json({
                    mensaje: "Este perfil no está disponible"
                });
            }
        }

        return res.status(200).json(perfil);

    } catch (error) {
        console.error("Error al obtener perfil:", error);

        return res.status(500).json({
            mensaje: "Error al obtener el perfil"
        });
    }
};


// Crear perfil
const crearPerfil = async (req, res) => {
    try {
        // Obtener el ID del usuario autenticado mediante JWT
        const id_usuario = req.usuario.id_usuario;

        // Obtener los datos del perfil
        const {
            nombre,
            fecha_nacimiento,
            genero,
            descripcion,
            ciudad,
            tipo_relacion
        } = req.body;

        // Comprobar los campos obligatorios
        if (
            typeof nombre !== "string" || !nombre.trim() ||
            typeof fecha_nacimiento !== "string" ||
            typeof genero !== "string" || !genero.trim() ||
            typeof ciudad !== "string" || !ciudad.trim() ||
            typeof tipo_relacion !== "string" || !tipo_relacion.trim() ||
            (descripcion !== undefined &&
            typeof descripcion !== "string")
        ) {
            return res.status(400).json({
                mensaje: "Datos del perfil incorrectos o incompletos"
            });
        }

        // Comprobar que la fecha es válida
        const fecha = new Date(fecha_nacimiento);

        if (
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha_nacimiento) ||
            Number.isNaN(fecha.getTime()) ||
            fecha.toISOString().slice(0, 10) !== fecha_nacimiento
        ) {
            return res.status(400).json({
                mensaje: "Fecha de nacimiento no válida"
            });
        }

        // Comprobar que el usuario existe y está activo
        const usuario = await socialQueries.buscarUsuario(id_usuario);

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "Cuenta no disponible"
            });
        }

        // Comprobar que no tenga ya un perfil
        const perfilExistente = await perfilesQueries.buscarPerfilPorUsuario(
            id_usuario
        );

        if (perfilExistente) {
            return res.status(409).json({
                mensaje: "El usuario ya tiene un perfil"
            });
        }

        // Crear el perfil en MySQL
        const nuevoPerfil = await perfilesQueries.crearPerfil({
            id_usuario,
            nombre: nombre.trim(),
            fecha_nacimiento,
            genero: genero.trim(),
            descripcion: descripcion ?? "",
            ciudad: ciudad.trim(),
            tipo_relacion: tipo_relacion.trim()
        });

        return res.status(201).json({
            mensaje: "Perfil creado correctamente",
            perfil: nuevoPerfil
        });

    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "El usuario ya tiene un perfil"
            });
        }

        console.error("Error al crear perfil:", error);

        return res.status(500).json({
            mensaje: "Error al crear el perfil"
        });
    }
};

// Actualizar perfil
const actualizarPerfil = async (req, res) => {
    try {
        // ID del perfil que queremos modificar
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de perfil no válido"
            });
        }

        // Buscar el perfil en MySQL mediante Sequelize
        const perfil = await perfilesQueries.buscarPerfilPorId(id);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil no encontrado"
            });
        }

        // Comprobar que el perfil pertenece al usuario autenticado
        if (perfil.id_usuario !== req.usuario.id_usuario) {
            return res.status(403).json({
                mensaje: "No tienes permiso para modificar este perfil"
            });
        }

        const { nombre, ciudad, descripcion } = req.body;

        // Validar los datos
        if (
            typeof nombre !== "string" ||
            typeof ciudad !== "string" ||
            !nombre.trim() ||
            !ciudad.trim() ||
            (descripcion !== undefined && typeof descripcion !== "string")
        ) {
            return res.status(400).json({
                mensaje: "Nombre y ciudad son obligatorios"
            });
        }

        // Actualizar los campos permitidos en MySQL
        await perfilesQueries.actualizarPerfil(
            perfil,
            {
                nombre: nombre.trim(),
                ciudad: ciudad.trim(),
                descripcion: descripcion ?? ""
            }
        );

        return res.json({
            mensaje: "Perfil actualizado correctamente",
            perfil
        });

    } catch (error) {
        console.error("Error al actualizar perfil:", error);

        return res.status(500).json({
            mensaje: "Error al actualizar perfil"
        });
    }
};


// Eliminar perfil
const eliminarPerfil = async (req, res) => {
    try {
        // Obtener el ID del perfil
        const id = Number(req.params.id);

        if (!Number.isSafeInteger(id) || id <= 0) {
            return res.status(400).json({
                mensaje: "ID de perfil no válido"
            });
        }

        // Buscar el perfil en MySQL
        const perfil = await perfilesQueries.buscarPerfilPorId(id);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil no encontrado"
            });
        }

        // Comprobar que pertenece al usuario autenticado
        if (perfil.id_usuario !== req.usuario.id_usuario) {
            return res.status(403).json({
                mensaje: "No puedes eliminar un perfil ajeno"
            });
        }

        // Eliminar el perfil de MySQL
        await perfilesQueries.eliminarPerfil(perfil);

        return res.status(200).json({
            mensaje: "Perfil eliminado correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar perfil:", error);

        if (error.name === "SequelizeForeignKeyConstraintError") {
            return res.status(409).json({
                mensaje: "No se puede eliminar el perfil porque tiene datos relacionados"
            });
        }

        return res.status(500).json({
            mensaje: "Error al eliminar el perfil"
        });
    }
};


module.exports = {
    obtenerPerfiles,
    obtenerPerfilPorId,
    crearPerfil,
    actualizarPerfil,
    eliminarPerfil
};
