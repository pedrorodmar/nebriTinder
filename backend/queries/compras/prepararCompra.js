
const { randomUUID } = require("node:crypto");

const {
    sequelize,
    Usuario,
    Servicio,
    CompraServicio
} = require("../../models");

const {
    tieneServicioActivo
} = require("../premiumGundo");


const prepararCompraServicio = async (
    id_usuario,
    id_servicio
) => {

    return sequelize.transaction(async (transaction) => {

        const usuario = await Usuario.findByPk(id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return {
                status: 403,
                mensaje: "Cuenta no disponible"
            };
        }

        const servicio = await Servicio.findByPk(id_servicio, {
            transaction
        });

        if (!servicio || !servicio.activo) {
            return {
                status: 404,
                mensaje: "Servicio no disponible"
            };
        }

        const pendiente = await CompraServicio.findOne({
            where: {
                id_usuario,
                id_servicio,
                estado: "pendiente"
            },
            transaction
        });

        if (pendiente) {
            return {
                status: 409,
                mensaje: "Ya tienes una compra pendiente de este servicio",
                id_compra: pendiente.id_compra
            };
        }

        const serviciosTemporales = [
            "HOT_BOOST",
            "MAPA_24H"
        ];

        if (serviciosTemporales.includes(servicio.codigo)) {

            const activo = await tieneServicioActivo(
                id_usuario,
                servicio.codigo,
                transaction
            );

            if (activo) {
                return {
                    status: 409,
                    mensaje: "Ya tienes este servicio temporal activo"
                };
            }
        }

        const compra = await CompraServicio.create({
            id_usuario,
            id_servicio,
            importe_pagado: servicio.precio,
            estado: "pendiente",
            proveedor_pago: "demo",
            referencia_pago: `COMP-DEMO-${randomUUID()}`,
            fecha_compra: new Date(),
            fecha_confirmacion: null
        }, {
            transaction
        });

        return {
            status: 201,
            mensaje: "Compra pendiente registrada",
            id_compra: compra.id_compra,
            servicio: servicio.nombre,
            importe: compra.importe_pagado,
            estado: compra.estado,
            referencia_pago: compra.referencia_pago
        };
    });
};


module.exports = {
    prepararCompraServicio
};
