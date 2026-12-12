
const crypto = require("crypto");

// Obtenemos la clave privada de los QR
const obtenerClave = () => {
    const clave = process.env.TICKET_QR_SECRET;

    if (!clave || clave.length < 32) {
        throw new Error("TICKET_QR_SECRET no configurada");
    }

    return clave;
};

// Generamos un codigo firmado para el ticket
const generarCodigoTicketQR = (participacion) => {
    const id_participacion = Number(
        participacion.id_participacion
    );

    const id_evento = Number(participacion.id_evento);

    if (
        !Number.isSafeInteger(id_participacion) ||
        id_participacion <= 0 ||
        !Number.isSafeInteger(id_evento) ||
        id_evento <= 0
    ) {
        throw new Error("Datos del ticket no validos");
    }

    const datos = {
        version: 1,
        id_participacion,
        id_evento,
        expiracion: Date.now() + 15 * 60 * 1000
    };

    const contenido = Buffer.from(
        JSON.stringify(datos)
    ).toString("base64url");

    const firma = crypto
        .createHmac("sha256", obtenerClave())
        .update(contenido)
        .digest("base64url");

    return `${contenido}.${firma}`;
};

// Verificamos la autenticidad y caducidad del codigo
const verificarCodigoTicketQR = (codigo) => {
    const clave = obtenerClave();

    if (typeof codigo !== "string" || codigo.length > 2048) {
        return null;
    }

    const partes = codigo.split(".");

    if (partes.length !== 2) {
        return null;
    }

    const [contenido, firmaRecibida] = partes;

    const firmaCorrecta = crypto
        .createHmac("sha256", clave)
        .update(contenido)
        .digest();

    let firmaRecibidaBuffer;

    try {
        firmaRecibidaBuffer = Buffer.from(
            firmaRecibida,
            "base64url"
        );
    } catch {
        return null;
    }

    if (
        firmaRecibidaBuffer.length !== firmaCorrecta.length ||
        !crypto.timingSafeEqual(
            firmaRecibidaBuffer,
            firmaCorrecta
        )
    ) {
        return null;
    }

    try {
        const datos = JSON.parse(
            Buffer.from(contenido, "base64url").toString("utf8")
        );

        if (
            datos.version !== 1 ||
            !Number.isSafeInteger(datos.id_participacion) ||
            datos.id_participacion <= 0 ||
            !Number.isSafeInteger(datos.id_evento) ||
            datos.id_evento <= 0 ||
            !Number.isSafeInteger(datos.expiracion) ||
            Date.now() >= datos.expiracion
        ) {
            return null;
        }

        return datos;

    } catch {
        return null;
    }
};

module.exports = {
    generarCodigoTicketQR,
    verificarCodigoTicketQR
};
