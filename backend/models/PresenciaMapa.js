// Modelo Sequelize: tabla `presencia_mapa` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("PresenciaMapa", {
    id_presencia: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_zona: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    ultima_actualizacion: { type: DataTypes.DATE, allowNull: false },
    fecha_expiracion: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "presencia_mapa",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_presencia_mapa_id_usuario", unique: true, fields: ["id_usuario"] },
            { name: "fk_presencia_mapa_id_zona", unique: false, fields: ["id_zona"] }
    ]
});