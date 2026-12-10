
const express = require("express");
const router = express.Router();

const socialController = require("../controllers/socialController");
const verificarToken = require("../middlewares/verificarToken");

// Proteger las rutas sociales
router.use(verificarToken);

// Dar like
router.post("/likes", socialController.darLike);

// Dar dislike
router.post("/dislikes", socialController.darDislike);

// Consultar matches
router.get("/matches/:id_usuario", socialController.obtenerMatches);

module.exports = router;
