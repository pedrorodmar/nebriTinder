// Carga los 29 modelos y relaciona las 43 claves foráneas del SQL.
const sequelize = require("../config/database");

const ActivacionServicio = require("./ActivacionServicio")(sequelize);
const Bloqueo = require("./Bloqueo")(sequelize);
const CanjeToken = require("./CanjeToken")(sequelize);
const CompraServicio = require("./CompraServicio")(sequelize);
const ConfiguracionMapa = require("./ConfiguracionMapa")(sequelize);
const ConfiguracionPrivacidad = require("./ConfiguracionPrivacidad")(sequelize);
const Denuncia = require("./Denuncia")(sequelize);
const Evento = require("./Evento")(sequelize);
const Fotografia = require("./Fotografia")(sequelize);
const Interaccion = require("./Interaccion")(sequelize);
const Interes = require("./Interes")(sequelize);
const MatchUsuario = require("./MatchUsuario")(sequelize);
const Mensaje = require("./Mensaje")(sequelize);
const Notificacion = require("./Notificacion")(sequelize);
const ParticipacionEvento = require("./ParticipacionEvento")(sequelize);
const Perfil = require("./Perfil")(sequelize);
const PerfilInteres = require("./PerfilInteres")(sequelize);
const Plan = require("./Plan")(sequelize);
const Preferencia = require("./Preferencia")(sequelize);
const PreguntaACiegas = require("./PreguntaACiegas")(sequelize);
const PresenciaMapa = require("./PresenciaMapa")(sequelize);
const RespuestaCiegas = require("./RespuestaCiegas")(sequelize);
const Servicio = require("./Servicio")(sequelize);
const SesionACiegas = require("./SesionACiegas")(sequelize);
const Suscripcion = require("./Suscripcion")(sequelize);
const TokenPromocional = require("./TokenPromocional")(sequelize);
const Usuario = require("./Usuario")(sequelize);
const VerificacionCuenta = require("./VerificacionCuenta")(sequelize);
const ZonaMapa = require("./ZonaMapa")(sequelize);
const ConsumoLikeDiario = require("./ConsumoLikeDiario")(sequelize);
const PagoSuscripcion = require("./PagosSuscripcion")(sequelize);
const RecuperacionPassword = require("./RecuperacionPassword")(sequelize);



// Relaciones: la tabla que tiene la FK pertenece a la tabla referenciada.
ActivacionServicio.belongsTo(CompraServicio, { foreignKey: "id_compra", as: "compra", targetKey: "id_compra", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ActivacionServicio.belongsTo(Servicio, { foreignKey: "id_servicio", as: "servicio", targetKey: "id_servicio", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ActivacionServicio.belongsTo(Suscripcion, { foreignKey: "id_suscripcion", as: "suscripcion", targetKey: "id_suscripcion", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ActivacionServicio.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Bloqueo.belongsTo(Usuario, { foreignKey: "id_bloqueado", as: "bloqueado", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Bloqueo.belongsTo(Usuario, { foreignKey: "id_bloqueador", as: "bloqueador", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
CanjeToken.belongsTo(Usuario, { foreignKey: "id_operador", as: "operador", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
CanjeToken.belongsTo(TokenPromocional, { foreignKey: "id_token", as: "token", targetKey: "id_token", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
CompraServicio.belongsTo(Servicio, { foreignKey: "id_servicio", as: "servicio", targetKey: "id_servicio", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
CompraServicio.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ConfiguracionMapa.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ConfiguracionPrivacidad.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Denuncia.belongsTo(Usuario, { foreignKey: "id_administrador", as: "administrador", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Denuncia.belongsTo(Usuario, { foreignKey: "id_denunciado", as: "denunciado", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Denuncia.belongsTo(Usuario, { foreignKey: "id_denunciante", as: "denunciante", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Evento.belongsTo(ZonaMapa, { foreignKey: "id_zona", as: "zona", targetKey: "id_zona", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Fotografia.belongsTo(Perfil, { foreignKey: "id_perfil", as: "perfil", targetKey: "id_perfil", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Interaccion.belongsTo(Usuario, { foreignKey: "id_emisor", as: "emisor", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Interaccion.belongsTo(Usuario, { foreignKey: "id_receptor", as: "receptor", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
MatchUsuario.belongsTo(Usuario, { foreignKey: "id_usuario1", as: "usuario1", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
MatchUsuario.belongsTo(Usuario, { foreignKey: "id_usuario2", as: "usuario2", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Mensaje.belongsTo(Usuario, { foreignKey: "id_emisor", as: "emisor", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Mensaje.belongsTo(MatchUsuario, { foreignKey: "id_match", as: "match", targetKey: "id_match", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Notificacion.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ParticipacionEvento.belongsTo(Evento, { foreignKey: "id_evento", as: "evento", targetKey: "id_evento", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ParticipacionEvento.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Perfil.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
PerfilInteres.belongsTo(Interes, { foreignKey: "id_interes", as: "interes", targetKey: "id_interes", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
PerfilInteres.belongsTo(Perfil, { foreignKey: "id_perfil", as: "perfil", targetKey: "id_perfil", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Preferencia.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
PresenciaMapa.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
PresenciaMapa.belongsTo(ZonaMapa, { foreignKey: "id_zona", as: "zona", targetKey: "id_zona", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
RespuestaCiegas.belongsTo(PreguntaACiegas, { foreignKey: "id_pregunta", as: "pregunta", targetKey: "id_pregunta", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
RespuestaCiegas.belongsTo(SesionACiegas, { foreignKey: "id_sesion", as: "sesion", targetKey: "id_sesion", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
RespuestaCiegas.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
SesionACiegas.belongsTo(ActivacionServicio, { foreignKey: "id_activacion_consumida", as: "activacion_consumida", targetKey: "id_activacion", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
SesionACiegas.belongsTo(Usuario, { foreignKey: "id_usuario1", as: "usuario1", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
SesionACiegas.belongsTo(Usuario, { foreignKey: "id_usuario2", as: "usuario2", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Suscripcion.belongsTo(Plan, { foreignKey: "id_plan", as: "plan", targetKey: "id_plan", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
Suscripcion.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
TokenPromocional.belongsTo(Evento, { foreignKey: "id_evento", as: "evento", targetKey: "id_evento", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
TokenPromocional.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
VerificacionCuenta.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
ConsumoLikeDiario.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });
PagoSuscripcion.belongsTo(Usuario, {foreignKey: "id_usuario",as: "usuario",targetKey: "id_usuario",onDelete: "RESTRICT",onUpdate: "RESTRICT"});
PagoSuscripcion.belongsTo(Suscripcion, {foreignKey: "id_suscripcion",as: "suscripcion",targetKey: "id_suscripcion",onDelete: "RESTRICT",onUpdate: "RESTRICT"});
RecuperacionPassword.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });


module.exports = {
    sequelize,
    ActivacionServicio,
    Bloqueo,
    CanjeToken,
    CompraServicio,
    ConfiguracionMapa,
    ConfiguracionPrivacidad,
    Denuncia,
    Evento,
    Fotografia,
    Interaccion,
    Interes,
    MatchUsuario,
    Mensaje,
    Notificacion,
    ParticipacionEvento,
    Perfil,
    PerfilInteres,
    Plan,
    Preferencia,
    PreguntaACiegas,
    PresenciaMapa,
    RespuestaCiegas,
    Servicio,
    SesionACiegas,
    Suscripcion,
    TokenPromocional,
    Usuario,
    VerificacionCuenta,
    ZonaMapa,
    ConsumoLikeDiario,
    PagoSuscripcion,
    RecuperacionPassword,
};