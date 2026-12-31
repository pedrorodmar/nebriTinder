// Longitud máxima permitida para los mensajes
const LONGITUD_MAXIMA_MENSAJE = 2000;

// Validar el contenido de un mensaje
const validarContenidoMensaje = (contenido) => {

    // Comprobar que el contenido sea texto
    if (typeof contenido !== "string") {
        return "El contenido del mensaje debe ser texto";
    }

    // Eliminar espacios innecesarios
    const texto = contenido.trim();

    // Impedir mensajes vacíos
    if (!texto) {
        return "El mensaje no puede estar vacío";
    }

    // Comprobar la longitud máxima permitida
    if ([...texto].length > LONGITUD_MAXIMA_MENSAJE) {
        return `El mensaje no puede superar los ${LONGITUD_MAXIMA_MENSAJE} caracteres`;
    }

    return null;
};

module.exports = {
    LONGITUD_MAXIMA_MENSAJE,
    validarContenidoMensaje
};