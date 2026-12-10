// Modelo Sequelize: tabla `notificacion` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Notificacion", {
    id_notificacion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    tipo: { type: DataTypes.STRING(40), allowNull: false },
    contenido: { type: DataTypes.STRING(255), allowNull: false },
    fecha_creacion: { type: DataTypes.DATE, allowNull: false },
    leida: { type: DataTypes.BOOLEAN, allowNull: false }
}, {
    tableName: "notificacion",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_notificacion_id_usuario", unique: false, fields: ["id_usuario"] }
    ]
});