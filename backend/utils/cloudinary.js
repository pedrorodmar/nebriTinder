const cloudinary = require("../config/cloudinary");
const { randomUUID } = require("node:crypto");

// Subir una fotografía a Cloudinary
const subirFotografiaCloudinary = (buffer, id_perfil) => {

    return new Promise((resolve, reject) => {

        // Generar un identificador único para la fotografía
        const public_id = `nebritinder/perfiles/${id_perfil}/${randomUUID()}`;

        // Configurar la subida de la fotografía
        const stream = cloudinary.uploader.upload_stream(
            {
                public_id,
                resource_type: "image",
                type: "authenticated",
                allowed_formats: ["jpg", "jpeg", "png", "webp"],
                overwrite: false
            },
            (error, resultado) => {

                if (error) {
                    return reject(error);
                }

                // Devolver los datos necesarios para MySQL
                resolve({
                    public_id: resultado.public_id,
                    url_foto: resultado.secure_url,
                    formato: resultado.format,
                    ancho: resultado.width,
                    alto: resultado.height,
                    tamano: resultado.bytes
                });
            }
        );

        // Controlar errores durante la transferencia
        stream.on("error", reject);

        // Enviar el contenido recibido desde Multer
        stream.end(buffer);
    });
};

// Eliminar una fotografía de Cloudinary
const eliminarFotografiaCloudinary = async (public_id) => {

    // Evitar eliminar fotografías antiguas sin identificador
    if (!public_id) {
        return null;
    }

    // Eliminar la fotografía y solicitar la invalidación de caché
    const resultado = await cloudinary.uploader.destroy(public_id, {
        resource_type: "image",
        type: "authenticated",
        invalidate: true
    });

    // Comprobar el resultado de la eliminación
    if (resultado.result !== "ok" && resultado.result !== "not found") {
        throw new Error("No se pudo eliminar la fotografía de Cloudinary");
    }

    return resultado;
};

// Obtener una fotografía protegida de Cloudinary
const obtenerFotografiaCloudinary = async (public_id) => {

    // Generar una URL firmada para acceder al recurso
    const url = cloudinary.url(public_id, {
        resource_type: "image",
        type: "authenticated",
        sign_url: true,
        secure: true,
        format: "webp"
    });

    // Solicitar la imagen desde el backend
    const respuesta = await fetch(url, {
        signal: AbortSignal.timeout(10000)
    });

    // Comprobar la respuesta de Cloudinary
    if (!respuesta.ok) {
        throw new Error(`Error de Cloudinary: ${respuesta.status}`);
    }

    // Comprobar el tipo de contenido recibido
    const tipo = respuesta.headers.get("content-type");

    if (tipo?.split(";")[0] !== "image/webp") {
        throw new Error("El contenido recibido no es una imagen WEBP");
    }

    // Convertir la imagen en un Buffer
    const datos = await respuesta.arrayBuffer();

    return Buffer.from(datos);
};

module.exports = {
    subirFotografiaCloudinary,
    eliminarFotografiaCloudinary,
    obtenerFotografiaCloudinary
};