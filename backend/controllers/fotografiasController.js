const { sequelize } = require("../models");
const perfilesQueries = require("../queries/perfiles");
const socialQueries = require("../queries/social");
const { puedeConsultarPerfil } = require("../utils/privacidad");
const { garantizarFotografiaPrincipal } = require("../utils/fotografia");

const sharp = require("sharp");

const {
    subirFotografiaCloudinary,
    eliminarFotografiaCloudinary,
    obtenerFotografiaCloudinary
} = require("../utils/cloudinary");

// Límite de fotografías por perfil
const MAX_FOTOGRAFIAS = 6;

// Subir una fotografía al perfil
const subirFotografia = async (req, res) => {

    let imagenCloudinary = null;
    let registroPreparado = false;

    try {

        // Obtener la identidad del usuario autenticado
        const id_usuario = Number(req.usuario.id_usuario);

        // Comprobar que se ha recibido una fotografía
        if (!req.file || !req.file.buffer) {
            return res.status(400).json({
                mensaje: "Debes adjuntar una fotografía"
            });
        }

        // Buscar el perfil del usuario autenticado
        const perfil = await perfilesQueries.buscarPerfilPorUsuario(id_usuario);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Debes crear un perfil antes de subir fotografías"
            });
        }

        // Comprobar el límite antes de subir a Cloudinary
        const total = await perfilesQueries.contarFotografiasPerfil(perfil.id_perfil);

        if (total >= MAX_FOTOGRAFIAS) {
            return res.status(409).json({
                mensaje: "Has alcanzado el límite de fotografías",
                limite: MAX_FOTOGRAFIAS
            });
        }

        let imagenProcesada;

        try {

            // Validar el contenido real de la imagen
            const imagen = sharp(req.file.buffer, {
                limitInputPixels: 40000000
            });

            const metadatos = await imagen.metadata();

            if (!["jpeg", "png", "webp"].includes(metadatos.format)) {
                return res.status(415).json({
                    mensaje: "Formato de imagen no permitido"
                });
            }

            // Optimizar la fotografía
            imagenProcesada = await imagen
                .rotate()
                .resize({
                    width: 1600,
                    height: 1600,
                    fit: "inside",
                    withoutEnlargement: true
                })
                .webp({ quality: 85 })
                .toBuffer();

        } catch (error) {

            return res.status(415).json({
                mensaje: "La imagen no es válida o supera las dimensiones permitidas"
            });
        }

        // Subir la fotografía a Cloudinary
        imagenCloudinary = await subirFotografiaCloudinary(
            imagenProcesada,
            perfil.id_perfil
        );

        // Registrar la fotografía mediante una transacción
        const resultado = await sequelize.transaction(async (transaction) => {

            // Bloquear temporalmente el perfil
            const perfilActual = await perfilesQueries.bloquearPerfilUsuario(id_usuario, transaction);

            // Comprobar que el perfil sigue existiendo
            if (!perfilActual || perfilActual.id_perfil !== perfil.id_perfil) {
                return {
                    status: 404,
                    mensaje: "El perfil ya no está disponible"
                };
            }

            // Comprobar nuevamente el límite de fotografías
            const cantidad = await perfilesQueries.contarFotografiasPerfil(
                perfilActual.id_perfil,
                transaction
            );

            if (cantidad >= MAX_FOTOGRAFIAS) {
                return {
                    status: 409,
                    mensaje: "Has alcanzado el límite de fotografías"
                };
            }

            // Registrar la fotografía en MySQL
            const fotografia = await perfilesQueries.crearFotografia({
                id_perfil: perfilActual.id_perfil,
                url_foto: imagenCloudinary.url_foto,
                public_id: imagenCloudinary.public_id,
                es_principal: false,
                fecha_subida: new Date(),
                estado_moderacion: "pendiente"
            }, transaction);

            registroPreparado = true;

            return {
                status: 201,
                mensaje: "Fotografía subida correctamente",
                fotografia: {
                    id_foto: fotografia.id_foto,
                    id_perfil: fotografia.id_perfil,
                    es_principal: fotografia.es_principal,
                    fecha_subida: fotografia.fecha_subida,
                    estado_moderacion: fotografia.estado_moderacion
                }
            };
        });

        // Eliminar la imagen si no se ha podido registrar
        if (resultado.status !== 201) {
            await eliminarFotografiaCloudinary(imagenCloudinary.public_id);
            imagenCloudinary = null;
        }

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {

        // Eliminar la fotografía si ha fallado el registro en MySQL
        if (imagenCloudinary && !registroPreparado) {

            try {

                await eliminarFotografiaCloudinary(imagenCloudinary.public_id);

            } catch (errorCloudinary) {

                console.error("Error al eliminar fotografía huérfana:",
                    imagenCloudinary.public_id, errorCloudinary.message);
            }
        }

        // Revisar posibles errores al confirmar la transacción
        if (registroPreparado && imagenCloudinary) {
            console.error("Revisar registro de fotografía:", imagenCloudinary.public_id);
        }

        console.error("Error al subir fotografía:", error.message);

        return res.status(500).json({
            mensaje: "Error al subir la fotografía"
        });
    }
};

