// Modelo Sequelize: tabla `suscripcion` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Suscripcion", {
    id_suscripcion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_plan: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    inicio: { type: DataTypes.DATE, allowNull: false },
    fin: { type: DataTypes.DATE, allowNull: false },
    estado: { type: DataTypes.ENUM("activa", "cancelada", "caducada", "pendiente"), allowNull: false },
    renovacion_automatica: { type: DataTypes.BOOLEAN, allowNull: false },
    precio_contratado: { type: DataTypes.DECIMAL(8,2), allowNull: false },
    referencia_proveedor: { type: DataTypes.STRING(150), allowNull: true }
}, {
    tableName: "suscripcion",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_suscripcion_referencia_proveedor", unique: true, fields: ["referencia_proveedor"] },
            { name: "fk_suscripcion_id_plan", unique: false, fields: ["id_plan"] },
            { name: "fk_suscripcion_id_usuario", unique: false, fields: ["id_usuario"] }
    ]
});