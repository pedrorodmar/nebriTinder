// Modelo Sequelize: tabla `denuncia` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Denuncia", {
    id_denuncia: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_denunciante: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_denunciado: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    motivo: { type: DataTypes.STRING(100), allowNull: false },
    descripcion: { type: DataTypes.TEXT, allowNull: false },
    fecha_denuncia: { type: DataTypes.DATE, allowNull: false },
    estado: { type: DataTypes.ENUM("pendiente", "en_revision", "aceptada", "rechazada"), allowNull: false },
    id_administrador: { type: DataTypes.INTEGER.UNSIGNED, allowNull: true }
}, {
    tableName: "denuncia",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_denuncia_id_denunciante", unique: false, fields: ["id_denunciante"] },
            { name: "fk_denuncia_id_denunciado", unique: false, fields: ["id_denunciado"] },
            { name: "fk_denuncia_id_administrador", unique: false, fields: ["id_administrador"] }
    ]
});