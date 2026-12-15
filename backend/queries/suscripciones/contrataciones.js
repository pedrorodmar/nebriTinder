const { sequelize, Usuario, Plan, Suscripcion, ActivacionServicio} = require("../../models");
const { Op } = require("sequelize");
const { randomUUID } = require("node:crypto");

const {
    buscarSuscripcionMapa,
    buscarActivacionMapa
} = require("../minimapa");


// Añadir un mes natural, ajustando el ultimo dia
const sumarMesUTC = (fecha) => {
    const anio = fecha.getUTCFullYear();
    const mes = fecha.getUTCMonth();

    const ultimoDia = new Date(
        Date.UTC(anio, mes + 2, 0)
    ).getUTCDate();

    return new Date(Date.UTC(
        anio,
        mes + 1,
        Math.min(fecha.getUTCDate(), ultimoDia),
        fecha.getUTCHours(),
        fecha.getUTCMinutes(),
        fecha.getUTCSeconds()
    ));
};

const crearSuscripcionDemo = async (id_usuario, id_plan) => {
    return sequelize.transaction(async (transaction) => {

        // Bloquear la cuenta durante la contratacion
        const usuario = await Usuario.findByPk(id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return {
                status: 401,
                mensaje: "La cuenta no esta activa"
            };
        }

        // Consultar precio y disponibilidad desde MySQL
        const plan = await Plan.findByPk(id_plan, {
            transaction
        });

        if (!plan || !plan.activo) {
            return {
                status: 404,
                mensaje: "Plan no disponible"
            };
        }

        if (Number(plan.precio_mensual) <= 0) {
            return {
                status: 400,
                mensaje: "El plan gratuito no requiere compra"
            };
        }

        const ahora = new Date();

        // Evitar dos contrataciones vigentes o pendientes
        const existente = await Suscripcion.findOne({
            where: {
                id_usuario,
                estado: {
                    [Op.in]: ["activa", "pendiente"]
                },
                fin: {
                    [Op.gt]: ahora
                }
            },
            transaction
        });

        if (existente) {
            return {
                status: 409,
                mensaje: "Ya tienes una suscripcion vigente o pendiente"
            };
        }

        // Simular una contratacion confirmada en desarrollo
        const suscripcion = await Suscripcion.create({
            id_usuario,
            id_plan: plan.id_plan,
            inicio: ahora,
            fin: sumarMesUTC(ahora),
            estado: "activa",
            renovacion_automatica: false,
            precio_contratado: plan.precio_mensual,
            referencia_proveedor: `SUB-DEMO-${randomUUID()}`
        }, {
            transaction
        });

        return {
            status: 201,
            mensaje: "Suscripcion demo contratada correctamente",
            suscripcion
        };
    });
};


