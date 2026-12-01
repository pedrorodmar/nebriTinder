// Modelo Sequelize: tabla `mensaje` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Mensaje", {
    id_mensaje: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_match: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    id_emisor: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    contenido: { type: DataTypes.TEXT, allowNull: false },
    fecha_envio: { type: DataTypes.DATE, allowNull: false },
    fecha_lectura: { type: DataTypes.DATE, allowNull: true }
}, {
    tableName: "mensaje",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_mensaje_id_emisor", unique: false, fields: ["id_emisor"] },
            { name: "fk_mensaje_id_match", unique: false, fields: ["id_match"] }
    ]
});