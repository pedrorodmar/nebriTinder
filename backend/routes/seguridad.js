
const express = require("express");
const router = express.Router();

const seguridadController = require("../controllers/seguridadController");

// Bloquear usuario
router.post(
    "/bloqueos",
    seguridadController.bloquearUsuario
);

// Desbloquear usuario
router.delete(
    "/bloqueos/:id_bloqueador/:id_bloqueado",
    seguridadController.desbloquearUsuario
);

// Denunciar usuario
router.post(
    "/denuncias",
    seguridadController.denunciarUsuario
);

module.exports = router;
