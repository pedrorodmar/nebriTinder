
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

const verificarToken = require("../middlewares/verificarToken");

// Login público
router.post("/login", authController.login);

// Consultar mi cuenta (necesita JWT)
router.get(
    "/me",
    verificarToken,
    authController.miCuenta
);

module.exports = router;
