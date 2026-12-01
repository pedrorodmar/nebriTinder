
const bloqueos = require("../data/bloqueos");

const estaBloqueado = (id_usuario1, id_usuario2) => {
    return bloqueos.some(b =>
        (b.id_bloqueador === id_usuario1 &&
         b.id_bloqueado === id_usuario2) ||
        (b.id_bloqueador === id_usuario2 &&
         b.id_bloqueado === id_usuario1)
    );
};

module.exports = estaBloqueado;
