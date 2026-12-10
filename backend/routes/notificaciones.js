const express = require ("express")
const router= express.Router()

const notificacionesController= require("../controllers/notificacionesController")
const verificarToken= require("../middlewares/verificarToken")

// Obtener las notificaciones del usuario autenticado
router.get(
    "/",
    verificarToken,
    notificacionesController.obtenerNotificaciones

);

//Marcar una notificacion propia como leida
router.patch(
    "/:id/leida",
    verificarToken,
    notificacionesController.marcarNotificacionLeida
);

module.exports= router;