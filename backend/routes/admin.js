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

// Moderar la descripción de un perfil
router.put("/perfiles/:id_perfil/moderar", adminController.moderarPerfil);

// Aprobar o rechazar una fotografía
router.put("/fotografias/:id_foto", adminController.moderarFotografia);

// Desactivar un match entre dos usuarios
router.delete("/matches/:id_match", adminController.desactivarMatchAdmin);

// Cancelar una sesión a ciegas
router.put("/sesiones-ciegas/:id_sesion/cancelar", adminController.cancelarSesionAdmin);

// Crear una pregunta a ciegas
router.post("/preguntas-ciegas", adminController.crearPreguntaAdmin);

// Modificar una pregunta a ciegas
router.put("/preguntas-ciegas/:id_pregunta", adminController.modificarPreguntaAdmin);

// Desactivar una pregunta a ciegas
router.delete("/preguntas-ciegas/:id_pregunta", adminController.desactivarPreguntaAdmin);

// Crear un interés
router.post("/intereses", adminController.crearInteresAdmin);

// Modificar un interés
router.put("/intereses/:id_interes", adminController.modificarInteresAdmin);

// Eliminar un interés sin perfiles asociados
router.delete("/intereses/:id_interes", adminController.eliminarInteresAdmin);

module.exports = router;