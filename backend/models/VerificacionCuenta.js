// Modelo Sequelize: tabla `verificacion_cuenta` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("VerificacionCuenta", {
    id_verificacion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    tipo: { type: DataTypes.ENUM("email", "telefono"), allowNull: false },
    codigo_hash: { type: DataTypes.STRING(255), allowNull: false },
    fecha_emision: { type: DataTypes.DATE, allowNull: false },
    fecha_expiracion: { type: DataTypes.DATE, allowNull: false },
    fecha_validacion: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "verificacion_cuenta",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_verificacion_cuenta_id_usuario", unique: false, fields: ["id_usuario"] }
    ]
});