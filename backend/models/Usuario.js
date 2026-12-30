// Modelo Sequelize: tabla `usuario` (conversión fiel del SQL).
// SQL original: sin AUTO_INCREMENT en la clave primaria.
const { DataTypes } = require("sequelize");

module.exports = (sequelize) => sequelize.define("Usuario", {
    id_usuario: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, primaryKey: true, autoIncrement: true },
    email: { type: DataTypes.STRING(255), allowNull: false },
    password_hash: { type: DataTypes.STRING(255), allowNull: false },
    fecha_registro: { type: DataTypes.DATE, allowNull: false },
    email_verificado: { type: DataTypes.BOOLEAN, allowNull: false },
    estado_cuenta: { type: DataTypes.ENUM("pendiente", "activo", "inactivo", "suspendido", "eliminado"), allowNull: false },
    rol: { type: DataTypes.ENUM("usuario", "administrador"), allowNull: false },
    fecha_eliminacion: { type: DataTypes.DATE, allowNull: true },
    token_version: { type: DataTypes.INTEGER.UNSIGNED, allowNull: false, defaultValue: 0 }  //AÑADIDO GUNDOO
}, {
    tableName: "usuario",
    timestamps: false,
    freezeTableName: true,
    charset: "utf8mb4",
    collate: "utf8mb4_unicode_ci",
    indexes: [
            { name: "uq_usuario_email", unique: true, fields: ["email"] }
    ]
});