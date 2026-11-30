

const usuarios = require("../data/usuarios");

// Obtener todos los usuarios
const obtenerUsuarios = (req, res) => {
    res.json(usuarios);
};

// Obtener un usuario por su ID
const obtenerUsuarioPorId = (req, res) => {

    const id = parseInt(req.params.id);

    const usuario = usuarios.find(
        usuario => usuario.id_usuario === id
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    res.json(usuario);
};

// Crear un usuario
const crearUsuario = (req, res) => {

    const { nombre, edad, ciudad } = req.body;

    if (!nombre || !edad || !ciudad) {
        return res.status(400).json({
            mensaje: "Faltan datos del usuario"
        });
    }

    const nuevoUsuario = {
        id_usuario: Math.max(0, ...usuarios.map(u => u.id_usuario)) + 1,
        nombre: nombre,
        edad: edad,
        ciudad: ciudad
    };

    usuarios.push(nuevoUsuario);

    res.status(201).json(nuevoUsuario);
};

// PUT - Actualizar usuario
const actualizarUsuario = (req, res) => {
    const id = parseInt(req.params.id);

    const usuario = usuarios.find(
        usuario => usuario.id_usuario === id
    );

    if (!usuario) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    const { nombre, edad, ciudad } = req.body;

    if (!nombre || !edad || !ciudad) {
        return res.status(400).json({
            mensaje: "Faltan datos del usuario"
        });
    }

    usuario.nombre = nombre;
    usuario.edad = edad;
    usuario.ciudad = ciudad;

    res.json({
        mensaje: "Usuario actualizado correctamente",
        usuario: usuario
    });
};

// DELETE - Eliminar usuario
const eliminarUsuario = (req, res) => {
    const id = parseInt(req.params.id);

    const indice = usuarios.findIndex(
        usuario => usuario.id_usuario === id
    );

    if (indice === -1) {
        return res.status(404).json({
            mensaje: "Usuario no encontrado"
        });
    }

    usuarios.splice(indice, 1);

    res.json({
        mensaje: "Usuario eliminado correctamente"
    });
};



module.exports = {
    obtenerUsuarios,
    obtenerUsuarioPorId,
    crearUsuario, 
    actualizarUsuario,
    eliminarUsuario
};
