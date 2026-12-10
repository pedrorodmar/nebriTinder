// Modelo Sequelize: tabla `pregunta_a_ciegas` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("PreguntaACiegas", {
    id_pregunta: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    enunciado: { type: DataTypes.TEXT, allowNull: false },
    categoria: { type: DataTypes.STRING(50), allowNull: false },
    activa: { type: DataTypes.BOOLEAN, allowNull: false }
}, {
    tableName: "pregunta_a_ciegas",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci"
});