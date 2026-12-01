
const usuarios = require("../data/usuarios");
const bloqueos = require("../data/bloqueos");
const denuncias = require("../data/denuncias");

// BLOQUEAR USUARIO
const bloquearUsuario = (req, res) => {

    const id_bloqueador = Number(req.body.id_bloqueador);
    const id_bloqueado = Number(req.body.id_bloqueado);

    if (!Number.isInteger(id_bloqueador) ||
        !Number.isInteger(id_bloqueado) ||
        id_bloqueador <= 0 ||
        id_bloqueado <= 0) {

        return res.status(400).json({
            mensaje: "IDs no válidos"
        });
    }

    if (id_bloqueador === id_bloqueado) {
        return res.status(400).json({
            mensaje: "No puedes bloquearte a ti mismo"
        });
    }

    const usuario1 = usuarios.find(
        u => u.id_usuario === id_bloqueador
    );

    const usuario2 = usuarios.find(
        u => u.id_usuario === id_bloqueado
    );

    if (!usuario1 || !usuario2) {
        return res.status(404).json({
            mensaje: "Alguno de los usuarios no existe"
        });
    }

    const bloqueoExistente = bloqueos.find(
        b => b.id_bloqueador === id_bloqueador &&
             b.id_bloqueado === id_bloqueado
    );

    if (bloqueoExistente) {
        return res.status(409).json({
            mensaje: "Este usuario ya está bloqueado"
        });
    }

    const nuevoBloqueo = {
        id_bloqueo: Math.max(
            0, ...bloqueos.map(b => b.id_bloqueo)
        ) + 1,
        id_bloqueador,
        id_bloqueado,
        fecha_bloqueo: new Date().toISOString()
    };

    bloqueos.push(nuevoBloqueo);

    res.status(201).json({
        mensaje: "Usuario bloqueado correctamente",
        bloqueo: nuevoBloqueo
    });
};

// DESBLOQUEAR USUARIO
const desbloquearUsuario = (req, res) => {

    const id_bloqueador = Number(req.params.id_bloqueador);
    const id_bloqueado = Number(req.params.id_bloqueado);

    if (!Number.isInteger(id_bloqueador) ||
        !Number.isInteger(id_bloqueado) ||
        id_bloqueador <= 0 ||
        id_bloqueado <= 0) {

        return res.status(400).json({
            mensaje: "IDs no válidos"
        });
    }

    const indice = bloqueos.findIndex(
        b => b.id_bloqueador === id_bloqueador &&
             b.id_bloqueado === id_bloqueado
    );

    if (indice === -1) {
        return res.status(404).json({
            mensaje: "No existe ese bloqueo"
        });
    }

    bloqueos.splice(indice, 1);

    res.json({
        mensaje: "Usuario desbloqueado correctamente"
    });
};

// DENUNCIAR USUARIO
const denunciarUsuario = (req, res) => {

    const id_denunciante = Number(req.body.id_denunciante);
    const id_denunciado = Number(req.body.id_denunciado);
    const { motivo, descripcion } = req.body;

    if (!Number.isInteger(id_denunciante) ||
        !Number.isInteger(id_denunciado) ||
        id_denunciante <= 0 ||
        id_denunciado <= 0 ||
        typeof motivo !== "string" ||
        motivo.trim() === "" ||
        typeof descripcion !== "string" ||
        descripcion.trim() === "") {

        return res.status(400).json({
            mensaje: "Faltan datos válidos para la denuncia"
        });
    }

    if (id_denunciante === id_denunciado) {
        return res.status(400).json({
            mensaje: "No puedes denunciarte a ti mismo"
        });
    }

    const denunciante = usuarios.find(
        u => u.id_usuario === id_denunciante
    );

    const denunciado = usuarios.find(
        u => u.id_usuario === id_denunciado
    );

    if (!denunciante || !denunciado) {
        return res.status(404).json({
            mensaje: "Alguno de los usuarios no existe"
        });
    }

    const nuevaDenuncia = {
        id_denuncia: Math.max(
            0, ...denuncias.map(d => d.id_denuncia)
        ) + 1,
        id_denunciante,
        id_denunciado,
        motivo: motivo.trim(),
        descripcion: descripcion.trim(),
        estado: "pendiente",
        fecha_denuncia: new Date().toISOString()
    };

    denuncias.push(nuevaDenuncia);

    res.status(201).json({
        mensaje: "Denuncia registrada correctamente",
        id_denuncia: nuevaDenuncia.id_denuncia,
        estado: nuevaDenuncia.estado
    });
};

module.exports = {
    bloquearUsuario,
    desbloquearUsuario,
    denunciarUsuario
};
