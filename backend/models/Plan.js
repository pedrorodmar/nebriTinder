// Modelo Sequelize: tabla `plan` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Plan", {
    id_plan: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    nombre: { type: DataTypes.STRING(30), allowNull: false },
    precio_mensual: { type: DataTypes.DECIMAL(8,2), allowNull: false },
    likes_diarios: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    sesiones_ciegas_mes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    minimapa_incluido: { type: DataTypes.BOOLEAN, allowNull: false },
    modo_discreto_incluido: { type: DataTypes.BOOLEAN, allowNull: false },
    filtros_avanzados: { type: DataTypes.BOOLEAN, allowNull: false },
    prioridad_descubrimiento: { type: DataTypes.BOOLEAN, allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false }
}, {
    tableName: "plan",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_plan_nombre", unique: true, fields: ["nombre"] }
    ]
});