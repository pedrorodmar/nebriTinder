// Validar los campos del perfil
const validarCamposPerfil = (datos, esAlta) => {

    // Campos comunes a la creación y modificación
    const limites = {
        nombre: 100,
        ciudad: 100
    };

    // Campos obligatorios únicamente durante la creación
    if (esAlta) {
        limites.genero = 50;
        limites.tipo_relacion = 50;
    }

    // Comprobar los campos obligatorios y sus longitudes
    for (const [campo, maximo] of Object.entries(limites)) {

        const valor = datos[campo];

        const etiqueta = campo === "tipo_relacion"
            ? "tipo de relación"
            : campo;

        // Impedir valores vacíos o de tipo incorrecto
        if (typeof valor !== "string" || !valor.trim()) {
            return `El campo ${etiqueta} es obligatorio`;
        }

        // Comprobar la longitud máxima permitida
        if ([...valor.trim()].length > maximo) {
            return `El campo ${etiqueta} admite hasta ${maximo} caracteres`;
        }
    }

    // Validar la descripción opcional
    if (datos.descripcion !== undefined) {

        if (typeof datos.descripcion !== "string") {
            return "La descripción debe ser texto";
        }

        // Comprobar la capacidad del campo TEXT de MySQL
        if (Buffer.byteLength(datos.descripcion, "utf8") > 65535) {
            return "La descripción es demasiado larga";
        }
    }

    return null;
};

module.exports = {
    validarCamposPerfil
};