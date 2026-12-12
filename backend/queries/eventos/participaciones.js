const { Op } = require("sequelize");
const { ParticipacionEvento } = require("../../models");

// Buscar si un usuario ya participa en un evento
const buscarParticipacion = async (idUsuario, idEvento) => {
    return await ParticipacionEvento.findOne({
        where: {
            id_usuario: idUsuario,
            id_evento: idEvento
        }
    });
};

// Registrar una nueva participacion
const crearParticipacionEnBD = async (datos) => {
    return await ParticipacionEvento.create(datos);
};

// Eliminar la participacion de un usuario en un evento
const eliminarParticipacionEnBD = async (idUsuario, idEvento) => {
    return await ParticipacionEvento.destroy({
        where: {
            id_usuario: idUsuario,
            id_evento: idEvento
        }
    });
};

// Obtener las participaciones de un usuario
const obtenerParticipacionesPorUsuario = async (idUsuario) => {
    return await ParticipacionEvento.findAll({
        where: {
            id_usuario: idUsuario
        }
    });
};

//Registramos la entrada de un usuario a un evento
const registrarCheckinEnBD= async (idParticipacion, fecha)=>{
    const[filasActualizadas]= await ParticipacionEvento.update(
        {
            fecha_checkin: fecha
        },
        {
            where:{
                id_participacion:idParticipacion,
                fecha_checkin: null
            }
        }
    );
    return filasActualizadas;
}
//Registramos la salida de un usuario de un evento
const registrarCheckoutEnBD= async(idParticipacion, fecha)=>{
      const [filasActualizadas] = await ParticipacionEvento.update(
        {
            fecha_checkout: fecha
        },
        {
            where:{
                id_participacion:idParticipacion,
                fecha_checkin: {
                    [Op.ne]: null
                },
                fecha_checkout: null
            }
        }
    );
    return filasActualizadas
}

 // Buscar una participacion por su identificador
const buscarParticipacionPorId = async (idParticipacion) => {
    return await ParticipacionEvento.findByPk(idParticipacion);
};


module.exports = {
    buscarParticipacion,
    crearParticipacionEnBD,
    eliminarParticipacionEnBD,
    obtenerParticipacionesPorUsuario,
    registrarCheckinEnBD,
    registrarCheckoutEnBD,
    buscarParticipacionPorId
};
