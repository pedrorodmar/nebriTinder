
const express = require("express");
const router = express.Router();

const usuariosController = require("../controllers/usuariosController");
const verificarToken = require("../middlewares/verificarToken");

// Consultar todos los usuarios
router.get("/", verificarToken, usuariosController.obtenerUsuarios);

// Consultar usuario por ID
router.get("/:id", verificarToken, usuariosController.obtenerUsuarioPorId);

// Crear usuario
router.post("/", usuariosController.crearUsuario);

// Actualizar usuario
router.put("/:id", usuariosController.actualizarUsuario);

// Eliminar usuario
router.delete("/:id", usuariosController.eliminarUsuario);

module.exports = router;

//! falta: (no lo hemos hecho en clase) jwt - json web tokens  
//?jsonwebtoken  (package)
//! middleware