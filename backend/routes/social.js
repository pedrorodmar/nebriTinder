const express = require("express");
const router = express.Router();

const socialController = require("../controllers/socialController");
const verificarToken = require("../middlewares/verificarToken");

// Proteger todas las rutas mediante JWT
router.use(verificarToken);

// Likes y dislikes retirar like
router.post("/likes", socialController.darLike);
router.post("/dislikes", socialController.darDislike);
router.delete("/likes/:id_receptor", socialController.retirarLike);

// Matches
router.get("/matches/:id_usuario", socialController.obtenerMatches);
router.delete("/matches/:id_match", socialController.deshacerMatch);

// Recomendaciones
router.get("/recomendaciones", socialController.obtenerRecomendaciones);

// Consultar el límite diario y los likes restantes
router.get("/likes/limite", socialController.obtenerLimiteLikes);


module.exports = router;