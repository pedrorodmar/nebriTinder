
const express = require("express");
const router = express.Router();

const socialController = require("../controllers/socialController");

// Dar like
router.post("/likes", socialController.darLike);

// Consultar matches de un usuario
router.get("/matches/:id_usuario", socialController.obtenerMatches);

module.exports = router;
