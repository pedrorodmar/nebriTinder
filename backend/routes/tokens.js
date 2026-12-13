
const express = require("express");
const router = express.Router();

const verificarToken = require("../middlewares/verificarToken");

const {
    crearToken,
    canjearToken
} = require("../controllers/tokensController");

// POST - Crear un token promocional
router.post("/", verificarToken, crearToken);

// POST - Canjear un token promocional
router.post("/canjear", verificarToken, canjearToken);

module.exports = router;
