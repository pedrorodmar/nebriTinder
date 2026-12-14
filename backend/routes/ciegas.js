const express = require("express");
const router = express.Router();

const ciegasController = require("../controllers/ciegasController");
const verificarToken = require("../middlewares/verificarToken");

router.use(verificarToken);

// Obtener las preguntas disponibles
router.get("/preguntas", ciegasController.obtenerPreguntas);

// Obtener la sesión activa del usuario
router.get("/sesion/activa", ciegasController.obtenerSesionActiva);

// Crear una sesión a ciegas
router.post("/sesiones", ciegasController.crearSesion);

// Abandonar la cola de espera
router.delete("/espera", ciegasController.cancelarEspera);

// Registrar una respuesta
router.post("/sesiones/:id_sesion/respuestas", ciegasController.registrarRespuesta);

// Consultar las respuestas de una sesión
router.get("/sesiones/:id_sesion/respuestas", ciegasController.obtenerRespuestas);

// Aceptar revelar la identidad del participante
router.put("/sesiones/:id_sesion/revelar", ciegasController.revelarIdentidad);

// Consultar el estado de una sesión a ciegas
router.get("/sesiones/:id_sesion/estado", ciegasController.obtenerEstadoSesion);

// Cancelar una sesión a ciegas
router.put("/sesiones/:id_sesion/cancelar", ciegasController.cancelarSesion);

// Consultar las sesiones a ciegas disponibles
router.get("/limite", ciegasController.obtenerLimiteCiegas);

module.exports = router;