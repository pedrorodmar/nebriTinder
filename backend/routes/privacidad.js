const express = require("express");
const router = express.Router();

const privacidadController = require("../controllers/privacidadController");
const verificarToken = require("../middlewares/verificarToken");

router.use(verificarToken);

// Obtener mi configuración de privacidad
router.get("/", privacidadController.obtenerPrivacidad);

// Actualizar mi configuración de privacidad
router.put("/", privacidadController.actualizarPrivacidad);

module.exports = router;