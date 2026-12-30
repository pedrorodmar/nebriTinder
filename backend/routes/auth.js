const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const verificarToken = require("../middlewares/verificarToken");

// Login público
router.post("/login", authController.login);

// Consultar mi cuenta (necesita JWT)
router.get("/me", verificarToken, authController.miCuenta);

// Cerrar sesión
router.post("/logout", authController.logout);

// Cambiar contraseña (usuario autenticado)
router.put("/cambiar-password", verificarToken, authController.cambiarPassword);

// Verificación de correo electrónico
router.post(
    "/verificacion-email/solicitar",
    verificarToken,
    authController.solicitarVerificacionEmail
);
router.post(
    "/verificacion-email/confirmar",
    authController.confirmarVerificacionEmail
);

// Recuperación y restablecimiento de contraseña
router.post("/recuperar-password", authController.recuperarPassword);
router.post("/restablecer-password", authController.restablecerPassword);

module.exports = router;