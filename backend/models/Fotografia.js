// Modelo Sequelize: tabla `fotografia` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Fotografia", {
    id_foto: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_perfil: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    public_id: { type: DataTypes.STRING(255), allowNull: true, unique: true },
    url_foto: { type: DataTypes.STRING(500), allowNull: false },
    es_principal: { type: DataTypes.BOOLEAN, allowNull: false },
    fecha_subida: { type: DataTypes.DATE, allowNull: false },
    estado_moderacion: { type: DataTypes.ENUM("pendiente", "aprobada", "rechazada"), allowNull: false }
}, {
    tableName: "fotografia",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_fotografia_id_perfil", unique: false, fields: ["id_perfil"] }
    ]
});