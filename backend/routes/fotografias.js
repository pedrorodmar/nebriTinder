const express = require("express");
const router = express.Router();

const fotografiasController = require("../controllers/fotografiasController");
const verificarToken = require("../middlewares/verificarToken");
const subirFotografia = require("../middlewares/subirFotografia");

// Proteger todas las rutas mediante JWT
router.use(verificarToken);

// Subir una fotografía al perfil
router.post("/", subirFotografia, fotografiasController.subirFotografia);

// Obtener las fotografías de un perfil
router.get("/perfil/:id_perfil", fotografiasController.obtenerFotografiasPerfil);

// Visualizar una fotografía protegida
router.get("/:id_foto/imagen", fotografiasController.visualizarFotografia);

// Cambiar la fotografía principal
router.patch("/:id_foto/principal", fotografiasController.cambiarFotografiaPrincipal);

// Eliminar una fotografía del perfil
router.delete("/:id_foto", fotografiasController.eliminarFotografia);

module.exports = router;