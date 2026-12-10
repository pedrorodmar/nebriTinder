// Modelo Sequelize: tabla `respuesta_ciegas` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("RespuestaCiegas", {
    id_respuesta: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_sesion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    id_pregunta: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    respuesta: { type: DataTypes.TEXT, allowNull: false },
    fecha_respuesta: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "respuesta_ciegas",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_respuesta_ciegas_id_usuario", unique: false, fields: ["id_usuario"] },
            { name: "fk_respuesta_ciegas_id_sesion", unique: false, fields: ["id_sesion"] },
            { name: "fk_respuesta_ciegas_id_pregunta", unique: false, fields: ["id_pregunta"] }
    ]
});