// Obtener las fotografías de un perfil
const obtenerFotografiasPerfil = async (req, res) => {

    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const id_perfil = Number(req.params.id_perfil);

        // Validar el identificador del perfil
        if (!Number.isSafeInteger(id_perfil) || id_perfil <= 0) {
            return res.status(400).json({
                mensaje: "ID de perfil no válido"
            });
        }

        // Comprobar que el perfil existe
        const perfil = await perfilesQueries.buscarPerfilPorId(id_perfil);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil no encontrado"
            });
        }

        const id_titular = Number(perfil.id_usuario);
        const esPropietario = id_usuario === id_titular;

        // Comprobar permisos al consultar un perfil ajeno
        if (!esPropietario) {

            const usuario = await socialQueries.buscarUsuario(id_titular);

            // Comprobar el estado de la cuenta
            if (!usuario || usuario.estado_cuenta !== "activo") {
                return res.status(403).json({
                    mensaje: "Este usuario no está disponible"
                });
            }

            // Comprobar bloqueos, matches y privacidad
            const puedeConsultar = await puedeConsultarPerfil(id_usuario, id_titular);

            if (!puedeConsultar) {
                return res.status(403).json({
                    mensaje: "No puedes consultar las fotografías de este perfil"
                });
            }
        }

        // Obtener las fotografías según los permisos
        const fotografias = await perfilesQueries.obtenerFotografiasPerfil(id_perfil, esPropietario);

        // Preparar los datos para el frontend
        const resultado = fotografias.map(fotografia => {

            const datos = {
                id_foto: fotografia.id_foto,
                id_perfil: fotografia.id_perfil,
                es_principal: fotografia.es_principal,
                ruta: fotografia.public_id
                    ? `/api/fotografias/${fotografia.id_foto}/imagen`
                    : null
            };

            // Mostrar información adicional al propietario
            if (esPropietario) {
                datos.fecha_subida = fotografia.fecha_subida;
                datos.estado_moderacion = fotografia.estado_moderacion;
            }

            return datos;
        });

        // Evitar almacenar información privada en caché
        res.set("Cache-Control", "no-store");

        return res.status(200).json({
            total: resultado.length,
            fotografias: resultado
        });

    } catch (error) {

        console.error("Error al obtener fotografías:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las fotografías"
        });
    }
};

