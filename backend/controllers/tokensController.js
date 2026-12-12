const { TokenPromocional, Usuario, Evento}= require("../models");

const{generarCodigoPromocional, hashCodigoPromocional, canjeTokens}= require("../utils/codigosPromocionales")

const sequelize = require("../config/database");

//Creamos un token promomocional
const crearToken = async (req, res) => {
    try {
        // Comprobar permisos
        if (req.usuario?.rol !== "administrador") {
            return res.status(403).json({
                mensaje: "No tienes permisos para crear tokens"
            });
        }

        const {
            id_usuario,
            id_evento,
            fecha_expiracion
        } = req.body;

        const idUsuario = Number(id_usuario);
        const idEvento = Number(id_evento);

        // Validar identificadores
        if (
            !Number.isSafeInteger(idUsuario) || idUsuario <= 0 ||
            !Number.isSafeInteger(idEvento) || idEvento <= 0
        ) {
            return res.status(400).json({
                mensaje: "Los identificadores no son validos"
            });
        }

        // Validar fecha de expiracion
        const fechaExpiracion = new Date(fecha_expiracion);

        if (
            typeof fecha_expiracion !== "string" ||
            Number.isNaN(fechaExpiracion.getTime()) ||
            fechaExpiracion <= new Date()
        ) {
            return res.status(400).json({
                mensaje: "La fecha de expiracion no es valida"
            });
        }

        // Comprobar que existe el usuario destinatario
        const usuario = await Usuario.findByPk(idUsuario);

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return res.status(404).json({
                mensaje: "Usuario destinatario no encontrado o inactivo"
            });
        }

        // Comprobar que existe el evento
        const evento = await Evento.findByPk(idEvento);

        if (!evento) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        // Generar codigo y hash
        const codigo = generarCodigoPromocional();
        const codigoHash = hashCodigoPromocional(codigo);

        // Guardar el token
        const token = await TokenPromocional.create({
            id_usuario: idUsuario,
            id_evento: idEvento,
            codigo_hash: codigoHash,
            fecha_emision: new Date(),
            fecha_expiracion: fechaExpiracion,
            estado: "emitido"
        });

        // Mostrar el codigo original solo al crearlo
        return res.status(201).json({
            mensaje: "Token promocional creado correctamente",
            id_token: token.id_token,
            id_usuario: token.id_usuario,
            id_evento: token.id_evento,
            codigo: codigo,
            fecha_expiracion: token.fecha_expiracion,
            estado: token.estado
        });

    } catch (error) {
        console.error("Error al crear el token:", error);

        return res.status(500).json({
            mensaje: "Error al crear el token promocional"
        });
    }
};


const canjearToken = async (req, res) => {
    try {
        const { codigo } = req.body;

        // Validamos el formato del codigo
        if (
            typeof codigo !== "string" ||
            !/^[A-F0-9]{32}$/i.test(codigo.trim())
        ) {
            return res.status(400).json({
                mensaje: "Codigo promocional no valido"
            });
        }

        // Calculamos el hash del codigo recibido
        const codigoHash = hashCodigoPromocional(codigo);

        
        const resultado = await sequelize.transaction(async (transaccion) => {

            
            const token = await TokenPromocional.findOne({
                where: { codigo_hash: codigoHash },
                transaction: transaccion,
                lock: transaccion.LOCK.UPDATE
            });

            if (!token) {
                return {
                    status: 404,
                    mensaje: "Token no encontrado"
                };
            }

            
            if (Number(token.id_usuario) !== Number(req.usuario.id_usuario)) {
                return {
                    status: 403,
                    mensaje: "Este token no te pertenece"
                };
            }

            
            const canjeExistente = await CanjeToken.findOne({
                where: { id_token: token.id_token },
                transaction: transaccion
            });

            if (token.estado === "canjeado" || canjeExistente) {
                return {
                    status: 409,
                    mensaje: "Este token ya ha sido canjeado"
                };
            }

            
            if (
                token.estado === "caducado" ||
                new Date(token.fecha_expiracion) <= new Date()
            ) {
                return {
                    status: 410,
                    mensaje: "El token ha caducado"
                };
            }

            
            if (token.estado !== "emitido") {
                return {
                    status: 409,
                    mensaje: "Este token no esta disponible"
                };
            }

            
            const canje = await CanjeToken.create({
                id_token: token.id_token,
                id_operador: null,
                fecha_canje: new Date(),
                punto_canje: "Canje online"
            }, {
                transaction: transaccion
            });

            
            await token.update({
                estado: "canjeado"
            }, {
                transaction: transaccion
            });

            return {
                status: 201,
                datos: {
                    mensaje: "Token canjeado correctamente",
                    id_canje: canje.id_canje,
                    id_token: token.id_token,
                    fecha_canje: canje.fecha_canje
                }
            };
        });

        return res.status(resultado.status).json(
            resultado.datos || { mensaje: resultado.mensaje }
        );

    } catch (error) {
        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({
                mensaje: "Este token ya ha sido canjeado"
            });
        }

        console.error("Error al canjear el token:", error);

        return res.status(500).json({
            mensaje: "Error al canjear el token"
        });
    }
};


module.exports = {
    crearToken,
    canjearToken
};