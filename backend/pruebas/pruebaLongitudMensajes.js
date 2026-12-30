const {
    validarContenidoMensaje,
    LONGITUD_MAXIMA_MENSAJE
} = require("../utils/validarMensaje");

// Definir los casos de prueba
const pruebas = [
    {
        nombre: "Mensaje vacío",
        contenido: "",
        valido: false
    },
    {
        nombre: "Solo espacios",
        contenido: "       ",
        valido: false
    },
    {
        nombre: "1 carácter",
        contenido: "A",
        valido: true
    },
    {
        nombre: "1999 caracteres",
        contenido: "A".repeat(1999),
        valido: true
    },
    {
        nombre: "2000 caracteres",
        contenido: "A".repeat(2000),
        valido: true
    },
    {
        nombre: "2001 caracteres",
        contenido: "A".repeat(2001),
        valido: false
    },
    {
        nombre: "2000 emojis",
        contenido: "🚀".repeat(2000),
        valido: true
    },
    {
        nombre: "2001 emojis",
        contenido: "🚀".repeat(2001),
        valido: false
    },
    {
        nombre: "Contenido numérico",
        contenido: 12345,
        valido: false
    },
    {
        nombre: "Contenido nulo",
        contenido: null,
        valido: false
    },
    {
        nombre: "Contenido booleano",
        contenido: true,
        valido: false
    }
];

// Ejecutar las pruebas
const resultados = pruebas.map(prueba => {

    const error = validarContenidoMensaje(prueba.contenido);

    const resultado = error === null;

    return {
        prueba: prueba.nombre,
        esperado: prueba.valido,
        obtenido: resultado,
        superada: resultado === prueba.valido
    };
});

// Mostrar los resultados
console.log("Longitud máxima:", LONGITUD_MAXIMA_MENSAJE);

console.table(resultados);

// Comprobar si todas las pruebas han pasado
if (resultados.every(resultado => resultado.superada)) {
    console.log("TODAS LAS PRUEBAS SUPERADAS");
} else {
    console.log("REVISAR RESULTADOS");
    process.exitCode = 1;
}