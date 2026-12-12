const {
    obtenerEventos: obtenerEventosDeBD,
    buscarEventoPorId: buscarEventoPorIdDeBD,
    crearEventoEnBD,
    buscarParticipacion,
    crearParticipacionEnBD,
    eliminarParticipacionEnBD,
    obtenerParticipacionesPorUsuario
    } = require("../queries/eventos");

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

const participarEnEvento= async (req, res)=>{
    try{

        const id_evento=Number(req.params.id)
        const id_usuario= req.usuario.id_usuario

        //Validamos el ID del evento
        if (!Number.isSafeInteger(id_evento) || id_evento <= 0) {
            return res.status(400).json({
                mensaje: "ID de evento no válido"
            });
        }

        //Comprobamos que el evento existe
       const evento = await buscarEventoPorIdDeBD(id_evento);

        if(!evento){
            res.status(400).json({
                mensaje:"Evento no encontrado"
            })
        }

        //Comprobar que admite participantes

        if(evento.estado=== "cancelado" || evento.estado === "finalizado"){
            return res.status(409).json({
                mensaje: "No puedes participar en este evento"
            })
        }

        // Comprobar si el usuario ya participa

        const participacionExistente = await buscarParticipacion(
            id_usuario,
            id_evento
        );

        if(participacionExistente){
            return res.status(409).json({
                mensaje:" Ya estas apuntado a este evento"
            })
        }

        // Guardar la participación
        const participacion = await crearParticipacionEnBD({
            id_usuario: id_usuario,
            id_evento: id_evento,
            visible_en_evento: true
        });

        return res.status(201).json(participacion);
    }catch (error){
        console.Error("Error al participar en el evento", error)

        return res.status(500).json({
            mensaje:"Error al participar en el evento"
        })
    }
}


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



module.exports = {
    obtenerEventos,
    obtenerEventoPorId,
    crearEvento,
    participarEnEvento,
    salirDeEvento, 
    obtenerMisParticipaciones
}