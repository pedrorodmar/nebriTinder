// Modelo Sequelize: tabla `preferencia` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Preferencia", {
    id_preferencia: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    edad_minima: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    edad_maxima: { type: DataTypes.TINYINT.UNSIGNED, allowNull: false },
    distancia_maxima_km: { type: DataTypes.SMALLINT.UNSIGNED, allowNull: true },
    genero_buscado: { type: DataTypes.STRING(50), allowNull: false }
}, {
    tableName: "preferencia",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_preferencia_id_usuario", unique: true, fields: ["id_usuario"] }
    ]
});