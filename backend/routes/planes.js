
const express = require("express");
const router = express.Router();

const {
    listarPlanes,
    obtenerPlan
} = require("../controllers/planesController");

router.get("/", listarPlanes);
router.get("/:id", obtenerPlan);

module.exports = router;
