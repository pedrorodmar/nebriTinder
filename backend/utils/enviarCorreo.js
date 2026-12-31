// Construir la URL base del frontend sin barra final duplicada
const obtenerUrlFrontend = () => {
    const base = process.env.FRONTEND_URL;

    if (typeof base !== "string" || !base.trim()) {
        return null;
    }

    return base.trim().replace(/\/+$/, "");
};

// Comprobar si las variables SMTP están preparadas para una futura integración real
const hayConfiguracionSmtp = () => {
    return Boolean(
        process.env.SMTP_HOST &&
        process.env.SMTP_PORT &&
        process.env.SMTP_USER &&
        process.env.SMTP_PASS &&
        process.env.SMTP_FROM
    );
};

// Enviar el correo según el entorno (sin instalar librerías SMTP todavía)
const enviarMensaje = ({ destinatario, asunto, enlace, tipo }) => {
    if (process.env.NODE_ENV === "development") {
        console.log(`[CORREO DEV - ${tipo}] Para: ${destinatario}`);
        console.log(`[CORREO DEV - ${tipo}] Asunto: ${asunto}`);
        console.log(`[CORREO DEV - ${tipo}] Enlace: ${enlace}`);

        return {
            enviado: true,
            modo: "development"
        };
    }

    if (process.env.NODE_ENV === "production") {
        if (!hayConfiguracionSmtp()) {
            return {
                enviado: false,
                codigo: "CORREO_NO_CONFIGURADO",
                mensaje: "No hay proveedor SMTP configurado en producción"
            };
        }

        // Punto de conexión para el futuro proveedor SMTP (por ejemplo Nodemailer).
        // Se devuelve error controlado hasta instalar y conectar el transporte real.
        return {
            enviado: false,
            codigo: "TRANSPORTE_SMTP_PENDIENTE",
            mensaje: "El transporte SMTP todavía no está implementado"
        };
    }

    return {
        enviado: false,
        codigo: "ENTORNO_CORREO_NO_CONFIGURADO",
        mensaje: "Configura NODE_ENV=development para probar los enlaces en consola"
    };
};

// Enviar enlace de verificación de correo
const enviarCorreoVerificacion = (destinatario, token) => {
    const frontendUrl = obtenerUrlFrontend();

    if (!frontendUrl) {
        return {
            enviado: false,
            codigo: "FRONTEND_URL_NO_CONFIGURADA",
            mensaje: "Falta la variable FRONTEND_URL"
        };
    }

    const enlace = `${frontendUrl}/verificar-email?token=${encodeURIComponent(token)}`;

    return enviarMensaje({
        destinatario,
        asunto: "Verifica tu correo en NebriTinder",
        enlace,
        tipo: "VERIFICACION_EMAIL"
    });
};

// Enviar enlace de recuperación de contraseña
const enviarCorreoRecuperacion = (destinatario, token) => {
    const frontendUrl = obtenerUrlFrontend();

    if (!frontendUrl) {
        return {
            enviado: false,
            codigo: "FRONTEND_URL_NO_CONFIGURADA",
            mensaje: "Falta la variable FRONTEND_URL"
        };
    }

    const enlace = `${frontendUrl}/restablecer-password?token=${encodeURIComponent(token)}`;

    return enviarMensaje({
        destinatario,
        asunto: "Restablece tu contraseña en NebriTinder",
        enlace,
        tipo: "RECUPERACION_PASSWORD"
    });
};

module.exports = {
    enviarCorreoVerificacion,
    enviarCorreoRecuperacion
};