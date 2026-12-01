// Modelo Sequelize: tabla `match_usuario` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("MatchUsuario", {
    id_match: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario1: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_usuario2: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    fecha_match: { type: DataTypes.DATE, allowNull: false },
    estado: { type: DataTypes.ENUM("Activo", "Desactivado"), allowNull: false }
}, {
    tableName: "match_usuario",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_match_usuario_id_usuario1", unique: false, fields: ["id_usuario1"] },
            { name: "fk_match_usuario_id_usuario2", unique: false, fields: ["id_usuario2"] }
    ]
});