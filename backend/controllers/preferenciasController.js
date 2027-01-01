const perfilesQueries = require("../queries/perfiles");
const { EDAD_MINIMA } = require("../utils/edad");

const GENEROS_VALIDOS = ["masculino", "femenino", "todos"];

// Validar los datos de las preferencias
const validarPreferencias = (datos) => {

    const {
        edad_minima,
        edad_maxima,
        distancia_maxima_km,
        genero_buscado
    } = datos ?? {};

    // Comprobar que las edades son números enteros
    if (
        !Number.isSafeInteger(edad_minima) ||
        !Number.isSafeInteger(edad_maxima)
    ) {
        return "Las edades deben ser números enteros";
    }

    // Comprobar los límites de edad permitidos
    if (edad_minima < EDAD_MINIMA || edad_maxima > 120) {
        return `Las edades deben estar entre ${EDAD_MINIMA} y 120 años`;
    }

    // Comprobar la coherencia del rango de edades
    if (edad_minima > edad_maxima) {
        return "La edad mínima no puede superar la edad máxima";
    }

    // Comprobar la distancia máxima si se ha indicado
    if (
        distancia_maxima_km != null &&
        (
            !Number.isSafeInteger(distancia_maxima_km) ||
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

        // Obtener los datos recibidos
        const {
            edad_minima,
            edad_maxima,
            distancia_maxima_km,
            genero_buscado
        } = req.body ?? {};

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

        // Preparar los datos que se van a actualizar
        const datosActualizar = {
            edad_minima,
            edad_maxima,
            genero_buscado
        };

        // Actualizar la distancia únicamente si se ha recibido
        if (distancia_maxima_km !== undefined) {
            datosActualizar.distancia_maxima_km = distancia_maxima_km;
        }

        // Actualizar las preferencias en MySQL
        await perfilesQueries.actualizarPreferencias(
            preferencias,
            datosActualizar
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