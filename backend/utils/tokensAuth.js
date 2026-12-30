const crypto = require("crypto");

// Generar un token opaco aleatorio de 32 bytes (64 caracteres hex)
const generarTokenAuth = () => {
    return crypto.randomBytes(32).toString("hex");
};

// Calcular el hash SHA-256 del token antes de guardarlo o buscarlo en MySQL
const hashTokenAuth = (token) => {
    return crypto
        .createHash("sha256")
        .update(token.trim().toLowerCase())
        .digest("hex");
};

// Comprobar que el token tiene exactamente 64 caracteres hexadecimales
const esFormatoTokenAuthValido = (token) => {
    return (
        typeof token === "string" &&
        /^[a-f0-9]{64}$/i.test(token.trim())
    );
};

// Validación básica de formato y longitud máxima de la columna email
const esEmailValido = (email) => {
    if (typeof email !== "string") {
        return false;
    }

    const limpio = email.trim();

    return (
        limpio.length > 0 &&
        limpio.length <= 255 &&
        /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)
    );
};

// Opciones comunes para emitir y limpiar la cookie de sesión nebritinder_token
const obtenerOpcionesCookieSesion = () => ({
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/"
});

module.exports = {
    generarTokenAuth,
    hashTokenAuth,
    esFormatoTokenAuthValido,
    esEmailValido,
    obtenerOpcionesCookieSesion
};