
const express = require("express");
const router = express.Router();

const mensajesController = require("../controllers/mensajesController");

// Enviar mensaje
router.post("/", mensajesController.enviarMensaje);

// Obtener mensajes de una conversación
router.get("/:id_match", mensajesController.obtenerMensajes);

module.exports = router;
