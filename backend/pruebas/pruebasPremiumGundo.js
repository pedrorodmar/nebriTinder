//realizamos estas pruebas antes de agregar nada a controllers para ver si tenemos bien las
//tablas, así nos aseguramos no tener errores en las tablas antes de empezar con el controller
//de planes, lo que nos agilizará el trabajo

//Al estar ejecutándolo desde dentro de pruebas, también puedes especificar
//la ubicación del .env
require("dotenv").config({
    path: require("path").join(__dirname, "../.env")
});

const premiumQueries = require("../queries/premiumGundo");
const { sequelize } = require("../models");

const realizarPruebas = async () => {

    try {

        await sequelize.authenticate();

        console.log("Conexión establecida");

        const usuarios = [15, 16];

        for (const id_usuario of usuarios) {

            const datosPlan =
                await premiumQueries.obtenerPlanUsuario(
                    id_usuario
                );

            const creditos =
                await premiumQueries.obtenerCreditosDisponibles(
                    id_usuario,
                    "CIEGAS_EXTRA"
                );

            const minimapa =
                await premiumQueries.tieneServicioActivo(
                    id_usuario,
                    "MAPA_24H"
                );

            const hotHour =
                await premiumQueries.tieneServicioActivo(
                    id_usuario,
                    "HOT_BOOST"
                );


            //tras realizar las queries anteriores y recopilar la info importante a la hora
            //de activar un plan nos pasamos un log de estos y comprobamos que datos estan bien y cuales no
            console.log({
                id_usuario,
                plan: datosPlan?.plan.nombre,
                origen_plan: datosPlan?.origen,
                likes_diarios: datosPlan?.plan.likes_diarios,
                ciegas_mensuales: datosPlan?.plan.sesiones_ciegas_mes,
                minimapa_incluido: datosPlan?.plan.minimapa_incluido,
                creditos_adicionales: creditos,
                minimapa_comprado: minimapa,
                hot_hour_activo: hotHour
            });
        }

    } catch (error) {

        console.error("Error en las pruebas:", error);
        process.exitCode = 1;

    } finally {

        await sequelize.close();
    }
};

realizarPruebas();