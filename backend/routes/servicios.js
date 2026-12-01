const express = require('express');
const router = express.Router();

const serviciosController = require("../controllers/serviciosController")

router.get("/", serviciosController.obtenerServicios);
router.get("/:id", serviciosController.obtenerServicioPorId);

module.exports = router;