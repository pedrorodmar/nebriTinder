
const { randomUUID } = require("node:crypto");
const { Op } = require("sequelize");

const {
    sequelize,
    Usuario,
    Plan,
    Suscripcion,
    PagoSuscripcion
} = require("../../models");



const prepararPagoRenovacion = async (id_usuario) => {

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

        const ahora = new Date();

        const suscripcion = await Suscripcion.findOne({
            where: {
                id_usuario,
                estado: "activa",
                inicio: {
                    [Op.lte]: ahora
                },
                fin: {
                    [Op.gt]: ahora
                }
            },
            order: [
                ["inicio", "DESC"],
                ["id_suscripcion", "DESC"]
            ],
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!suscripcion) {
            return {
                status: 409,
                mensaje: "No tienes una suscripcion activa para renovar"
            };
        }

        const referencia = String(
            suscripcion.referencia_proveedor || ""
        );

        if (!referencia.startsWith("SUB-DEMO-")) {
            return {
                status: 409,
                mensaje: "Esta suscripcion requiere gestion con su proveedor"
            };
        }

        const plan = await Plan.findByPk(suscripcion.id_plan, {
            transaction
        });

        if (
            !plan ||
            !plan.activo ||
            Number(plan.precio_mensual) <= 0
        ) {
            return {
                status: 409,
                mensaje: "Este plan no admite renovaciones"
            };
        }

        const importe = Number(suscripcion.precio_contratado);

        if (!Number.isFinite(importe) || importe <= 0) {
            return {
                status: 409,
                mensaje: "El importe de la suscripcion no es valido"
            };
        }

        const pagoExistente = await PagoSuscripcion.findOne({
            where: {
                id_usuario,
                id_suscripcion: suscripcion.id_suscripcion,
                fin_anterior: suscripcion.fin,
                estado: {
                    [Op.in]: ["pendiente", "confirmado"]
                }
            },
            transaction
        });

        if (pagoExistente) {
            return {
                status: 409,
                mensaje: "Ya tienes un pago pendiente o confirmado para este periodo",
                id_pago: pagoExistente.id_pago
            };
        }

        const pago = await PagoSuscripcion.create({
            id_usuario,
            id_suscripcion: suscripcion.id_suscripcion,
            importe: suscripcion.precio_contratado,
            fin_anterior: suscripcion.fin,
            estado: "pendiente",
            proveedor_pago: "demo",
            referencia_pago: `REN-DEMO-${randomUUID()}`,
            fecha_creacion: ahora,
            fecha_confirmacion: null,
            fecha_aplicacion: null
        }, {
            transaction
        });

        return {
            status: 201,
            mensaje: "Pago pendiente registrado correctamente",
            id_pago: pago.id_pago,
            id_suscripcion: pago.id_suscripcion,
            importe: pago.importe,
            estado: pago.estado,
            referencia_pago: pago.referencia_pago,
            fin_anterior: pago.fin_anterior
        };
    });
};


const simularResultadoPago = async (
    id_usuario,
    id_pago,
    nuevoEstado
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

        const pago = await PagoSuscripcion.findOne({
            where: { id_pago, id_usuario },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!pago) {
            return {
                status: 404,
                mensaje: "Pago no encontrado"
            };
        }

        if (
            pago.proveedor_pago !== "demo" ||
            !String(pago.referencia_pago).startsWith("REN-DEMO-")
        ) {
            return {
                status: 409,
                mensaje: "Este pago no pertenece al simulador"
            };
        }

        if (pago.estado !== "pendiente") {
            return {
                status: 409,
                mensaje: "Este pago ya ha sido procesado"
            };
        }

        if (nuevoEstado === "confirmado") {
            const suscripcion = await Suscripcion.findOne({
                where: {
                    id_suscripcion: pago.id_suscripcion,
                    id_usuario,
                    estado: "activa"
                },
                transaction,
                lock: transaction.LOCK.UPDATE
            });

            if (
                !suscripcion ||
                new Date(suscripcion.fin).getTime() !==
                new Date(pago.fin_anterior).getTime() ||
                new Date(suscripcion.fin) <= new Date()
            ) {
                return {
                    status: 409,
                    mensaje: "La suscripcion ya no admite este pago"
                };
            }
        }

        await pago.update({
            estado: nuevoEstado,
            fecha_confirmacion: new Date()
        }, { transaction });

        return {
            status: 200,
            mensaje: nuevoEstado === "confirmado"
                ? "Pago demo confirmado"
                : "Pago demo rechazado",
            id_pago: pago.id_pago,
            estado: pago.estado
        };
    });
};

