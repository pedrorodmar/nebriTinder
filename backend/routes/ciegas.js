const express = require("express");
const router = express.Router();

const ciegasController = require("../controllers/ciegasController");
const verificarToken = require("../middlewares/verificarToken");
const verificarServicioPremium = require("../middlewares/verificarServicioPremiumT");

router.use(verificarToken);
router.use(verificarServicioPremium("CIEGAS"));

router.get("/preguntas", ciegasController.obtenerPreguntas);

router.get("/sesion/activa", ciegasController.obtenerSesionActiva);

router.post("/sesiones", ciegasController.crearSesion);

router.delete("/espera", ciegasController.cancelarEspera);

router.post("/sesiones/:id_sesion/respuestas", ciegasController.registrarRespuesta);

router.get("/sesiones/:id_sesion/respuestas", ciegasController.obtenerRespuestas);

// Aceptar revelar la identidad del participante
router.put("/sesiones/:id_sesion/revelar", ciegasController.revelarIdentidad);

// Consultar el estado de una sesión a ciegas
router.get("/sesiones/:id_sesion/estado", ciegasController.obtenerEstadoSesion);

// Cancelar una sesión a ciegas
router.put("/sesiones/:id_sesion/cancelar", ciegasController.cancelarSesion);

module.exports = router;