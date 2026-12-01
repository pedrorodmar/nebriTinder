
const express = require("express");
const router = express.Router();

const usuariosController = require("../controllers/usuariosController");

// Consultar todos los usuarios
router.get("/", usuariosController.obtenerUsuarios);

// Consultar usuario por ID
router.get("/:id", usuariosController.obtenerUsuarioPorId);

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