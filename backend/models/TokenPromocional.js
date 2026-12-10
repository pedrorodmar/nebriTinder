// Modelo Sequelize: tabla `token_promocional` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("TokenPromocional", {
    id_token: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_evento: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    codigo_hash: { type: DataTypes.STRING(255), allowNull: false },
    fecha_emision: { type: DataTypes.DATE, allowNull: false },
    fecha_expiracion: { type: DataTypes.DATE, allowNull: false },
    estado: { type: DataTypes.ENUM("emitido", "canjeado", "caducado", "anulado"), allowNull: false }
}, {
    tableName: "token_promocional",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_token_promocional_codigo_hash", unique: true, fields: ["codigo_hash"] },
            { name: "fk_token_promocional_id_usuario", unique: false, fields: ["id_usuario"] },
            { name: "fk_token_promocional_id_evento", unique: false, fields: ["id_evento"] }
    ]
});