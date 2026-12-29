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

// Obtener las rutas de las fotografías principales de varios perfiles
const obtenerMapaFotografias = async (idsPerfiles) => {

    // Eliminar identificadores duplicados
    const idsUnicos = [...new Set(idsPerfiles.map(Number))];

    // Obtener las fotografías principales
    const fotografias = await perfilesQueries.obtenerFotografiasPrincipales(idsUnicos);

    // Relacionar cada perfil con su fotografía principal
    const mapaFotografias = new Map();

    for (const fotografia of fotografias) {

        mapaFotografias.set(
            Number(fotografia.id_perfil),
            `/api/fotografias/${fotografia.id_foto}/imagen`
        );
    }

    return mapaFotografias;
};

module.exports = {
    garantizarFotografiaPrincipal,
    obtenerMapaFotografias
};