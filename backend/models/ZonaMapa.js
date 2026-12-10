// Modelo Sequelize: tabla `zona_mapa` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("ZonaMapa", {
    id_zona: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    codigo_zona: { type: DataTypes.STRING(50), allowNull: false },
    nombre_zona: { type: DataTypes.STRING(100), allowNull: false },
    area_aprox: { type: DataTypes.STRING(255), allowNull: false },
    tipo_zona: { type: DataTypes.ENUM("ciudad", "region"), allowNull: false }
}, {
    tableName: "zona_mapa",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_zona_mapa_codigo_zona", unique: true, fields: ["codigo_zona"] }
    ]
});