const express = require("express");
const router = express.Router();

const preferenciasController = require("../controllers/preferenciasController");
const verificarToken = require("../middlewares/verificarToken");

router.use(verificarToken);

// Obtener preferencias
router.get("/", preferenciasController.obtenerPreferencias);

// Crear preferencias
router.post("/", preferenciasController.crearPreferencias);

// Actualizar preferencias
router.put("/", preferenciasController.actualizarPreferencias);

// Eliminar preferencias
router.delete("/", preferenciasController.eliminarPreferencias);

module.exports = router;