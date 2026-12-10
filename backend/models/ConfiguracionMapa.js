// Modelo Sequelize: tabla `bloqueo` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Bloqueo", {
    id_bloqueo: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_bloqueador: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_bloqueado: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    fecha_bloqueo: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "bloqueo",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_bloqueo_id_bloqueador", unique: false, fields: ["id_bloqueador"] },
            { name: "fk_bloqueo_id_bloqueado", unique: false, fields: ["id_bloqueado"] }
    ]
});