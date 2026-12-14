// Modelo Sequelize: tabla `sesion_a_ciegas` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("SesionACiegas", {
    id_sesion: { type: DataTypes.BIGINT.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    id_usuario1: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    id_usuario2: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false },
    fecha_inicio: { type: DataTypes.DATE, allowNull: false },
    fecha_fin: { type: DataTypes.DATE, allowNull: true },
    estado: { type: DataTypes.ENUM("En proceso", "Terminado", "Cancelado"), allowNull: false },
    aceptar_revelar1: { type: DataTypes.BOOLEAN, allowNull: false },
    aceptar_revelar2: { type: DataTypes.BOOLEAN, allowNull: false },
    id_activacion_consumida: { type: DataTypes.BIGINT.UNSIGNED, allowNull: true },mes_consumo_plan: { type: DataTypes.DATEONLY, allowNull: true, defaultValue: null }
}, {
    tableName: "sesion_a_ciegas",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "fk_sesion_a_ciegas_id_usuario1", unique: false, fields: ["id_usuario1"] },
            { name: "fk_sesion_a_ciegas_id_usuario2", unique: false, fields: ["id_usuario2"] },
            { name: "fk_sesion_a_ciegas_id_activacion_consumida", unique: false, fields: ["id_activacion_consumida"] }
    ]
});