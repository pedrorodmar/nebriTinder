
const perfiles = require("../data/perfiles");
const usuarios = require("../data/usuarios");

// Obtener todos los perfiles
const obtenerPerfiles = (req, res) => {
    res.json(perfiles);
};

// Obtener perfil por ID
const obtenerPerfilPorId = (req, res) => {
    const id = parseInt(req.params.id);

    const perfil = perfiles.find(
        p => p.id_perfil === id
    );

    if (!perfil) {
        return res.status(404).json({
            mensaje: "Perfil no encontrado"
        });
    }

    res.json(perfil);
};

// Crear perfil
const crearPerfil = (req, res) => {
    const { id_usuario, nombre, ciudad, descripcion } = req.body;

    if (!id_usuario || !nombre || !ciudad) {
        return res.status(400).json({
            mensaje: "Faltan datos obligatorios"
        });
    }

    // Comprobar que el usuario existe
    const usuario = usuarios.find(
        u => u.id_usuario === Number(id_usuario)
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "El usuario no existe"
        });
    }

    // Un usuario solo puede tener un perfil
    const existePerfil = perfiles.find(
        p => p.id_usuario === Number(id_usuario)
    );

    if (existePerfil) {
        return res.status(409).json({
            mensaje: "El usuario ya tiene un perfil"
        });
    }

    const nuevoPerfil = {
        id_perfil: Math.max(0, ...perfiles.map(p => p.id_perfil)) + 1,
        id_usuario: Number(id_usuario),
        nombre,
        ciudad,
        descripcion: descripcion || ""
    };

    perfiles.push(nuevoPerfil);

    res.status(201).json(nuevoPerfil);
};

// Actualizar perfil
const actualizarPerfil = (req, res) => {
    const id = parseInt(req.params.id);

    const perfil = perfiles.find(
        p => p.id_perfil === id
    );

    if (!perfil) {
        return res.status(404).json({
            mensaje: "Perfil no encontrado"
        });
    }

    const { nombre, ciudad, descripcion } = req.body;

    if (!nombre || !ciudad) {
        return res.status(400).json({
            mensaje: "Nombre y ciudad son obligatorios"
        });
    }

    perfil.nombre = nombre;
    perfil.ciudad = ciudad;
    perfil.descripcion = descripcion || "";

    res.json({
        mensaje: "Perfil actualizado",
        perfil
    });
};

// Eliminar perfil
const eliminarPerfil = (req, res) => {
    const id = parseInt(req.params.id);

    const indice = perfiles.findIndex(
        p => p.id_perfil === id
    );

    if (indice === -1) {
        return res.status(404).json({
            mensaje: "Perfil no encontrado"
        });
    }

    perfiles.splice(indice, 1);

    res.json({
        mensaje: "Perfil eliminado correctamente"
    });
};

module.exports = {
    obtenerPerfiles,
    obtenerPerfilPorId,
    crearPerfil,
    actualizarPerfil,
    eliminarPerfil
};
