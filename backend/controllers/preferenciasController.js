const perfilesQueries = require("../queries/perfiles");

const GENEROS_VALIDOS = ["Masculino", "Femenino", "Todos"];

// Validar los datos de las preferencias
const validarPreferencias = (datos) => {
    const {
        edad_minima,
        edad_maxima,
        distancia_maxima_km,
        genero_buscado
    } = datos;

    // Comprobar que las edades son válidas
    if (
        !Number.isInteger(edad_minima) ||
        !Number.isInteger(edad_maxima) ||
        edad_minima < 18 ||
        edad_maxima > 120 ||
        edad_minima > edad_maxima
    ) {
        return "Rango de edades no válido";
    }

    // Comprobar la distancia si se ha indicado
    if (
        distancia_maxima_km !== undefined &&
        distancia_maxima_km !== null &&
        (
            !Number.isInteger(distancia_maxima_km) ||
            distancia_maxima_km <= 0 ||
            distancia_maxima_km > 65535
        )
    ) {
        return "Distancia máxima no válida";
    }

    // Comprobar el género buscado
    if (!GENEROS_VALIDOS.includes(genero_buscado)) {
        return "Género buscado no válido";
    }

    return null;
};

// Obtener las preferencias del usuario autenticado
const obtenerPreferencias = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const preferencias =
            await perfilesQueries.buscarPreferenciasPorUsuario(
                id_usuario
            );

        if (!preferencias) {
            return res.status(404).json({
                mensaje: "El usuario no tiene preferencias configuradas"
            });
        }

        return res.status(200).json(preferencias);

    } catch (error) {
        console.error("Error al obtener preferencias:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las preferencias"
        });
    }
};

// Crear las preferencias del usuario autenticado
const crearPreferencias = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const {
            edad_minima,
            edad_maxima,
            distancia_maxima_km,
            genero_buscado
        } = req.body;

        // Validar los datos
        const errorValidacion = validarPreferencias(req.body);

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        // Comprobar que no tenga preferencias
        const preferenciasExistentes =
            await perfilesQueries.buscarPreferenciasPorUsuario(
                id_usuario
            );

        if (preferenciasExistentes) {
            return res.status(409).json({
                mensaje: "El usuario ya tiene preferencias configuradas"
            });
        }

        // Crear las preferencias
        const nuevasPreferencias =
            await perfilesQueries.crearPreferencias({
                id_usuario,
                edad_minima,
                edad_maxima,
                distancia_maxima_km: distancia_maxima_km ?? null,
                genero_buscado
            });

        return res.status(201).json({
            mensaje: "Preferencias creadas correctamente",
            datos: nuevasPreferencias
        });

    } catch (error) {

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "El usuario ya tiene preferencias configuradas"
            });
        }

        console.error("Error al crear preferencias:", error);

        return res.status(500).json({
            mensaje: "Error al crear las preferencias"
        });
    }
};

// Actualizar las preferencias del usuario autenticado
const actualizarPreferencias = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        const {
            edad_minima,
            edad_maxima,
            distancia_maxima_km,
            genero_buscado
        } = req.body;

        // Validar los datos
        const errorValidacion = validarPreferencias(req.body);

        if (errorValidacion) {
            return res.status(400).json({
                mensaje: errorValidacion
            });
        }

        // Buscar las preferencias existentes
        const preferencias =
            await perfilesQueries.buscarPreferenciasPorUsuario(
                id_usuario
            );

        if (!preferencias) {
            return res.status(404).json({
                mensaje: "El usuario no tiene preferencias configuradas"
            });
        }

        // Actualizar las preferencias
        await perfilesQueries.actualizarPreferencias(
            preferencias,
            {
                edad_minima,
                edad_maxima,
                distancia_maxima_km: distancia_maxima_km ?? null,
                genero_buscado
            }
        );

        return res.status(200).json({
            mensaje: "Preferencias actualizadas correctamente",
            datos: preferencias
        });

    } catch (error) {
        console.error("Error al actualizar preferencias:", error);

        return res.status(500).json({
            mensaje: "Error al actualizar las preferencias"
        });
    }
};

// Eliminar las preferencias del usuario autenticado
const eliminarPreferencias = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        // Buscar las preferencias
        const preferencias =
            await perfilesQueries.buscarPreferenciasPorUsuario(
                id_usuario
            );

        if (!preferencias) {
            return res.status(404).json({
                mensaje: "El usuario no tiene preferencias configuradas"
            });
        }

        // Eliminar las preferencias
        await perfilesQueries.eliminarPreferencias(preferencias);

        return res.status(200).json({
            mensaje: "Preferencias eliminadas correctamente"
        });

    } catch (error) {
        console.error("Error al eliminar preferencias:", error);

        return res.status(500).json({
            mensaje: "Error al eliminar las preferencias"
        });
    }
};

module.exports = {
    obtenerPreferencias,
    crearPreferencias,
    actualizarPreferencias,
    eliminarPreferencias
};