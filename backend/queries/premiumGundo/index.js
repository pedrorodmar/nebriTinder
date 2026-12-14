//Cualquier controlador podrá consultar los beneficios del usuario mediante por eso
//añadimos el index.js en cada carpeta de queries

module.exports = {
    ...require("./planes"),
    ...require("./activaciones")
};