
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");

const verificarToken = require("../middlewares/verificarToken");
const { route } = require("./usuarios");

// Login público
router.post("/login", authController.login);

// Consultar mi cuenta (necesita JWT)
router.get("/me", verificarToken, authController.miCuenta);

// Cerrar sesión
router.post("/logout", authController.logout);

module.exports = router;
