
const express = require("express");
const router = express.Router();

const verificarToken = require("../middlewares/verificarToken");

const {consultarMiPlan, consultarMiHistorial, contratarPlanDemo,cambiarPlan, cancelarSuscripcionDemo} = require("../controllers/suscripcionesController");

// Todas las operaciones requieren sesion valida
router.use(verificarToken);

router.get("/mi-plan", consultarMiPlan);
router.get("/historial", consultarMiHistorial);

router.post("/contratar-demo", contratarPlanDemo);
router.post("/cambiar-demo", cambiarPlan);
router.patch("/cancelar-demo", cancelarSuscripcionDemo);


module.exports = router;
