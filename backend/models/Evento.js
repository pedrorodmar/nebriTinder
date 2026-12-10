// Modelo Sequelize: tabla `evento` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Evento", {
    id_evento: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_zona: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    nombre: { type: DataTypes.STRING(150), allowNull: false },
    tipo: { type: DataTypes.ENUM("social"), allowNull: false },
    ciudad: { type: DataTypes.STRING(100), allowNull: false },
    inicio: { type: DataTypes.DATE, allowNull: false },
    fin: { type: DataTypes.DATE, allowNull: false },
    organizador: { type: DataTypes.STRING(150), allowNull: false },
    estado: { type: DataTypes.ENUM("programado", "en_curso", "finalizado", "cancelado"), allowNull: false }
}, {
    tableName: "evento",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_evento_id_zona", unique: false, fields: ["id_zona"] }
    ]
});