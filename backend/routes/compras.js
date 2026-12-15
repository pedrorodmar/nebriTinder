
const express = require("express");
const router = express.Router();

const verificarToken = require("../middlewares/verificarToken");

const {
    prepararCompraDemo,
    obtenerMisCompras
} = require("../controllers/comprasController");

// Todas las operaciones de compra necesitan JWT
router.use(verificarToken);


router.post("/preparar-demo", prepararCompraDemo);
router.get("/mis-compras", obtenerMisCompras);

// Las rutas antiguas de compras en memoria
// permanecen desactivadas hasta migrarlas a MySQL.

module.exports = router;
