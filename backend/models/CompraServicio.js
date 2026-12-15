// Modelo Sequelize: tabla `compra_servicio` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("CompraServicio", {
    id_compra: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_servicio: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    importe_pagado: { type: DataTypes.DECIMAL(8,2), allowNull: false },
    estado: { type: DataTypes.ENUM("pendiente", "confirmada", "cancelada", "reembolsada"), allowNull: false },
    proveedor_pago: { type: DataTypes.STRING(40), allowNull: false },
    referencia_pago: { type: DataTypes.STRING(150), allowNull: false },
    fecha_compra: { type: DataTypes.DATE, allowNull: false },
    fecha_confirmacion: { type: DataTypes.DATE, allowNull: true, defaultValue: null }
}, {
    tableName: "compra_servicio",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_compra_servicio_referencia_pago", unique: true, fields: ["referencia_pago"] },
            { name: "fk_compra_servicio_id_usuario", unique: false, fields: ["id_usuario"] },
            { name: "fk_compra_servicio_id_servicio", unique: false, fields: ["id_servicio"] }
    ]
});