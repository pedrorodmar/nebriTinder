// Modelo Sequelize: tabla `perfil` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Perfil", {
    id_perfil: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    nombre: { type: DataTypes.STRING(100), allowNull: false },
    fecha_nacimiento: { type: DataTypes.DATEONLY, allowNull: false },
    genero: { type: DataTypes.STRING(50), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: false },
    ciudad: { type: DataTypes.STRING(100), allowNull: false },
    tipo_relacion: { type: DataTypes.STRING(50), allowNull: false }
}, {
    tableName: "perfil",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_perfil_id_usuario", unique: true, fields: ["id_usuario"] }
    ]
});