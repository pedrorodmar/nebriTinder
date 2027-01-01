// Edad mínima permitida en la aplicación
const EDAD_MINIMA = 18;

// Obtener la fecha actual en horario español
const obtenerFechaActual = () => {

    return new Intl.DateTimeFormat("sv-SE", {
        timeZone: "Europe/Madrid",
        year: "numeric",
        month: "2-digit",
        day: "2-digit"
    }).format(new Date());
};

// Calcular la edad de un usuario
const calcularEdad = (fecha_nacimiento) => {

    const hoy = obtenerFechaActual();

    const nacimiento = new Date(fecha_nacimiento);

    let edad = Number(hoy.slice(0, 4)) - nacimiento.getUTCFullYear();

    // Comprobar si todavía no ha cumplido años
    if (hoy.slice(5) < fecha_nacimiento.slice(5)) {
        edad--;
    }

    return edad;
};

// Validar la fecha de nacimiento y la edad mínima
const validarFechaNacimiento = (fecha_nacimiento) => {

    // Comprobar el formato recibido
    if (
        typeof fecha_nacimiento !== "string" ||
        !/^\d{4}-\d{2}-\d{2}$/.test(fecha_nacimiento)
    ) {
        return "El formato de fecha debe ser YYYY-MM-DD";
    }

    const fecha = new Date(fecha_nacimiento);

    // Comprobar que la fecha existe
    if (
        Number.isNaN(fecha.getTime()) ||
        fecha.toISOString().slice(0, 10) !== fecha_nacimiento
    ) {
        return "Fecha de nacimiento no válida";
    }

    // Impedir fechas futuras
    if (fecha_nacimiento > obtenerFechaActual()) {
        return "La fecha de nacimiento no puede ser futura";
    }

    const edad = calcularEdad(fecha_nacimiento);

    // Comprobar la edad mínima
    if (edad < EDAD_MINIMA) {
        return `Debes tener al menos ${EDAD_MINIMA} años`;
    }

    // Impedir edades incoherentes
    if (edad > 120) {
        return "La edad indicada no es válida";
    }

    return null;
};

module.exports = {
    EDAD_MINIMA,
    calcularEdad,
    validarFechaNacimiento
};