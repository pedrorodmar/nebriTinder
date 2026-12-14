const express = require("express");
const router = express.Router();

const socialController = require("../controllers/socialController");
const verificarToken = require("../middlewares/verificarToken");

// Proteger todas las rutas mediante JWT
router.use(verificarToken);

// Dar like
router.post("/likes", socialController.darLike);

// Dar dislike
router.post("/dislikes", socialController.darDislike);

// Retirar like
router.delete("/likes/:id_receptor", socialController.retirarLike);

// Obtener matches
router.get("/matches/:id_usuario", socialController.obtenerMatches);

// Deshacer match
router.delete("/matches/:id_match", socialController.deshacerMatch);

// Recomendaciones
router.get("/recomendaciones", socialController.obtenerRecomendaciones);

// Consultar el límite diario y los likes restantes
router.get("/likes/limite", socialController.obtenerLimiteLikes);

// Consultar el estado y la caducidad de Hot Hour
router.get("/hot-hour", socialController.obtenerEstadoHotHour);

module.exports = router;