const express = require("express");
const router = express.Router();

const interesesController = require("../controllers/interesesController");
const verificarToken = require("../middlewares/verificarToken");

router.use(verificarToken);

// Obtener el catálogo de intereses
router.get("/", interesesController.obtenerIntereses);

// Obtener los intereses de un perfil
router.get("/perfil/:id_perfil", interesesController.obtenerInteresesPerfil);

// Añadir un interés
router.post("/", interesesController.agregarInteres);

// Eliminar un interés
router.delete("/:id_interes", interesesController.eliminarInteres);

module.exports = router;