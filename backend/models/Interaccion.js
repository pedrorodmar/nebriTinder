// Modelo Sequelize: tabla `interaccion` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Interaccion", {
    id_interaccion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_emisor: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_receptor: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    tipo: { type: DataTypes.ENUM("LIKE", "DISLIKE", "RETIRADO"), allowNull: false },
    fecha_interaccion: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "interaccion",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_interaccion_id_emisor", unique: false, fields: ["id_emisor"] },
            { name: "fk_interaccion_id_receptor", unique: false, fields: ["id_receptor"] },
            { name: "uq_interaccion_usuario", unique: true, fields: ["id_emisor", "id_receptor"] }
    ]
});