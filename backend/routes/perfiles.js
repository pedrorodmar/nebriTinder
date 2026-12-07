
const express = require("express");
const router = express.Router();

const perfilesController = require("../controllers/perfilesController");
const verificarToken = require("../middlewares/verificarToken");

// Proteger todas las rutas de perfiles
router.use(verificarToken);

// Endpoints
router.get("/", perfilesController.obtenerPerfiles);
router.get("/:id", perfilesController.obtenerPerfilPorId);
router.post("/", perfilesController.crearPerfil);
router.put("/:id", perfilesController.actualizarPerfil);
router.delete("/:id", perfilesController.eliminarPerfil);

module.exports = router;
