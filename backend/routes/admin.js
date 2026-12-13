const express = require("express");
const router = express.Router();

const verificarToken = require("../middlewares/verificarToken");
const verificarAdmin = require("../middlewares/verificarAdmin");

const adminController = require("../controllers/adminController");

// Proteger todas las rutas administrativas
router.use(verificarToken);
router.use(verificarAdmin);

// Evitar almacenar respuestas administrativas en caché
router.use((req, res, next) => {res.set("Cache-Control", "no-store");next();});

// Estadísticas generales
router.get("/estadisticas", adminController.obtenerEstadisticas);

// Consultar mensajes de cualquier match
router.get("/mensajes/:id_match", adminController.obtenerMensajesAdmin);

// Consultar respuestas de cualquier sesión
router.get("/respuestas-ciegas/:id_sesion", adminController.obtenerRespuestasAdmin);

// Consultas generales
router.get("/:recurso", adminController.consultarRecurso);

// Suspender una cuenta
router.put("/usuarios/:id_usuario/suspender", adminController.suspenderUsuario);

// Reactivar una cuenta
router.put("/usuarios/:id_usuario/reactivar", adminController.reactivarUsuario);

// Gestionar una denuncia
router.put("/denuncias/:id_denuncia", adminController.gestionarDenuncia);

module.exports = router;