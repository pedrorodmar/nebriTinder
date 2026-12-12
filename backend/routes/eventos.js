const express= require("express");
const router= express.Router();

const verificarToken = require("../middlewares/verificarToken")
const { obtenerMiTicket, obtenerMisTickets, obtenerMiTicketQR, validarTicketQR } = require("../controllers/ticketsController");

const {
    obtenerEventos,
    obtenerEventoPorId,
    crearEvento,
    participarEnEvento,
    salirDeEvento,
    obtenerMisParticipaciones,
    registrarCheckin,
    registrarCheckout
}= require("../controllers/eventosController");

//Obtenemos todos los eventos
router.get("/", obtenerEventos);

//Consultamos nuestros eventos
router.get("/:mis-participaciones", verificarToken, obtenerMisParticipaciones);

// Obtener todas mis entradas digitales
router.get("/mis-tickets", verificarToken, obtenerMisTickets);

//Obtenemos los eventos por ID
router.get("/:id", obtenerEventoPorId)

//Creamos el evento
router.post("/", verificarToken, crearEvento)

//Nos apuntamos a un evento
router.post("/:id/participar", verificarToken, participarEnEvento)

//Salimos de un evento
router.delete("/:id/participar", verificarToken, salirDeEvento)

 // Registrar entrada a un evento
router.post("/:id/checkin", verificarToken, registrarCheckin);

// Registrar salida de un evento
router.post("/:id/checkout", verificarToken, registrarCheckout);

// Obtener mi entrada digital de un evento
router.get("/:id/ticket", verificarToken, obtenerMiTicket);

// Obtener el codigo QR de mi entrada
router.get("/:id/ticket/qr", verificarToken, obtenerMiTicketQR);

// Validar un QR y registrar el check-in
router.post("/tickets/validar-qr", verificarToken, validarTicketQR);








module.exports = router;
