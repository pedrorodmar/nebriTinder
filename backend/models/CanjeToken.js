
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("CanjeToken", {
    id_canje: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },
    id_token: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false,
        unique: "uq_canje_token_id_token"
    },
    id_operador: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: true
    },
    fecha_canje: {
        type: DataTypes.DATE,
        allowNull: false
    },
    punto_canje: {
        type: DataTypes.STRING(100),
        allowNull: false
    }
}, {
    tableName: "canje_token",
    timestamps: false,
    freezeTableName: true
});