const cancelarMiSuscripcionDemo = async (id_usuario) => {
    return sequelize.transaction(async (transaction) => {

        const usuario = await Usuario.findByPk(id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return {
                status: 403,
                mensaje: "La cuenta no esta disponible"
            };
        }

        const ahora = new Date();

        // Buscar la suscripcion activa del usuario
        const suscripcion = await Suscripcion.findOne({
            where: {
                id_usuario,
                estado: "activa",
                inicio: { [Op.lte]: ahora },
                fin: { [Op.gt]: ahora }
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
                mensaje: "No tienes una suscripcion activa"
            };
        }

        // No cancelar pagos gestionados por proveedores reales
        if (
            !String(suscripcion.referencia_proveedor || "")
                .startsWith("SUB-DEMO-")
        ) {
            return {
                status: 409,
                mensaje: "La suscripcion requiere gestion con su proveedor"
            };
        }

        // Cancelar la suscripcion
        await suscripcion.update({
            estado: "cancelada",
            renovacion_automatica: false
        }, { transaction });

        // Cancelar activaciones vinculadas a esta suscripcion
        await ActivacionServicio.update({
            estado: "cancelada"
        }, {
            where: {
                id_suscripcion: suscripcion.id_suscripcion,
                estado: "activa"
            },
            transaction
        });

        // Comprobar si conserva acceso independiente al mapa
        const accesoPorPlan = await buscarSuscripcionMapa(
            id_usuario,
            transaction
        );

        const accesoPorCompra = await buscarActivacionMapa(
            id_usuario,
            transaction
        );

        if (!accesoPorPlan && !accesoPorCompra) {
            await PresenciaMapa.destroy({
                where: { id_usuario },
                transaction
            });
        }

        return {
            status: 200,
            mensaje: "Suscripcion cancelada correctamente",
            id_suscripcion: suscripcion.id_suscripcion,
            estado: "cancelada"
        };
    });
};

const cambiarPlanDemo = async (id_usuario, id_plan) => {
    return sequelize.transaction(async (transaction) => {

        // Bloquear al usuario para evitar cambios simultaneos
        const usuario = await Usuario.findByPk(id_usuario, {
            transaction,
            lock: transaction.LOCK.UPDATE
        });

        if (!usuario || usuario.estado_cuenta !== "activo") {
            return {
                status: 403,
                mensaje: "La cuenta no esta disponible"
            };
        }

        // Comprobar el nuevo plan
        const planNuevo = await Plan.findByPk(id_plan, {
            transaction
        });

        if (!planNuevo || !planNuevo.activo) {
            return {
                status: 404,
                mensaje: "Plan no disponible"
            };
        }

        // El plan Gratis no requiere contratacion
        if (Number(planNuevo.precio_mensual) <= 0) {
            return {
                status: 400,
                mensaje: "El plan Gratis se gestiona mediante cancelacion"
            };
        }

        const ahora = new Date();

        // Buscar la suscripcion actual del usuario
        const actual = await Suscripcion.findOne({
            where: {
                id_usuario,
                estado: {
                    [Op.in]: ["activa", "pendiente"]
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

        // Solo permitimos cambiar suscripciones activas
        if (
            !actual ||
            actual.estado !== "activa" ||
            new Date(actual.inicio) > ahora
        ) {
            return {
                status: 409,
                mensaje: "No tienes una suscripcion activa para cambiar"
            };
        }

        // Impedir cambiar al mismo plan
        if (Number(actual.id_plan) === Number(id_plan)) {
            return {
                status: 409,
                mensaje: "Ya tienes contratado este plan"
            };
        }

        // No modificar suscripciones de proveedores reales
        if (
            !String(actual.referencia_proveedor || "")
                .startsWith("SUB-DEMO-")
        ) {
            return {
                status: 409,
                mensaje: "Esta suscripcion requiere gestion con su proveedor"
            };
        }

        // Cancelar la suscripcion anterior
        await actual.update({
            estado: "cancelada",
            renovacion_automatica: false
        }, { transaction });

        // Cancelar activaciones vinculadas a la suscripcion anterior
        await ActivacionServicio.update({
            estado: "cancelada"
        }, {
            where: {
                id_suscripcion: actual.id_suscripcion,
                estado: "activa"
            },
            transaction
        });

        // Crear la nueva suscripcion
        const nueva = await Suscripcion.create({
            id_usuario,
            id_plan: planNuevo.id_plan,
            inicio: ahora,
            fin: sumarMesUTC(ahora),
            estado: "activa",
            renovacion_automatica: false,
            precio_contratado: planNuevo.precio_mensual,
            referencia_proveedor: `SUB-DEMO-${randomUUID()}`
        }, {
            transaction
        });

        return {
            status: 200,
            mensaje: "Plan cambiado correctamente",
            suscripcion_anterior: actual.id_suscripcion,
            suscripcion_nueva: nueva
        };
    });
};


module.exports = {
    crearSuscripcionDemo,
    cambiarPlanDemo,
    cancelarMiSuscripcionDemo
};