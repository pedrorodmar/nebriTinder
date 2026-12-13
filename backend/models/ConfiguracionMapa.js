// Modelo Sequelize: tabla configuracion_mapa.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("ConfiguracionMapa", {
    id_configuracion: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    consentimiento: { type: DataTypes.BOOLEAN, allowNull: false },
    visible_mapa: { type: DataTypes.BOOLEAN, allowNull: false },
    fecha_consentimiento: { type: DataTypes.DATE, allowNull: false }
}, {
    tableName: "configuracion_mapa",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
        { name: "uq_configuracion_mapa_id_usuario", unique: true, fields: ["id_usuario"] }
    ]
});