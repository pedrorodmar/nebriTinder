
const { Sequelize } = require("sequelize");

const sequelize = new Sequelize(
    "nebritinder",
    "root",
    process.env.DB_PASSWORD,
    {
        host: "localhost",
        dialect: "mysql"
    }
);

module.exports = sequelize;
