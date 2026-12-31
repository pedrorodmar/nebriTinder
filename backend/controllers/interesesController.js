const perfilesQueries = require("../queries/perfiles");
const { puedeConsultarPerfil } = require("../utils/privacidad");

// Obtener todos los intereses disponibles
const obtenerIntereses = async (req, res) => {
    try {
        const intereses =
            await perfilesQueries.obtenerIntereses();

        return res.status(200).json(intereses);

    } catch (error) {
        console.error("Error al obtener intereses:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los intereses"
        });
    }
};

// Obtener los intereses asociados a un perfil
const obtenerInteresesPerfil = async (req, res) => {
    try {

        // Obtener los identificadores
        const id_perfil = Number(req.params.id_perfil);
        const id_usuario = Number(req.usuario.id_usuario);

        // Validar el identificador del perfil
        if (!Number.isSafeInteger(id_perfil) || id_perfil <= 0) {
            return res.status(400).json({
                mensaje: "ID de perfil no válido"
            });
        }

        // Comprobar que el perfil existe
        const perfil = await perfilesQueries.buscarPerfilPorId(
            id_perfil
        );

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil no encontrado"
            });
        }

        // Obtener el propietario del perfil
        const id_titular = Number(perfil.id_usuario);

        // Comprobar la privacidad de los perfiles ajenos
        if (id_usuario !== id_titular) {

            const puedeConsultar = await puedeConsultarPerfil(
                id_usuario,
                id_titular
            );

            if (!puedeConsultar) {
                return res.status(403).json({
                    mensaje: "No puedes consultar los intereses de este perfil"
                });
            }
        }

        // Obtener los intereses asociados al perfil
        const intereses = await perfilesQueries.obtenerInteresesPerfil(
            id_perfil
        );

        return res.status(200).json(intereses);

    } catch (error) {

        console.error("Error al obtener intereses del perfil:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los intereses del perfil"
        });
    }
};

// Añadir un interés al perfil del usuario autenticado
const agregarInteres = async (req, res) => {
    try {
        // Obtener el usuario autenticado y el interés recibido
        const id_usuario = Number(req.usuario.id_usuario);
        const id_interes = req.body?.id_interes;

        // Validar el identificador
        if (!Number.isSafeInteger(id_interes) || id_interes <= 0) {
            return res.status(400).json({
                mensaje: "ID de interés no válido"
            });
        }

        // Buscar el perfil del usuario autenticado
        const perfil = await perfilesQueries.buscarPerfilPorUsuario(
            id_usuario
        );

        if (!perfil) {
            return res.status(404).json({
                mensaje: "El usuario no tiene un perfil"
            });
        }

        // Comprobar que el interés existe
        const interes = await perfilesQueries.buscarInteresPorId(
            id_interes
        );

        if (!interes) {
            return res.status(404).json({
                mensaje: "El interés no existe"
            });
        }

        // Comprobar que no esté asociado previamente
        const interesExistente = await perfilesQueries.buscarInteresPerfil(
            perfil.id_perfil,
            id_interes
        );

        if (interesExistente) {
            return res.status(409).json({
                mensaje: "El perfil ya tiene este interés"
            });
        }

        // Asociar el interés al perfil
        const nuevoInteres = await perfilesQueries.agregarInteres({
            id_perfil: perfil.id_perfil,
            id_interes
        });

        return res.status(201).json({
            mensaje: "Interés añadido correctamente",
            datos: nuevoInteres
        });

    } catch (error) {

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "El perfil ya tiene este interés"
            });
        }

        console.error("Error al añadir interés:", error);

        return res.status(500).json({
            mensaje: "Error al añadir el interés"
        });
    }
};

// Eliminar un interés del perfil del usuario autenticado
const eliminarInteres = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;
        const id_interes = Number(req.params.id_interes);

        // Validar el identificador
        if (!Number.isSafeInteger(id_interes) || id_interes <= 0) {
            return res.status(400).json({
                mensaje: "ID de interés no válido"
            });
        }

        // Buscar el perfil del usuario autenticado
        const perfil = await perfilesQueries.buscarPerfilPorUsuario(
            id_usuario
        );

        if (!perfil) {
            return res.status(404).json({
                mensaje: "El usuario no tiene un perfil"
            });
        }

        // Buscar la asociación entre el perfil y el interés
        const perfilInteres = await perfilesQueries.buscarInteresPerfil(
            perfil.id_perfil,
            id_interes
        );

        if (!perfilInteres) {
            return res.status(404).json({
                mensaje: "El perfil no tiene este interés"
            });
        }

        // Eliminar la asociación
        await perfilesQueries.eliminarInteres(perfilInteres);

        return res.status(200).json({
            mensaje: "Interés eliminado correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar interés:", error);

        return res.status(500).json({
            mensaje: "Error al eliminar el interés"
        });
    }
};

module.exports = {
    obtenerIntereses,
    obtenerInteresesPerfil,
    agregarInteres,
    eliminarInteres
};