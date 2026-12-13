const {
    obtenerEventos: obtenerEventosDeBD,
    buscarEventoPorId: buscarEventoPorIdDeBD,
    crearEventoEnBD,
    buscarParticipacion,
    crearParticipacionEnBD,
    eliminarParticipacionEnBD,
    obtenerParticipacionesPorUsuario,
    registrarCheckinEnBD,
    registrarCheckoutEnBD
    } = require("../queries/eventos");

const { validarHorarioEvento} = require("../utils/validarHorarioEvento");


const { crearNotificacion } = require("../utils/crearNotificacion");



//Obtener todos los eventos
const obtenerEventos = async (req, res) =>{
    try{
        const eventos = await obtenerEventosDeBD();

        return res.status(200).json(eventos);
    }catch(error){
        console.error("Error al obtener los eventos", error);

        return res.status(500).json({
            mensaje: "Error al obtener los eventos"
        })
    }
}

const obtenerEventoPorId = async (req, res) =>{
    try{
        const id_evento = Number(req.params.id);

        if(!Number.isSafeInteger(id_evento) || id_evento<=0){
            return res.status(400).json({
                mensaje: "ID del evento no valido"
            });
        }

        const evento = await buscarEventoPorIdDeBD(id_evento);

        if(!evento){
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }
        return res.status(200).json(evento)

    }catch (error){
        console.Error("Error al obtener el evento:", error);

        res.status(500).json({
            mensaje: "Error al obtener el evento"
        })
    }
}

const crearEvento= async (req, res) => {
    try{
        const{
            id_zona,
            nombre,
            ciudad,
            inicio,
            fin,
            organizador

        }=req.body;

        //Comprobamos los datos obligatorios

        if (!id_zona || !nombre || !ciudad || !inicio || !fin || !organizador) {
            return res.status(400).json({
                mensaje: "Faltan datos obligatorios"
            });
        }

        //Validamos el ID de la zona

        const idZona= Number(id_zona)

        if(!Number.isSafeInteger(idZona) || idZona <= 0){
            return res.status(400).json({
                mensaje:"ID zona no valido"
            });
        }

        //Validar las fechas

        const fechaInicio= new Date(inicio)
        const fechaFin= new Date(fin)

        if(
            Number.isNaN(fechaInicio.getTime()) ||
            Number.isNaN(fechaFin.getTime()) ||
            fechaFin <= fechaInicio
        ){
            return res.status(400).json({
                mensaje:"Las fechas del evento no son validas"
            });
        }

        // Crear el evento en MySQL

        const evento = await crearEventoEnBD({
            id_zona: idZona,
            nombre,
            tipo: "social",
            ciudad,
            inicio: fechaInicio,
            fin: fechaFin,
            organizador,
            estado: "programado"
        });

        return res.status(201).json(evento);
    }catch (error) {
        console.Error("Error al crear el evento", error)

        return res.status(500).json({
            mensaje: "Error al crear el evento"
        })
    }
}


const participarEnEvento = async (req, res) => {
    try {
        const id_evento = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        // Validamos el ID del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "ID de evento no válido"
            });
        }

        // Comprobamos que el evento existe
        const evento = await buscarEventoPorIdDeBD(id_evento);

        if (!evento) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        // Comprobamos que admite participantes
        if (evento.estado === "cancelado" ||
            evento.estado === "finalizado") {
            return res.status(409).json({
                mensaje: "No puedes participar en este evento"
            });
        }

        // Comprobamos si el usuario ya participa
        const participacionExistente = await buscarParticipacion(
            id_usuario,
            id_evento
        );

        if (participacionExistente) {
            return res.status(409).json({
                mensaje: "Ya estas apuntado a este evento"
            });
        }

        // Guardamos la participación
        const participacion = await crearParticipacionEnBD({
            id_usuario: id_usuario,
            id_evento: id_evento,
            visible_en_evento: true
        });

        // Notificamos al usuario que se ha apuntado
        try {
            await crearNotificacion(
                id_usuario,
                "Evento",
                {
                    contenido: `Te has apuntado al evento "${evento.nombre}" correctamente`
                }
            );
        } catch (errorNotificacion) {
            console.error(
                "No se pudo crear la notificacion del evento:",
                errorNotificacion
            );
        }

        return res.status(201).json(participacion);

    } catch (error) {
        console.error("Error al participar en el evento", error);

        return res.status(500).json({
            mensaje: "Error al participar en el evento"
        });
    }
};



