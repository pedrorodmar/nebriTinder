const express = require("express");
const router = express.Router();

const seguridadController = require("../controllers/seguridadController");
const verificarToken = require("../middlewares/verificarToken");

// Bloquear usuario
router.post("/bloqueos", verificarToken, seguridadController.bloquearUsuario);

// Desbloquear usuario
router.delete("/bloqueos/:id_bloqueador/:id_bloqueado", verificarToken, seguridadController.desbloquearUsuario);

// Denunciar usuario
router.post("/denuncias", verificarToken, seguridadController.denunciarUsuario);

// Obtener mis usuarios bloqueados
router.get("/bloqueos", verificarToken, seguridadController.obtenerMisBloqueos);

module.exports = router;
