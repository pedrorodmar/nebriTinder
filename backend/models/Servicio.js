// Modelo Sequelize: tabla `servicio` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Servicio", {
    id_servicio: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    codigo: { type: DataTypes.STRING(40), allowNull: false },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    precio: { type: DataTypes.DECIMAL(8,2), allowNull: false },
    duracion_horas: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    creditos: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    activo: { type: DataTypes.BOOLEAN, allowNull: false }
}, {
    tableName: "servicio",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_servicio_codigo", unique: true, fields: ["codigo"] }
    ]
});