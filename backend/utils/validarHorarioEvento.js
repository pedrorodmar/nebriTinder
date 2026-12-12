
const validarHorarioEvento = (evento) => {

    // Comprobar que el evento esta disponible
    if (
        evento.estado === "cancelado" ||
        evento.estado === "finalizado"
    ) {
        return {
            status: 409,
            mensaje: "El evento no permite registrar entradas"
        };
    }

    // Obtener las fechas del evento
    const inicio = new Date(evento.inicio);
    const fin = new Date(evento.fin);
    const ahora = new Date();

    // Comprobar que las fechas son validas
    if (
        Number.isNaN(inicio.getTime()) ||
        Number.isNaN(fin.getTime()) ||
        fin <= inicio
    ) {
        return {
            status: 409,
            mensaje: "El horario del evento no es valido"
        };
    }

    // El evento todavia no ha comenzado
    if (ahora < inicio) {
        return {
            status: 409,
            mensaje: "El evento todavia no ha comenzado"
        };
    }

    // El evento ya ha terminado
    if (ahora >= fin) {
        return {
            status: 409,
            mensaje: "El evento ya ha terminado"
        };
    }

    // Se permite registrar la entrada
    return null;
};

module.exports = {
    validarHorarioEvento
};
