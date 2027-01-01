const perfilesQueries = require("../queries/perfiles");
const socialQueries = require("../queries/social");
const { puedeConsultarPerfil } = require("../utils/privacidad");
const { validarFechaNacimiento } = require("../utils/edad");
const { validarCamposPerfil } = require("../utils/validarPerfil");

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

            const puedeConsultar = await puedeConsultarPerfil(
                id_usuario,
                id_titular
            );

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
        const id_usuario = Number(req.usuario.id_usuario);

        // Obtener los datos recibidos
        const datosPerfil = req.body ?? {};

        // Validar los campos del perfil
        const errorPerfil = validarCamposPerfil(datosPerfil, true);

        if (errorPerfil) {
            return res.status(400).json({
                mensaje: errorPerfil
            });
        }

        // Obtener los campos permitidos
        const {
            nombre,
            fecha_nacimiento,
            genero,
            descripcion,
            ciudad,
            tipo_relacion
        } = datosPerfil;

        // Validar fecha de nacimiento y edad
        const errorFecha = validarFechaNacimiento(fecha_nacimiento);

        if (errorFecha) {
            return res.status(400).json({
                mensaje: errorFecha
            });
        }

        // Comprobar que el usuario existe y está activo
        const usuario = await socialQueries.buscarUsuario(id_usuario);

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return res.status(403).json({
                mensaje: "Cuenta no disponible"
            });
        }

        // Comprobar que el usuario no tenga ya un perfil
        const perfilExistente =
            await perfilesQueries.buscarPerfilPorUsuario(id_usuario);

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
            descripcion: descripcion?.trim() ?? "",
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

        // Obtener los identificadores
        const id = Number(req.params.id);
        const id_usuario = Number(req.usuario.id_usuario);

        // Validar el identificador del perfil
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
        if (Number(perfil.id_usuario) !== id_usuario) {
            return res.status(403).json({
                mensaje: "No tienes permiso para modificar este perfil"
            });
        }

        // Obtener los datos recibidos
        const datosPerfil = req.body ?? {};

        // Validar los campos editables
        const errorPerfil = validarCamposPerfil(datosPerfil, false);

        if (errorPerfil) {
            return res.status(400).json({
                mensaje: errorPerfil
            });
        }

        // Obtener exclusivamente los campos permitidos
        const { nombre, ciudad, descripcion } = datosPerfil;

        // Preparar los datos que se van a actualizar
        const datosActualizar = {
            nombre: nombre.trim(),
            ciudad: ciudad.trim()
        };

        // Conservar la descripción anterior si no se recibe
        if (descripcion !== undefined) {
            datosActualizar.descripcion = descripcion.trim();
        }

        // Actualizar el perfil en MySQL
        await perfilesQueries.actualizarPerfil(
            perfil,
            datosActualizar
        );

        return res.status(200).json({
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
