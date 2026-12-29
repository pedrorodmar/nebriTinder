const perfilesQueries = require("../queries/perfiles");

// Garantizar una fotografía principal válida
const garantizarFotografiaPrincipal = async (id_perfil, transaction) => {

    // Comprobar si existe una fotografía principal
    const principal = await perfilesQueries.buscarFotografiaPrincipal(id_perfil, transaction);

    // Conservar la fotografía principal si sigue siendo válida
    if (principal && principal.estado_moderacion === "aprobada" && principal.public_id) {
        return principal;
    }

    // Desmarcar una fotografía principal no válida
    if (principal) {
        await perfilesQueries.desmarcarFotografiaPrincipal(id_perfil, transaction);
    }

    // Buscar una fotografía aprobada disponible
    const sustituta = await perfilesQueries.buscarFotografiaSustituta(id_perfil, transaction);

    // Permitir que el perfil quede sin fotografía principal
    if (!sustituta) {
        return null;
    }

    // Establecer automáticamente la nueva fotografía principal
    await perfilesQueries.establecerFotografiaPrincipal(sustituta, transaction);

    return sustituta;
};

module.exports = {
    garantizarFotografiaPrincipal
};