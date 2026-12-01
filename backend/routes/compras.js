
const express = require("express");
const router = express.Router();

const comprasController =
    require("../controllers/comprasController");

// Registrar solicitud de compra
router.post("/", comprasController.crearCompra);

// Obtener compras de un usuario
router.get(
    "/usuario/:id_usuario",
    comprasController.obtenerComprasUsuario
);

module.exports = router;
