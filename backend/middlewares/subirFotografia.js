const multer = require("multer");

// Definir los formatos permitidos
const formatosPermitidos = [
    "image/jpeg",
    "image/png",
    "image/webp"
];

// Configurar la recepción de fotografías
const upload = multer({

    // Almacenar temporalmente la fotografía en memoria
    storage: multer.memoryStorage(),

    // Limitar el tamaño y número de archivos
    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1
    },

    // Comprobar el formato declarado de la fotografía
    fileFilter: (req, file, cb) => {

        if (!formatosPermitidos.includes(file.mimetype)) {
            const error = new Error("Formato de imagen no permitido");
            error.code = "FORMATO_NO_PERMITIDO";

            return cb(error);
        }

        cb(null, true);
    }
});

// Recibir una única fotografía
const recibirFotografia = upload.single("fotografia");

// Gestionar la subida y los posibles errores
const subirFotografia = (req, res, next) => {

    recibirFotografia(req, res, (error) => {

        // Controlar el tamaño máximo
        if (error?.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                mensaje: "La fotografía no puede superar los 5 MB"
            });
        }

        // Controlar formatos no permitidos
        if (error?.code === "FORMATO_NO_PERMITIDO") {
            return res.status(415).json({
                mensaje: "Solo se permiten fotografías JPG, PNG y WEBP"
            });
        }

        // Controlar errores de Multer
        if (error instanceof multer.MulterError) {
            return res.status(400).json({
                mensaje: "Debes enviar una única fotografía en el campo fotografia"
            });
        }

        // Controlar otros errores de recepción
        if (error) {
            console.error("Error al recibir fotografía:", error);

            return res.status(400).json({
                mensaje: "Error al recibir la fotografía"
            });
        }

        // Comprobar que se ha recibido un archivo
        if (!req.file || req.file.size === 0) {
            return res.status(400).json({
                mensaje: "Debes adjuntar una fotografía"
            });
        }

        next();
    });
};


module.exports = subirFotografia;