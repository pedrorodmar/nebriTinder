// Modelo Sequelize: tabla `configuracion_privacidad` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("ConfiguracionPrivacidad", {
    id_configuracion_privacidad: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    solicita_modo_discreto: { type: DataTypes.BOOLEAN, allowNull: false },
    mostrar_en_descubrimiento: { type: DataTypes.BOOLEAN, allowNull: false },
    fecha_actualizacion: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "configuracion_privacidad",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_configuracion_privacidad_id_usuario", unique: true, fields: ["id_usuario"] }
    ]
});