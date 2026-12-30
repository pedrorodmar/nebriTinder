const { sequelize } = require("../models");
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


// Denunciar a un usuario
const denunciarUsuario = async (req, res) => {

    try {

        // Obtener la identidad del usuario autenticado
        const id_denunciante = Number(req.usuario.id_usuario);

        // Obtener los datos recibidos
        const id_denunciado = req.body?.id_denunciado;

        const motivo = typeof req.body?.motivo === "string"
            ? req.body.motivo.trim()
            : "";

        const descripcion = typeof req.body?.descripcion === "string"
            ? req.body.descripcion.trim()
            : "";

        // Evitar almacenar información sensible en caché
        res.set("Cache-Control", "no-store");

        // Validar el identificador del usuario denunciado
        if (
            !Number.isSafeInteger(id_denunciado) ||
            id_denunciado <= 0 ||
            id_denunciado > 4294967295
        ) {
            return res.status(400).json({
                mensaje: "ID de usuario denunciado no válido"
            });
        }

        // Impedir que un usuario se denuncie a sí mismo
        if (id_denunciante === id_denunciado) {
            return res.status(400).json({
                mensaje: "No puedes denunciarte a ti mismo"
            });
        }

        // Impedir la suplantación del denunciante
        if (
            req.body?.id_denunciante !== undefined &&
            req.body.id_denunciante !== id_denunciante
        ) {
            return res.status(403).json({
                mensaje: "No puedes denunciar en nombre de otro usuario"
            });
        }

        // Validar el motivo de la denuncia
        if (!motivo || [...motivo].length > 100) {
            return res.status(400).json({
                mensaje: "El motivo debe tener entre 1 y 100 caracteres"
            });
        }

        // Comprobar que la descripción sea obligatoria
        if (!descripcion) {
            return res.status(400).json({
                mensaje: "La descripción es obligatoria"
            });
        }

        // Comprobar la capacidad del campo TEXT de MySQL
        if (Buffer.byteLength(descripcion, "utf8") > 65535) {
            return res.status(400).json({
                mensaje: "La descripción es demasiado larga"
            });
        }

        // Ejecutar la denuncia dentro de una transacción
        const resultado = await socialQueries.ejecutarTransaccion(
            async (transaction) => {

                // Bloquear temporalmente las filas de ambos usuarios
                const usuarios =
                    await socialQueries.bloquearUsuariosLike(
                        id_denunciante,
                        id_denunciado,
                        transaction
                    );

                // Obtener los usuarios implicados
                const denunciante = usuarios.find(
                    usuario =>
                        Number(usuario.id_usuario) === id_denunciante
                );

                const denunciado = usuarios.find(
                    usuario =>
                        Number(usuario.id_usuario) === id_denunciado
                );

                // Comprobar que el denunciante está activo
                if (
                    !denunciante ||
                    denunciante.estado_cuenta !== "activo"
                ) {
                    return {
                        status: 403,
                        mensaje: "Tu cuenta no está disponible"
                    };
                }

                // Comprobar que el usuario denunciado existe
                if (!denunciado) {
                    return {
                        status: 404,
                        mensaje: "El usuario denunciado no existe"
                    };
                }

                // Comprobar si existe una denuncia activa
                const denunciaExistente =
                    await socialQueries.buscarDenunciaActiva(
                        id_denunciante,
                        id_denunciado,
                        motivo,
                        transaction
                    );

                // Impedir denuncias duplicadas pendientes o en revisión
                if (denunciaExistente) {
                    return {
                        status: 409,
                        mensaje: "Ya tienes una denuncia activa por este motivo"
                    };
                }

                // Registrar la denuncia en MySQL
                const denuncia =
                    await socialQueries.crearDenuncia(
                        {
                            id_denunciante,
                            id_denunciado,
                            motivo,
                            descripcion,
                            fecha_denuncia: new Date(),
                            estado: "pendiente",
                            id_administrador: null
                        },
                        transaction
                    );

                // Devolver únicamente los campos permitidos
                return {
                    status: 201,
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
                };
            }
        );

        // Devolver el resultado al cliente
        const { status, ...datos } = resultado;

        return res.status(status).json(datos);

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
