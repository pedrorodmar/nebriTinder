const {sequelize, Usuario, Bloqueo, Denuncia} = require ("../models")

const usuarios = require("../data/usuarios");
const denuncias = require("../data/denuncias");

// BLOQUEAR USUARIO
const bloquearUsuario = async (req, res) => {

    const id_bloqueador = req.usuario.id_usuario;
    const id_bloqueado = Number(req.body?.id_bloqueado);

    if (!Number.isSafeInteger(id_bloqueado) || id_bloqueado <= 0) {
        return res.status(400).json({
            mensaje: "ID del usuario a bloquear no valido"
        });
    }

    if (Number(id_bloqueador) === id_bloqueado) {
        return res.status(400).json({
            mensaje: "No puedes bloquearte a ti mismo"
        });
    }

    try {
        const resultado = await sequelize.transaction(
            async (transaction) => {

                // Bloquear la fila del usuario autenticado
                const bloqueador = await Usuario.findByPk(
                    id_bloqueador,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE
                    }
                );

                if (!bloqueador || bloqueador.estado_cuenta !== "activo") {
                    return {
                        status: 401,
                        mensaje: "Cuenta no disponible"
                    };
                }

                // Comprobar que el destinatario existe en MySQL
                const bloqueado = await Usuario.findByPk(
                    id_bloqueado,
                    { transaction }
                );

                if (!bloqueado) {
                    return {
                        status: 404,
                        mensaje: "El usuario no existe"
                    };
                }

                // Comprobar si ya existe el bloqueo
                const existente = await Bloqueo.findOne({
                    where: {
                        id_bloqueador,
                        id_bloqueado
                    },
                    transaction
                });

                if (existente) {
                    return {
                        status: 409,
                        mensaje: "Este usuario ya esta bloqueado"
                    };
                }

                // Guardar el bloqueo en MySQL
                const bloqueo = await Bloqueo.create({
                    id_bloqueador,
                    id_bloqueado,
                    fecha_bloqueo: new Date()
                }, {
                    transaction
                });

                return {
                    status: 201,
                    mensaje: "Usuario bloqueado correctamente",
                    bloqueo
                };
            }
        );

        const { status, ...datos } = resultado;

        res.set("Cache-Control", "no-store");
        return res.status(status).json(datos);

    } catch (error) {
        console.error("Error al bloquear usuario:", error);

        return res.status(500).json({
            mensaje: "Error al bloquear usuario"
        });
    }
};


const desbloquearUsuario = async (req, res) => {

    const id_bloqueador = req.usuario.id_usuario;
    const id_bloqueado = Number(req.params.id_bloqueado);

    if (!Number.isSafeInteger(id_bloqueado) || id_bloqueado <= 0) {
        return res.status(400).json({
            mensaje: "ID de usuario no valido"
        });
    }

    try {
        const resultado = await sequelize.transaction(
            async (transaction) => {

                const bloqueador = await Usuario.findByPk(
                    id_bloqueador,
                    {
                        transaction,
                        lock: transaction.LOCK.UPDATE
                    }
                );

                if (!bloqueador || bloqueador.estado_cuenta !== "activo") {
                    return {
                        status: 401,
                        mensaje: "Cuenta no disponible"
                    };
                }

                const filasEliminadas = await Bloqueo.destroy({
                    where: {
                        id_bloqueador,
                        id_bloqueado
                    },
                    transaction
                });

                if (filasEliminadas === 0) {
                    return {
                        status: 404,
                        mensaje: "No existe ese bloqueo"
                    };
                }

                return {
                    status: 200,
                    mensaje: "Usuario desbloqueado correctamente"
                };
            }
        );

        const { status, ...datos } = resultado;

        res.set("Cache-Control", "no-store");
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


module.exports = {
    bloquearUsuario,
    desbloquearUsuario,
    denunciarUsuario
};