const salirDeEvento = async (req, res) => {
    try {
        const id_evento = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        // Validamos el ID del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "ID de evento no válido"
            });
        }

        // Comprobamos que el evento existe
        const evento = await buscarEventoPorIdDeBD(id_evento);

        if (!evento) {
            return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

        // Eliminamos la participación del usuario autenticado
        const eliminadas = await eliminarParticipacionEnBD(
            id_usuario,
            id_evento
        );

        if (eliminadas === 0) {
            return res.status(404).json({
                mensaje: "No estás apuntado a este evento"
            });
        }

        return res.status(200).json({
            mensaje: "Te has desapuntado correctamente del evento"
        });

    } catch (error) {
        console.error("Error al salir del evento:", error);

        return res.status(500).json({
            mensaje: "Error al salir del evento"
        });
    }
};


const obtenerMisParticipaciones = async (req, res) => {
    try {
        const id_usuario = req.usuario.id_usuario;

        // Buscar las participaciones del usuario autenticado
        const participaciones = await obtenerParticipacionesPorUsuario(
            id_usuario
        );

        return res.status(200).json(participaciones);

    } catch (error) {
        console.error("Error al obtener mis participaciones:", error);

        return res.status(500).json({
            mensaje: "Error al obtener las participaciones"
        });
    }
};


const registrarCheckin = async (req, res) => {
    try {
        const id_evento = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        // Validar el identificador del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "Identificador de evento no valido"
            });
        }

        // Comprobar que el usuario participa en el evento
        const participacion = await buscarParticipacion(
            id_usuario,
            id_evento
        );

        if (!participacion) {
            return res.status(404).json({
                mensaje: "No estas inscrito en este evento"
            });
        }


    // Obtener el evento mediante nuestra query
    const evento = await buscarEventoPorIdDeBD(id_evento);

        if (!evento) {
        return res.status(404).json({
                mensaje: "Evento no encontrado"
            });
        }

    // Comprobar si estamos dentro del horario permitido
    const errorHorario = validarHorarioEvento(evento);

        if (errorHorario) {
            return res.status(errorHorario.status).json({
                mensaje: errorHorario.mensaje
            });
        }


        // Registrar la entrada mediante nuestra query
        const actualizados = await registrarCheckinEnBD(
            participacion.id_participacion,
            new Date()
        );

        if (actualizados === 0) {
            return res.status(409).json({
                mensaje: "El check-in ya esta registrado"
            });
        }

        return res.status(200).json({
            mensaje: "Check-in registrado correctamente"
        });

    } catch (error) {
        console.error("Error al registrar check-in:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el check-in"
        });
    }
};


const registrarCheckout = async (req, res) => {
    try {
        const id_evento = Number(req.params.id);
        const id_usuario = req.usuario.id_usuario;

        // Validar el identificador del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "Identificador de evento no valido"
            });
        }

        // Comprobar que el usuario participa en el evento
        const participacion = await buscarParticipacion(
            id_usuario,
            id_evento
        );

        if (!participacion) {
            return res.status(404).json({
                mensaje: "No estas inscrito en este evento"
            });
        }

        // No se puede salir sin haber registrado la entrada
        if (!participacion.fecha_checkin) {
            return res.status(409).json({
                mensaje: "Debes realizar el check-in antes del check-out"
            });
        }

        // Comprobar si ya se registro la salida
        if (participacion.fecha_checkout) {
            return res.status(409).json({
                mensaje: "El check-out ya esta registrado"
            });
        }

        // Registrar la salida mediante nuestra query
        const actualizados = await registrarCheckoutEnBD(
            participacion.id_participacion,
            new Date()
        );

        if (actualizados === 0) {
            return res.status(409).json({
                mensaje: "No se puede registrar el check-out"
            });
        }

        return res.status(200).json({
            mensaje: "Check-out registrado correctamente"
        });

    } catch (error) {
        console.error("Error al registrar check-out:", error);

        return res.status(500).json({
            mensaje: "Error al registrar el check-out"
        });
    }
};




module.exports = {
    obtenerEventos,
    obtenerEventoPorId,
    crearEvento,
    participarEnEvento,
    salirDeEvento, 
    obtenerMisParticipaciones,
    registrarCheckin,
    registrarCheckout
}