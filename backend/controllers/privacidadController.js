const perfilesQueries = require("../queries/perfiles");
const premiumQueries = require("../queries/premium");
const socialQueries = require("../queries/social");
const minimapaQueries = require("../queries/minimapa");

// Obtener mi configuración de privacidad
const obtenerPrivacidad = async (req, res) => {
    try {

        const id_usuario = Number(req.usuario.id_usuario);

        // Obtener la configuración
        const privacidad = await perfilesQueries.buscarConfiguracionPrivacidad(id_usuario);

        // Obtener el plan vigente
        const datosPlan = await premiumQueries.obtenerPlanUsuario(id_usuario);

        // Comprobar si dispone de modo discreto
        const modoDiscretoDisponible = Boolean(datosPlan?.plan.modo_discreto_incluido);

        return res.status(200).json({
            solicita_modo_discreto: privacidad?.solicita_modo_discreto ?? false,
            mostrar_en_descubrimiento: privacidad?.mostrar_en_descubrimiento ?? false,
            modo_discreto_disponible: modoDiscretoDisponible
        });

    } catch (error) {
        console.error("Error al obtener privacidad:", error);

        return res.status(500).json({
            mensaje: "Error al obtener la configuración de privacidad"
        });
    }
};

// Actualizar mi configuración de privacidad
const actualizarPrivacidad = async (req, res) => {
    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const { solicita_modo_discreto, mostrar_en_descubrimiento } = req.body || {};

        // Validar los datos recibidos
        if (typeof solicita_modo_discreto !== "boolean" || typeof mostrar_en_descubrimiento !== "boolean") {
            return res.status(400).json({
                mensaje: "Configuración de privacidad no válida"
            });
        }

        const resultado = await socialQueries.ejecutarTransaccion(async (transaction) => {

            // Bloquear temporalmente al usuario
            const usuario = await perfilesQueries.buscarUsuarioPrivacidad(id_usuario, transaction);

            if (!usuario || usuario.estado_cuenta !== "activo" || usuario.rol !== "usuario") {
                return {
                    status: 403,
                    mensaje: "Cuenta no disponible"
                };
            }

            // Comprobar el plan vigente
            const datosPlan = await premiumQueries.obtenerPlanUsuario(id_usuario, transaction);

            const modoDiscretoDisponible = Boolean(datosPlan?.plan?.modo_discreto_incluido);

            // Impedir activar el modo discreto sin el plan correspondiente
            if (solicita_modo_discreto && !modoDiscretoDisponible) {
                return {
                    status: 403,
                    mensaje: "Tu plan no incluye el modo discreto"
                };
            }

            // Buscar la configuración anterior
            let privacidad = await perfilesQueries.buscarConfiguracionPrivacidad(id_usuario, transaction);

            const datos = {
                solicita_modo_discreto,
                mostrar_en_descubrimiento,
                fecha_actualizacion: new Date()
            };

            // Crear o actualizar la configuración
            if (!privacidad) {
                privacidad = await perfilesQueries.crearConfiguracionPrivacidad({
                    id_usuario,
                    ...datos
                }, transaction);
            } else {
                await perfilesQueries.actualizarConfiguracionPrivacidad(privacidad, datos, transaction);
            }

            // Eliminar la presencia pública si el usuario oculta su perfil
            if (solicita_modo_discreto || !mostrar_en_descubrimiento) {
                await minimapaQueries.eliminarPresenciaMapa(id_usuario, transaction);
            }

            return {
                status: 200,
                mensaje: "Configuración de privacidad actualizada",
                solicita_modo_discreto,
                mostrar_en_descubrimiento,
                modo_discreto_disponible: modoDiscretoDisponible
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al actualizar privacidad:", error);

        return res.status(500).json({
            mensaje: "Error al actualizar la configuración de privacidad"
        });
    }
};

module.exports = {
    obtenerPrivacidad,
    actualizarPrivacidad
};