// Visualizar una fotografía protegida
const visualizarFotografia = async (req, res) => {

    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const id_foto = Number(req.params.id_foto);

        // Validar el identificador de la fotografía
        if (!Number.isSafeInteger(id_foto) || id_foto <= 0) {
            return res.status(400).json({
                mensaje: "ID de fotografía no válido"
            });
        }

        // Buscar la fotografía
        const fotografia = await perfilesQueries.buscarFotografiaPorId(id_foto);

        if (!fotografia || !fotografia.public_id) {
            return res.status(404).json({
                mensaje: "Fotografía no disponible"
            });
        }

        // Buscar el perfil propietario
        const perfil = await perfilesQueries.buscarPerfilPorId(fotografia.id_perfil);

        if (!perfil) {
            return res.status(404).json({
                mensaje: "Perfil no encontrado"
            });
        }

        const id_titular = Number(perfil.id_usuario);
        const esPropietario = id_usuario === id_titular;

        // Comprobar permisos para fotografías ajenas
        if (!esPropietario) {

            const usuario = await socialQueries.buscarUsuario(id_titular);

            // Comprobar el estado de la cuenta
            if (!usuario || usuario.estado_cuenta !== "activo") {
                return res.status(403).json({
                    mensaje: "Este usuario no está disponible"
                });
            }

            // Comprobar bloqueos, matches y privacidad
            const puedeConsultar = await puedeConsultarPerfil(id_usuario, id_titular);

            if (!puedeConsultar) {
                return res.status(403).json({
                    mensaje: "No puedes visualizar esta fotografía"
                });
            }

            // Impedir visualizar fotografías sin aprobar
            if (fotografia.estado_moderacion !== "aprobada") {
                return res.status(403).json({
                    mensaje: "No puedes visualizar esta fotografía"
                });
            }
        }

        // Obtener la imagen desde Cloudinary
        let imagen;

        try {

            imagen = await obtenerFotografiaCloudinary(fotografia.public_id);

        } catch (error) {

            console.error("Error al descargar fotografía:", error.message);

            return res.status(502).json({
                mensaje: "No se pudo obtener la imagen de Cloudinary"
            });
        }

        // Configurar la respuesta HTTP
        res.set("Content-Type", "image/webp");
        res.set("Cache-Control", "private, no-store");
        res.set("X-Content-Type-Options", "nosniff");

        // Devolver directamente la imagen al cliente
        return res.status(200).send(imagen);

    } catch (error) {

        console.error("Error al visualizar fotografía:", error);

        return res.status(500).json({
            mensaje: "Error al visualizar la fotografía"
        });
    }
};

// Establecer una fotografía como principal
const cambiarFotografiaPrincipal = async (req, res) => {

    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const id_foto = Number(req.params.id_foto);

        // Validar el identificador de la fotografía
        if (!Number.isSafeInteger(id_foto) || id_foto <= 0) {
            return res.status(400).json({
                mensaje: "ID de fotografía no válido"
            });
        }

        // Ejecutar el cambio dentro de una transacción
        const resultado = await sequelize.transaction(async (transaction) => {

            // Bloquear temporalmente el perfil
            const perfil = await perfilesQueries.bloquearPerfilUsuario(id_usuario, transaction);

            if (!perfil) {
                return {
                    status: 404,
                    mensaje: "Perfil no encontrado"
                };
            }

            // Buscar la fotografía
            const fotografia = await perfilesQueries.buscarFotografiaPorId(id_foto, transaction);

            if (!fotografia) {
                return {
                    status: 404,
                    mensaje: "Fotografía no encontrada"
                };
            }

            console.log("Usuario autenticado:", id_usuario);
            console.log("Perfil autenticado:", perfil.id_perfil);
            console.log("Fotografía solicitada:", fotografia.id_foto);
            console.log("Perfil propietario:", fotografia.id_perfil);

            // Comprobar la propiedad de la fotografía
            if (Number(fotografia.id_perfil) !== Number(perfil.id_perfil)) {
                return {
                    status: 403,
                    mensaje: "No puedes modificar fotografías de otro usuario"
                };
            }

            // Comprobar que la fotografía está aprobada
            if (fotografia.estado_moderacion !== "aprobada") {
                return {
                    status: 403,
                    mensaje: "Solo puedes seleccionar fotografías aprobadas"
                };
            }

            // Comprobar que la imagen está disponible
            if (!fotografia.public_id) {
                return {
                    status: 409,
                    mensaje: "La fotografía no está disponible en Cloudinary"
                };
            }

            // Evitar seleccionar nuevamente la fotografía principal
            if (fotografia.es_principal) {
                return {
                    status: 409,
                    mensaje: "Esta fotografía ya es la principal"
                };
            }

            // Desmarcar la fotografía principal anterior
            await perfilesQueries.desmarcarFotografiaPrincipal(perfil.id_perfil, transaction);

            // Establecer la nueva fotografía principal
            await perfilesQueries.establecerFotografiaPrincipal(fotografia, transaction);

            return {
                status: 200,
                mensaje: "Fotografía principal actualizada correctamente",
                fotografia: {
                    id_foto: fotografia.id_foto,
                    id_perfil: fotografia.id_perfil,
                    es_principal: true,
                    ruta: `/api/fotografias/${fotografia.id_foto}/imagen`
                }
            };
        });

        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {

        console.error("Error al cambiar fotografía principal:", error);

        return res.status(500).json({
            mensaje: "Error al cambiar la fotografía principal"
        });
    }
};

