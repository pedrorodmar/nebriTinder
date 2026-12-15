
const express = require("express");
const router = express.Router();

const verificarToken= require("../middlewares/verificarToken");

const seguridadController = require("../controllers/seguridadController");

// Bloquear usuario
router.post("/bloqueos",verificarToken, seguridadController.bloquearUsuario);

// Desbloquear usuario
router.delete("/bloqueos/:id_bloqueado", verificarToken,seguridadController.desbloquearUsuario);

// Denunciar usuario
router.post("/denuncias", verificarToken, seguridadController.denunciarUsuario);

module.exports = router;
