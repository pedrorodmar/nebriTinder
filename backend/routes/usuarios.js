const express = require("express");
const router = express.Router();

// Obtener todos los usuarios
router.get("/", (req, res) => {
    res.json({
        mensaje: "Listado de usuarios de NebriTinder"
    });
});

module.exports = router;
