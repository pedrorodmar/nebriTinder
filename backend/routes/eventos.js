const express= require("express");
const router= express.Router();

const verificarToken = require("../middlewares/verificarToken")
const {obtenerEventos, obtenerEventoPorId, crearEvento, participarEnEvento, salirDeEvento, obtenerMisParticipaciones}= require("../controllers/eventosController");

//Obtenemos todos los eventos
router.get("/", obtenerEventos);

//Consultamos nuestros eventos
router.get("/:mis-participaciones", verificarToken, obtenerMisParticipaciones);

//Obtenemos los eventos por ID
router.get("/:id", obtenerEventoPorId)

//Creamos el evento
router.post("/", verificarToken, crearEvento)

//Nos apuntamos a un evento
router.post("/:id/participar", verificarToken, participarEnEvento)

//Salimos de un evento
router.delete("/:id/participar", verificarToken, salirDeEvento)



module.exports = router;
