const express = require("express");
const router = express.Router();

const minimapaController = require("../controllers/minimapaController");
const verificarToken = require("../middlewares/verificarToken");

router.use(verificarToken);

// Evitar almacenar respuestas del minimapa en caché
router.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
});

// Comprobar el acceso al minimapa
router.get("/acceso", minimapaController.comprobarAccesoMapa);

// Obtener las zonas disponibles
router.get("/zonas", minimapaController.obtenerZonas);

// Obtener la configuración personal
router.get("/configuracion", minimapaController.obtenerConfiguracion);

// Actualizar el consentimiento y la visibilidad
router.put("/configuracion", minimapaController.actualizarConfiguracion);

// Registrar o renovar la presencia
router.put("/presencia", minimapaController.registrarPresencia);

// Eliminar la presencia del usuario
router.delete("/presencia", minimapaController.salirMapa);

// Obtener usuarios disponibles en la misma zona
router.get("/usuarios", minimapaController.obtenerUsuariosMapa);

module.exports = router;