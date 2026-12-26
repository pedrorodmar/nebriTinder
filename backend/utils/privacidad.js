const perfilesQueries = require("../queries/perfiles");
const premiumQueries = require("../queries/premium");
const socialQueries = require("../queries/social");

// Obtener el estado efectivo de privacidad del usuario
const obtenerEstadoPrivacidad = async (id_usuario, transaction) => {

    const privacidad = await perfilesQueries.buscarConfiguracionPrivacidad(id_usuario, transaction);

    const solicitaDiscreto = Boolean(privacidad?.solicita_modo_discreto);

    const visiblePublicamente = Boolean(privacidad?.mostrar_en_descubrimiento) && !solicitaDiscreto;

    let modoDiscretoActivo = false;

    // Comprobar si el plan permite utilizar el modo discreto
    if (solicitaDiscreto) {

        const datosPlan = await premiumQueries.obtenerPlanUsuario(id_usuario, transaction);

        modoDiscretoActivo = Boolean(datosPlan?.plan?.modo_discreto_incluido);
    }

    return {
        visiblePublicamente,
        modoDiscretoActivo,
        puedeExplorar: visiblePublicamente || modoDiscretoActivo
    };
};

// Comprobar si un usuario puede interactuar con un perfil
const puedeVerPerfilDescubrimiento = async (id_visitante, id_titular, transaction) => {

    const privacidad = await obtenerEstadoPrivacidad(id_titular, transaction);

    // Permitir el acceso a perfiles públicos
    if (privacidad.visiblePublicamente) {
        return true;
    }

    // Impedir el acceso a perfiles pausados
    if (!privacidad.modoDiscretoActivo) {
        return false;
    }

    // Comprobar si el usuario discreto ha dado like al visitante
    const interaccion = await socialQueries.buscarInteraccion(id_titular, id_visitante, transaction);

    return interaccion?.tipo === "LIKE";
};

module.exports = {
    obtenerEstadoPrivacidad,
    puedeVerPerfilDescubrimiento
};