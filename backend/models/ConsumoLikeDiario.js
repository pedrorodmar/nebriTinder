//he agregado a index.js de models su importación:
//const ConsumoLikeDiario = require("./ConsumoLikeDiario")(sequelize);

//y su relación con otras tablas, además de agregar en nuestra bbdd la tabla de consumo de likes
//ConsumoLikeDiario.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario", targetKey: "id_usuario", onDelete: "RESTRICT", onUpdate: "RESTRICT" });

//después he agregado en el module.exports de index: ConsumoLikeDiario

const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("ConsumoLikeDiario", {
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true },
    fecha: { type: DataTypes.DATEONLY, allowNull: false, primaryKey: true },
    likes_usados: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 }
}, {
    tableName: "consumo_like_diario",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci"
});