// Modelo Sequelize: tabla `activacion_servicio` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("ActivacionServicio", {
    id_activacion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_servicio: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_compra: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false },
    id_suscripcion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },
    inicio: { type: DataTypes.DATE, allowNull: false },
    fin: { type: DataTypes.DATE, allowNull: false },
    creditos_total: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    creditos_usados: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    estado: { type: DataTypes.ENUM("activa", "consumida", "caducada", "cancelada"), allowNull: false }
}, {
    tableName: "activacion_servicio",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_activacion_servicio_id_compra", unique: true, fields: ["id_compra"] },
            { name: "fk_activacion_servicio_id_usuario", unique: false, fields: ["id_usuario"] },
            { name: "fk_activacion_servicio_id_suscripcion", unique: false, fields: ["id_suscripcion"] },
            { name: "fk_activacion_servicio_id_servicio", unique: false, fields: ["id_servicio"] }
    ]
});