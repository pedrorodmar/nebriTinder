
const usuarios = require("../data/usuarios");

// Obtener todos los usuarios
const obtenerUsuarios = (req, res) => {
    res.json(usuarios);
};

module.exports = {
    obtenerUsuarios
};
