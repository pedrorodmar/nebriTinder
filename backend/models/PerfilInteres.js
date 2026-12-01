// Modelo Sequelize: tabla `perfil_interes` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("PerfilInteres", {
    id_perfil: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true },
    id_interes: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true }
}, {
    tableName: "perfil_interes",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_perfil_interes_id_interes", unique: false, fields: ["id_interes"] }
    ]
});