
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("PagosSuscripcion", {

    id_pago: {
        type: DataTypes.BIGINT.UNSIGNED,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
    },

    id_usuario: {
        type: DataTypes.INTEGER.UNSIGNED,
        allowNull: false
    },

    id_suscripcion: {
        type: DataTypes.BIGINT.UNSIGNED,
        allowNull: false
    },

    importe: {
        type: DataTypes.DECIMAL(8, 2),
        allowNull: false
    },

    fin_anterior: {
        type: DataTypes.DATE,
        allowNull: false
    },

    estado: {
        type: DataTypes.ENUM(
            "pendiente",
            "confirmado",
            "rechazado",
            "aplicado"
        ),
        allowNull: false,
        defaultValue: "pendiente"
    },

    proveedor_pago: {
        type: DataTypes.STRING(40),
        allowNull: false,
        defaultValue: "demo"
    },

    referencia_pago: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true
    },

    fecha_creacion: {
        type: DataTypes.DATE,
        allowNull: false
    },

    fecha_confirmacion: {
        type: DataTypes.DATE,
        allowNull: true
    },

    fecha_aplicacion: {
        type: DataTypes.DATE,
        allowNull: true
    }

}, {
    tableName: "pago_suscripcion",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci"
});
