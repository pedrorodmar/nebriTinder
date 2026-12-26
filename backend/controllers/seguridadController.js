const { sequelize, Usuario, Denuncia } = require("../models");
const socialQueries = require("../queries/social");


// Bloquear a un usuario
const bloquearUsuario = async (req, res) => {

    try {

        // Obtener la identidad del usuario autenticado
        const id_bloqueador = Number(req.usuario.id_usuario);
        const id_bloqueado = Number(req.body?.id_bloqueado);

        // Validar el identificador recibido
        if (!Number.isSafeInteger(id_bloqueado) || id_bloqueado <= 0) {
            return res.status(400).json({
                mensaje: "ID de usuario no válido"
            });
        }

        // Impedir que un usuario se bloquee a sí mismo
        if (id_bloqueador === id_bloqueado) {
            return res.status(400).json({
                mensaje: "No puedes bloquearte a ti mismo"
            });
        }

        // Impedir la suplantación del usuario bloqueador
        if (req.body.id_bloqueador !== undefined && Number(req.body.id_bloqueador) !== id_bloqueador) {
            return res.status(403).json({
                mensaje: "No puedes bloquear en nombre de otro usuario"
            });
        }

        // Ejecutar la operación dentro de una transacción
        const resultado = await sequelize.transaction(async (transaction) => {

            // Comprobar y bloquear temporalmente las filas de ambos usuarios
            const cuentas =
                await socialQueries.bloquearUsuariosLike(
                    id_bloqueador,
                    id_bloqueado,
                    transaction
                );

            if (cuentas.length !== 2) {
                return {
                    status: 404,
                    mensaje: "Alguno de los usuarios no existe"
                };
            }

            // Comprobar si el usuario ya ha realizado este bloqueo
            const bloqueoExistente =
                await socialQueries.buscarBloqueoDirecto(
                    id_bloqueador,
                    id_bloqueado,
                    transaction
                );

            if (bloqueoExistente) {

                // Saneamos las relaciones de bloqueos anteriores
                await socialQueries.cortarRelacionPorBloqueo(
                    id_bloqueador,
                    id_bloqueado,
                    transaction
                );

                return {
                    status: 409,
                    mensaje: "Este usuario ya está bloqueado"
                };
            }

            // Registrar el bloqueo en MySQL
            const bloqueo =
                await socialQueries.crearBloqueo(
                    {
                        id_bloqueador,
                        id_bloqueado,
                        fecha_bloqueo: new Date()
                    },
                    transaction
                );

            // Cortar todas las relaciones entre ambos usuarios
            await socialQueries.cortarRelacionPorBloqueo(
                id_bloqueador,
                id_bloqueado,
                transaction
            );

            return {
                status: 201,
                mensaje: "Usuario bloqueado correctamente",
                bloqueo
            };
        });

        // Devolver el resultado al cliente
        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {

        console.error("Error al bloquear usuario:", error);

        return res.status(500).json({
            mensaje: "Error al bloquear usuario"
        });
    }
};

// Desbloquear a un usuario
const desbloquearUsuario = async (req, res) => {

    try {

        // Obtener el usuario autenticado y los parámetros
        const id_bloqueador = Number(req.usuario.id_usuario);
        const idRuta = Number(req.params.id_bloqueador);
        const id_bloqueado = Number(req.params.id_bloqueado);

        // Validar los identificadores
        if (!Number.isSafeInteger(idRuta) || !Number.isSafeInteger(id_bloqueado) || idRuta <= 0 || id_bloqueado <= 0 || idRuta === id_bloqueado) {
            return res.status(400).json({
                mensaje: "IDs no válidos"
            });
        }

        // Comprobar que el bloqueo pertenece al usuario autenticado
        if (idRuta !== id_bloqueador) {
            return res.status(403).json({
                mensaje: "No puedes eliminar un bloqueo ajeno"
            });
        }

        // Ejecutar el desbloqueo dentro de una transacción
        const resultado = await sequelize.transaction(async (transaction) => {

            // Coordinar la operación con las interacciones sociales
            await socialQueries.bloquearUsuariosLike(
                id_bloqueador,
                id_bloqueado,
                transaction
            );

            // Eliminar exclusivamente el bloqueo del usuario autenticado
            const eliminados =
                await socialQueries.eliminarBloqueo(
                    id_bloqueador,
                    id_bloqueado,
                    transaction
                );

            if (eliminados === 0) {
                return {
                    status: 404,
                    mensaje: "No existe ese bloqueo"
                };
            }

            // Evitar recuperar relaciones anteriores al desbloquear
            await socialQueries.cortarRelacionPorBloqueo(
                id_bloqueador,
                id_bloqueado,
                transaction
            );

            return {
                status: 200,
                mensaje: "Usuario desbloqueado correctamente"
            };
        });

        // Devolver el resultado al cliente
        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

    } catch (error) {

        console.error("Error al desbloquear usuario:", error);

        return res.status(500).json({
            mensaje: "Error al desbloquear usuario"
        });
    }
};


const denunciarUsuario = async (req, res) => {


    const id_denunciante = req.usuario.id_usuario;

    const id_denunciado = Number(req.body?.id_denunciado);

    const motivo = typeof req.body?.motivo === "string"
        ? req.body.motivo.trim()
        : "";

    const descripcion = typeof req.body?.descripcion === "string"
        ? req.body.descripcion.trim()
        : "";

    // Validar el usuario denunciado
    if (
        !Number.isSafeInteger(id_denunciado) ||
        id_denunciado <= 0
    ) {
        return res.status(400).json({
            mensaje: "ID de usuario denunciado no valido"
        });
    }

    if (Number(id_denunciante) === id_denunciado) {
        return res.status(400).json({
            mensaje: "No puedes denunciarte a ti mismo"
        });
    }

    // Validar motivo
    if (!motivo || motivo.length > 100) {
        return res.status(400).json({
            mensaje: "El motivo debe tener entre 1 y 100 caracteres"
        });
    }

    // Validar descripcion
    if (!descripcion) {
        return res.status(400).json({
            mensaje: "La descripcion es obligatoria"
        });
    }

    try {

        // Comprobar que el usuario denunciado existe
        const usuarioDenunciado = await Usuario.findByPk(
            id_denunciado
        );

        if (!usuarioDenunciado) {
            return res.status(404).json({
                mensaje: "El usuario denunciado no existe"
            });
        }

        // Guardar la denuncia en MySQL
        const denuncia = await Denuncia.create({
            id_denunciante,
            id_denunciado,
            motivo,
            descripcion,
            fecha_denuncia: new Date(),
            estado: "pendiente",
            id_administrador: null
        });

        res.set("Cache-Control", "no-store");

        return res.status(201).json({
            mensaje: "Denuncia registrada correctamente",
            denuncia: {
                id_denuncia: denuncia.id_denuncia,
                id_denunciante: denuncia.id_denunciante,
                id_denunciado: denuncia.id_denunciado,
                motivo: denuncia.motivo,
                descripcion: denuncia.descripcion,
                fecha_denuncia: denuncia.fecha_denuncia,
                estado: denuncia.estado
            }
        });

    } catch (error) {
        console.error("Error al registrar denuncia:", error);

        return res.status(500).json({
            mensaje: "Error al registrar la denuncia"
        });
    }
};

// Obtener mis usuarios bloqueados
const obtenerMisBloqueos = async (req, res) => {

    try {

        // Obtener la identidad mediante JWT
        const id_usuario = Number(req.usuario.id_usuario);

        // Consultar los bloqueos realizados por este usuario
        const bloqueos =
            await socialQueries.obtenerBloqueosPropios(id_usuario);

        // Evitar almacenar información sensible en caché
        res.set("Cache-Control", "no-store");

        return res.status(200).json(bloqueos);

    } catch (error) {

        console.error("Error al obtener bloqueos:", error);

        return res.status(500).json({
            mensaje: "Error al obtener los usuarios bloqueados"
        });
    }
};


module.exports = {
    bloquearUsuario,
    desbloquearUsuario,
    denunciarUsuario,
    obtenerMisBloqueos
};
