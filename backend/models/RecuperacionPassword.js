// Modelo Sequelize: tabla `recuperacion_password`.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("RecuperacionPassword", {
    id_recuperacion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    token_hash: { type: DataTypes.STRING(64), allowNull: false },
    fecha_emision: { type: DataTypes.DATE, allowNull: false },
    fecha_expiracion: { type: DataTypes.DATE, allowNull: false },
    fecha_uso: { type: DataTypes.DATE, allowNull: true },
    estado: { type: DataTypes.ENUM("pendiente", "usada", "expirada", "invalidada"), allowNull: false, defaultValue: "pendiente" }
}, {
    tableName: "recuperacion_password",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
        { name: "uq_recuperacion_password_token_hash", unique: true, fields: ["token_hash"] },
        { name: "fk_recuperacion_password_id_usuario", unique: false, fields: ["id_usuario"] }
    ]
});