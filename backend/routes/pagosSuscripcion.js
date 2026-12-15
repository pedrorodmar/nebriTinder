
const express = require("express");
const router = express.Router();

const verificarToken = require("../middlewares/verificarToken");

const {
    prepararPagoRenovacionDemo,
    simularPagoDemo,
    aplicarRenovacionDemo
} = require("../controllers/pagosSuscripcionController");

router.use(verificarToken);

router.post("/renovaciones-demo/preparar",prepararPagoRenovacionDemo);
router.patch("/renovaciones-demo/:id_pago/simular-pago",simularPagoDemo);
router.post("/renovaciones-demo/:id_pago/aplicar",aplicarRenovacionDemo);


module.exports = router;