// Eliminar una fotografía del perfil
const eliminarFotografia = async (req, res) => {

    try {

        const id_usuario = Number(req.usuario.id_usuario);
        const id_foto = Number(req.params.id_foto);

        // Validar el identificador de la fotografía
        if (!Number.isSafeInteger(id_foto) || id_foto <= 0) {
            return res.status(400).json({
                mensaje: "ID de fotografía no válido"
            });
        }

        // Ejecutar la eliminación dentro de una transacción
        const resultado = await sequelize.transaction(async (transaction) => {

            // Bloquear temporalmente el perfil
            const perfil = await perfilesQueries.bloquearPerfilUsuario(id_usuario, transaction);

            if (!perfil) {
                return {
                    status: 404,
                    mensaje: "Perfil no encontrado"
                };
            }

            // Buscar y bloquear la fotografía
            const fotografia = await perfilesQueries.buscarFotografiaPorId(id_foto, transaction);

            if (!fotografia) {
                return {
                    status: 404,
                    mensaje: "Fotografía no encontrada"
                };
            }

            // Comprobar la propiedad de la fotografía
            if (Number(fotografia.id_perfil) !== Number(perfil.id_perfil)) {
                return {
                    status: 403,
                    mensaje: "No puedes eliminar fotografías de otro usuario"
                };
            }

            // Conservar el identificador de Cloudinary
            const public_id = fotografia.public_id;

            // Eliminar el registro de MySQL
            await perfilesQueries.eliminarFotografia(fotografia, transaction);

            // Garantizar una fotografía principal válida
            const principal = await garantizarFotografiaPrincipal(perfil.id_perfil, transaction);

            // Obtener el número de fotografías restantes
            const total = await perfilesQueries.contarFotografiasPerfil(perfil.id_perfil, transaction);

            return {
                status: 200,
                mensaje: "Fotografía eliminada correctamente",
                id_foto,
                id_foto_principal: principal?.id_foto ?? null,
                fotografias_restantes: total,
                public_id
            };
        });

        const { status, public_id, ...datos } = resultado;

        // Eliminar el recurso de Cloudinary tras confirmar MySQL
        if (status === 200 && public_id) {

            try {

                await eliminarFotografiaCloudinary(public_id);

            } catch (errorCloudinary) {

                console.error(
                    "Pendiente eliminar fotografía de Cloudinary:",
                    public_id,
                    errorCloudinary.message
                );

                return res.status(202).json({
                    ...datos,
                    mensaje: "Fotografía retirada del perfil. Eliminación en Cloudinary pendiente",
                    eliminacion_pendiente: true
                });
            }
        }

        return res.status(status).json(datos);

    } catch (error) {

        console.error("Error al eliminar fotografía:", error);

        return res.status(500).json({
            mensaje: "Error al eliminar la fotografía"
        });
    }
};

module.exports = {
    subirFotografia,
    obtenerFotografiasPerfil,
    visualizarFotografia,
    cambiarFotografiaPrincipal,
    eliminarFotografia
};