const sumarMesRenovacion = (fecha) => {
    const resultado = new Date(fecha);
    const diaOriginal = resultado.getUTCDate();

    resultado.setUTCDate(1);
    resultado.setUTCMonth(resultado.getUTCMonth() + 1);

    const ultimoDia = new Date(Date.UTC(
        resultado.getUTCFullYear(),
        resultado.getUTCMonth() + 1,
        0
    )).getUTCDate();

    resultado.setUTCDate(Math.min(diaOriginal, ultimoDia));

    return resultado;
};

const aplicarPagoRenovacion = async (id_usuario, id_pago) => {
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

        const pago = await PagoSuscripcion.findOne({
            where: { id_pago, id_usuario },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!pago) {
            return {
                status: 404,
                mensaje: "Pago no encontrado"
            };
        }

        if (pago.estado !== "confirmado") {
            return {
                status: 409,
                mensaje: "El pago no esta confirmado o ya fue aplicado"
            };
        }

        if (
            pago.proveedor_pago !== "demo" ||
            !String(pago.referencia_pago).startsWith("REN-DEMO-")
        ) {
            return {
                status: 409,
                mensaje: "Pago no valido para esta operacion"
            };
        }

        const suscripcion = await Suscripcion.findOne({
            where: {
                id_suscripcion: pago.id_suscripcion,
                id_usuario,
                estado: "activa"
            },
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!suscripcion) {
            return {
                status: 409,
                mensaje: "La suscripcion no esta activa"
            };
        }

        if (
            !String(suscripcion.referencia_proveedor || "")
                .startsWith("SUB-DEMO-")
        ) {
            return {
                status: 409,
                mensaje: "Suscripcion no gestionada por el simulador"
            };
        }

        const ahora = new Date();
        const finAnterior = new Date(suscripcion.fin);

        if (
            new Date(suscripcion.inicio) > ahora ||
            finAnterior <= ahora
        ) {
            return {
                status: 409,
                mensaje: "La suscripcion no esta vigente"
            };
        }

        if (
            finAnterior.getTime() !==
            new Date(pago.fin_anterior).getTime()
        ) {
            return {
                status: 409,
                mensaje: "Este pago corresponde a otro periodo"
            };
        }

        if (
            Number(pago.importe) <= 0 ||
            Number(pago.importe) !==
            Number(suscripcion.precio_contratado)
        ) {
            return {
                status: 409,
                mensaje: "El importe del pago no coincide"
            };
        }

        const finNuevo = sumarMesRenovacion(finAnterior);

        await suscripcion.update({
            fin: finNuevo
        }, { transaction });

        await pago.update({
            estado: "aplicado",
            fecha_aplicacion: ahora
        }, { transaction });

        return {
            status: 200,
            mensaje: "Suscripcion renovada correctamente",
            id_pago: pago.id_pago,
            id_suscripcion: suscripcion.id_suscripcion,
            estado_pago: "aplicado",
            fin_anterior: finAnterior,
            fin_nuevo: finNuevo
        };
    });
};





module.exports = {
    prepararPagoRenovacion,
    sumarMesRenovacion,
    aplicarPagoRenovacion,
    simularResultadoPago
};