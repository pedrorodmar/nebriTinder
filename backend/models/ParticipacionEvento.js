// Modelo Sequelize: tabla `participacion_evento` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("ParticipacionEvento", {
    id_participacion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_evento: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    fecha_checkin: { type: DataTypes.DATE, allowNull: true },
    fecha_checkout: { type: DataTypes.DATE, allowNull: true },
    visible_en_evento: { type: DataTypes.BOOLEAN, allowNull: false }
}, {
    tableName: "participacion_evento",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_participacion_evento_id_usuario", unique: false, fields: ["id_usuario"] },
            { name: "fk_participacion_evento_id_evento", unique: false, fields: ["id_evento"] }
    ]
});