const {sequelize, Usuario, Bloqueo} = require ("../models")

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


// DENUNCIAR USUARIO
const denunciarUsuario = (req, res) => {

    const id_denunciante = Number(req.body.id_denunciante);
    const id_denunciado = Number(req.body.id_denunciado);
    const { motivo, descripcion } = req.body;

    if (!Number.isInteger(id_denunciante) ||
        !Number.isInteger(id_denunciado) ||
        id_denunciante <= 0 ||
        id_denunciado <= 0 ||
        typeof motivo !== "string" ||
        motivo.trim() === "" ||
        typeof descripcion !== "string" ||
        descripcion.trim() === "") {

        return res.status(400).json({
            mensaje: "Faltan datos válidos para la denuncia"
        });
    }

    if (id_denunciante === id_denunciado) {
        return res.status(400).json({
            mensaje: "No puedes denunciarte a ti mismo"
        });
    }

    const denunciante = usuarios.find(
        u => u.id_usuario === id_denunciante
    );

    const denunciado = usuarios.find(
        u => u.id_usuario === id_denunciado
    );

    if (!denunciante || !denunciado) {
        return res.status(404).json({
            mensaje: "Alguno de los usuarios no existe"
        });
    }

    const nuevaDenuncia = {
        id_denuncia: Math.max(
            0, ...denuncias.map(d => d.id_denuncia)
        ) + 1,
        id_denunciante,
        id_denunciado,
        motivo: motivo.trim(),
        descripcion: descripcion.trim(),
        estado: "pendiente",
        fecha_denuncia: new Date().toISOString()
    };

    denuncias.push(nuevaDenuncia);

    res.status(201).json({
        mensaje: "Denuncia registrada correctamente",
        id_denuncia: nuevaDenuncia.id_denuncia,
        estado: nuevaDenuncia.estado
    });
};

module.exports = {
    bloquearUsuario,
    desbloquearUsuario,
    denunciarUsuario
};
