
const express = require("express");
const router = express.Router();

const mensajesController = require("../controllers/mensajesController");
const verificarToken = require("../middlewares/verificarToken");

// Proteger todas las rutas de mensajes
router.use(verificarToken);

// Enviar mensaje
router.post("/", mensajesController.enviarMensaje);

// Consultar mensajes de una conversación
router.get("/:id_match", mensajesController.obtenerMensajes);

// Marcar mensaje como leído
router.put("/:id_mensaje/leer", mensajesController.marcarComoLeido);

module.exports = router;
